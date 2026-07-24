import { createAdminClient } from "@/lib/supabase/admin";
import {
  SUBSCRIPTION_CURRENCY,
  SUBSCRIPTION_PRICE_EUR,
  SUBSCRIPTION_TRIAL_DAYS,
  getPayPalApiBase,
  getPayPalCredentials,
  getPayPalPlanIdFromEnv,
  getPayPalWebhookId,
} from "@/lib/payments/env";

const PLAN_SETTING_KEY = "paypal_plan_id";
const PRODUCT_SETTING_KEY = "paypal_product_id";

type PayPalLink = { href: string; rel: string; method?: string };

export type PayPalSubscription = {
  id: string;
  status: string;
  custom_id?: string;
  plan_id?: string;
  links?: PayPalLink[];
};

async function getAccessToken(): Promise<string> {
  const creds = getPayPalCredentials();
  if (!creds) {
    throw new Error("PayPal is not configured.");
  }

  const auth = Buffer.from(`${creds.clientId}:${creds.clientSecret}`).toString("base64");
  const res = await fetch(`${getPayPalApiBase()}/v1/oauth2/token`, {
    method: "POST",
    headers: {
      Authorization: `Basic ${auth}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: "grant_type=client_credentials",
    cache: "no-store",
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`PayPal auth failed (${res.status}): ${text}`);
  }

  const data = (await res.json()) as { access_token: string };
  return data.access_token;
}

async function readSetting(key: string): Promise<string | null> {
  const admin = createAdminClient();
  const { data } = await admin
    .from("app_settings")
    .select("value")
    .eq("key", key)
    .maybeSingle();
  return (data?.value as string | undefined) ?? null;
}

async function writeSetting(key: string, value: string): Promise<void> {
  const admin = createAdminClient();
  await admin
    .from("app_settings")
    .upsert({ key, value, updated_at: new Date().toISOString() });
}

async function ensureProductId(token: string): Promise<string> {
  const cached = await readSetting(PRODUCT_SETTING_KEY);
  if (cached) {
    return cached;
  }

  const res = await fetch(`${getPayPalApiBase()}/v1/catalogs/products`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      name: "AI CRM Subscription",
      description: "Monthly subscription for the AI CRM company workspace.",
      type: "SERVICE",
      category: "SOFTWARE",
    }),
    cache: "no-store",
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`PayPal product creation failed (${res.status}): ${text}`);
  }

  const data = (await res.json()) as { id: string };
  await writeSetting(PRODUCT_SETTING_KEY, data.id);
  return data.id;
}

async function createPlan(token: string, productId: string): Promise<string> {
  const res = await fetch(`${getPayPalApiBase()}/v1/billing/plans`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      product_id: productId,
      name: "AI CRM Monthly",
      description: `€${SUBSCRIPTION_PRICE_EUR}/month with a ${SUBSCRIPTION_TRIAL_DAYS}-day free trial.`,
      status: "ACTIVE",
      billing_cycles: [
        {
          frequency: { interval_unit: "DAY", interval_count: SUBSCRIPTION_TRIAL_DAYS },
          tenure_type: "TRIAL",
          sequence: 1,
          total_cycles: 1,
          pricing_scheme: {
            fixed_price: { value: "0", currency_code: SUBSCRIPTION_CURRENCY },
          },
        },
        {
          frequency: { interval_unit: "MONTH", interval_count: 1 },
          tenure_type: "REGULAR",
          sequence: 2,
          total_cycles: 0,
          pricing_scheme: {
            fixed_price: {
              value: SUBSCRIPTION_PRICE_EUR,
              currency_code: SUBSCRIPTION_CURRENCY,
            },
          },
        },
      ],
      payment_preferences: {
        auto_bill_outstanding: true,
        setup_fee_failure_action: "CANCEL",
        payment_failure_threshold: 3,
      },
    }),
    cache: "no-store",
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`PayPal plan creation failed (${res.status}): ${text}`);
  }

  const data = (await res.json()) as { id: string };
  return data.id;
}

export async function ensureSubscriptionPlanId(): Promise<string> {
  const fromEnv = getPayPalPlanIdFromEnv();
  if (fromEnv) {
    return fromEnv;
  }

  const cached = await readSetting(PLAN_SETTING_KEY);
  if (cached) {
    return cached;
  }

  const token = await getAccessToken();
  const productId = await ensureProductId(token);
  const planId = await createPlan(token, productId);
  await writeSetting(PLAN_SETTING_KEY, planId);
  return planId;
}

export async function createSubscription(opts: {
  planId: string;
  customId: string;
  returnUrl: string;
  cancelUrl: string;
  subscriberEmail?: string;
}): Promise<{ id: string; approveUrl: string | null }> {
  const token = await getAccessToken();
  const res = await fetch(`${getPayPalApiBase()}/v1/billing/subscriptions`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
      Prefer: "return=representation",
    },
    body: JSON.stringify({
      plan_id: opts.planId,
      custom_id: opts.customId,
      subscriber: opts.subscriberEmail
        ? { email_address: opts.subscriberEmail }
        : undefined,
      application_context: {
        brand_name: "AI CRM",
        locale: "en-US",
        user_action: "SUBSCRIBE_NOW",
        shipping_preference: "NO_SHIPPING",
        payment_method: {
          payer_selected: "PAYPAL",
          payee_preferred: "IMMEDIATE_PAYMENT_REQUIRED",
        },
        return_url: opts.returnUrl,
        cancel_url: opts.cancelUrl,
      },
    }),
    cache: "no-store",
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`PayPal subscription creation failed (${res.status}): ${text}`);
  }

  const data = (await res.json()) as PayPalSubscription;
  const approveUrl = data.links?.find((link) => link.rel === "approve")?.href ?? null;
  return { id: data.id, approveUrl };
}

export async function getSubscription(id: string): Promise<PayPalSubscription> {
  const token = await getAccessToken();
  const res = await fetch(`${getPayPalApiBase()}/v1/billing/subscriptions/${id}`, {
    headers: { Authorization: `Bearer ${token}` },
    cache: "no-store",
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`PayPal subscription lookup failed (${res.status}): ${text}`);
  }

  return (await res.json()) as PayPalSubscription;
}

export async function verifyWebhookSignature(
  headers: {
    authAlgo?: string | null;
    certUrl?: string | null;
    transmissionId?: string | null;
    transmissionSig?: string | null;
    transmissionTime?: string | null;
  },
  event: unknown,
): Promise<boolean> {
  const webhookId = getPayPalWebhookId();
  if (!webhookId) {
    return false;
  }

  const token = await getAccessToken();
  const res = await fetch(
    `${getPayPalApiBase()}/v1/notifications/verify-webhook-signature`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        auth_algo: headers.authAlgo,
        cert_url: headers.certUrl,
        transmission_id: headers.transmissionId,
        transmission_sig: headers.transmissionSig,
        transmission_time: headers.transmissionTime,
        webhook_id: webhookId,
        webhook_event: event,
      }),
      cache: "no-store",
    },
  );

  if (!res.ok) {
    return false;
  }

  const data = (await res.json()) as { verification_status: string };
  return data.verification_status === "SUCCESS";
}
