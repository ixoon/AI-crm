import { createAdminClient } from "@/lib/supabase/admin";
import {
  SUBSCRIPTION_CURRENCY,
  SUBSCRIPTION_PRICE_EUR,
  SUBSCRIPTION_TRIAL_DAYS,
  getPayPalApiBase,
  getPayPalCredentials,
  getPayPalImmediatePlanIdFromEnv,
  getPayPalMode,
  getPayPalTrialPlanIdFromEnv,
  getPayPalWebhookId,
} from "@/lib/payments/env";

/**
 * Cached product/plan ids are namespaced per PayPal mode. A sandbox id does not
 * exist in live, so reusing it after switching modes would break checkout.
 */
function settingKey(name: "product" | "plan_trial" | "plan_immediate"): string {
  return `paypal_${name}_${getPayPalMode()}`;
}

/** Pre-mode-namespacing keys. Only meaningful for existing sandbox testing. */
const LEGACY_SANDBOX_KEYS = [
  "paypal_plan_id_trial",
  "paypal_plan_id_immediate",
  "paypal_plan_id",
];

export type SubscriptionPlanKind = "trial" | "immediate";

export type SubscriptionPlanIds = {
  trial: string;
  immediate: string;
};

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
  const cacheKey = settingKey("product");
  const cached = await readSetting(cacheKey);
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
  await writeSetting(cacheKey, data.id);
  return data.id;
}

async function createPlan(
  token: string,
  productId: string,
  kind: SubscriptionPlanKind,
): Promise<string> {
  const withTrial = kind === "trial";
  const billingCycles = withTrial
    ? [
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
      ]
    : [
        {
          frequency: { interval_unit: "MONTH", interval_count: 1 },
          tenure_type: "REGULAR",
          sequence: 1,
          total_cycles: 0,
          pricing_scheme: {
            fixed_price: {
              value: SUBSCRIPTION_PRICE_EUR,
              currency_code: SUBSCRIPTION_CURRENCY,
            },
          },
        },
      ];

  const res = await fetch(`${getPayPalApiBase()}/v1/billing/plans`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      product_id: productId,
      name: withTrial ? "AI CRM Monthly (7-day trial)" : "AI CRM Monthly",
      description: withTrial
        ? `€${SUBSCRIPTION_PRICE_EUR}/month after a ${SUBSCRIPTION_TRIAL_DAYS}-day free trial.`
        : `€${SUBSCRIPTION_PRICE_EUR}/month, billed immediately.`,
      status: "ACTIVE",
      billing_cycles: billingCycles,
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

async function ensurePlanId(token: string, productId: string, kind: SubscriptionPlanKind): Promise<string> {
  const fromEnv = kind === "trial" ? getPayPalTrialPlanIdFromEnv() : getPayPalImmediatePlanIdFromEnv();
  if (fromEnv) {
    return fromEnv;
  }

  const cacheKey = settingKey(kind === "trial" ? "plan_trial" : "plan_immediate");
  const cached = await readSetting(cacheKey);
  if (cached) {
    return cached;
  }

  const planId = await createPlan(token, productId, kind);
  await writeSetting(cacheKey, planId);
  return planId;
}

export async function ensureSubscriptionPlanIds(): Promise<SubscriptionPlanIds> {
  const token = await getAccessToken();
  const productId = await ensureProductId(token);

  const [trial, immediate] = await Promise.all([
    ensurePlanId(token, productId, "trial"),
    ensurePlanId(token, productId, "immediate"),
  ]);

  return { trial, immediate };
}

/** All plan ids that may appear on a legitimate checkout for the current mode. */
async function getKnownSubscriptionPlanIds(): Promise<Set<string>> {
  const ids = new Set<string>();

  for (const fromEnv of [getPayPalTrialPlanIdFromEnv(), getPayPalImmediatePlanIdFromEnv()]) {
    if (fromEnv) {
      ids.add(fromEnv);
    }
  }

  const keys = [settingKey("plan_trial"), settingKey("plan_immediate")];
  if (getPayPalMode() === "sandbox") {
    keys.push(...LEGACY_SANDBOX_KEYS);
  }

  const cached = await Promise.all(keys.map((key) => readSetting(key)));
  for (const value of cached) {
    if (value) {
      ids.add(value);
    }
  }

  return ids;
}

export async function isKnownSubscriptionPlanId(planId: string): Promise<boolean> {
  const ids = await getKnownSubscriptionPlanIds();
  return ids.has(planId);
}

export async function isTrialSubscriptionPlanId(planId: string): Promise<boolean> {
  const fromEnv = getPayPalTrialPlanIdFromEnv();
  if (fromEnv && planId === fromEnv) {
    return true;
  }

  const cachedTrial = await readSetting(settingKey("plan_trial"));
  return planId === cachedTrial;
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
