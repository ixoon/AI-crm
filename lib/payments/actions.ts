"use server";

import { redirect } from "next/navigation";

import { requireCompanyForOwner } from "@/lib/company/queries";
import { appPublicUrl } from "@/lib/email/env";
import { isPayPalConfigured } from "@/lib/payments/env";
import { createSubscription, ensureSubscriptionPlanId } from "@/lib/payments/paypal";
import { createClient } from "@/lib/supabase/server";

export type SubscriptionActionState = {
  error?: string;
};

export async function startSubscription(
  _prev: SubscriptionActionState,
  _formData: FormData,
): Promise<SubscriptionActionState> {
  if (!isPayPalConfigured()) {
    return { error: "Payments are not configured yet. Add PayPal keys to continue." };
  }

  const { company } = await requireCompanyForOwner();

  let approveUrl: string;
  try {
    const planId = await ensureSubscriptionPlanId();
    const base = appPublicUrl();
    const subscription = await createSubscription({
      planId,
      customId: company.id,
      returnUrl: `${base}/api/paypal/return`,
      cancelUrl: `${base}/subscribe?cancelled=1`,
      subscriberEmail: company.email ?? undefined,
    });

    if (!subscription.approveUrl) {
      return { error: "Could not start PayPal checkout. Please try again." };
    }

    const supabase = await createClient();
    await supabase
      .from("companies")
      .update({ paypal_subscription_id: subscription.id })
      .eq("id", company.id);

    approveUrl = subscription.approveUrl;
  } catch (error) {
    return {
      error: error instanceof Error ? error.message : "Unexpected PayPal error.",
    };
  }

  redirect(approveUrl);
}
