import { NextResponse } from "next/server";

import { createAdminClient } from "@/lib/supabase/admin";
import { getPayPalWebhookId } from "@/lib/payments/env";
import { verifyWebhookSignature } from "@/lib/payments/paypal";
import type { SubscriptionStatus } from "@/lib/payments/subscription";

type PayPalWebhookEvent = {
  event_type?: string;
  resource?: {
    id?: string;
    custom_id?: string;
    billing_agreement_id?: string;
    status?: string;
  };
};

function statusForEvent(eventType: string): SubscriptionStatus | null {
  switch (eventType) {
    case "BILLING.SUBSCRIPTION.ACTIVATED":
    case "BILLING.SUBSCRIPTION.RE-ACTIVATED":
    case "PAYMENT.SALE.COMPLETED":
      return "active";
    case "BILLING.SUBSCRIPTION.CANCELLED":
    case "BILLING.SUBSCRIPTION.EXPIRED":
    case "BILLING.SUBSCRIPTION.SUSPENDED":
    case "PAYMENT.SALE.DENIED":
      return "inactive";
    default:
      return null;
  }
}

export async function POST(request: Request) {
  const bodyText = await request.text();

  let event: PayPalWebhookEvent;
  try {
    event = JSON.parse(bodyText) as PayPalWebhookEvent;
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }

  if (getPayPalWebhookId()) {
    const verified = await verifyWebhookSignature(
      {
        authAlgo: request.headers.get("paypal-auth-algo"),
        certUrl: request.headers.get("paypal-cert-url"),
        transmissionId: request.headers.get("paypal-transmission-id"),
        transmissionSig: request.headers.get("paypal-transmission-sig"),
        transmissionTime: request.headers.get("paypal-transmission-time"),
      },
      event,
    ).catch(() => false);

    if (!verified) {
      return NextResponse.json({ ok: false, error: "invalid signature" }, { status: 400 });
    }
  }

  const eventType = event.event_type ?? "";
  const nextStatus = statusForEvent(eventType);

  if (!nextStatus) {
    return NextResponse.json({ ok: true, ignored: eventType });
  }

  const resource = event.resource ?? {};
  const subscriptionId = resource.id ?? resource.billing_agreement_id;
  const companyId = resource.custom_id;

  const admin = createAdminClient();
  const update = { subscription_status: nextStatus };

  if (subscriptionId) {
    await admin.from("companies").update(update).eq("paypal_subscription_id", subscriptionId);
  } else if (companyId) {
    await admin.from("companies").update(update).eq("id", companyId);
  }

  return NextResponse.json({ ok: true });
}
