"use server";

import { revalidatePath } from "next/cache";

import { requireCompanyForOwner } from "@/lib/company/queries";
import { getSubscription } from "@/lib/payments/paypal";
import { resolveSubscriptionStatus } from "@/lib/payments/subscription";
import { createClient } from "@/lib/supabase/server";

export type SubscriptionActionState = {
  error?: string;
};

export async function activateSubscription(
  subscriptionId: string,
): Promise<SubscriptionActionState> {
  const trimmed = subscriptionId.trim();
  if (!trimmed) {
    return { error: "Missing subscription." };
  }

  const { company } = await requireCompanyForOwner();

  try {
    const subscription = await getSubscription(trimmed);
    const resolved = await resolveSubscriptionStatus(subscription, company.id);

    if (resolved.error || !resolved.status) {
      return { error: resolved.error ?? "Could not activate subscription." };
    }

    const supabase = await createClient();
    const { error } = await supabase
      .from("companies")
      .update({
        paypal_subscription_id: trimmed,
        subscription_status: resolved.status,
        subscription_plan: "monthly",
      })
      .eq("id", company.id);

    if (error) {
      return { error: error.message };
    }

    revalidatePath("/dashboard");
    revalidatePath("/subscribe");
    return {};
  } catch (error) {
    return {
      error: error instanceof Error ? error.message : "Could not activate subscription.",
    };
  }
}
