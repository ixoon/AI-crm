import type { Company } from "@/lib/company/types";
import { paymentsEnabled } from "@/lib/payments/env";
import {
  isKnownSubscriptionPlanId,
  isTrialSubscriptionPlanId,
  type PayPalSubscription,
} from "@/lib/payments/paypal";

export type SubscriptionStatus =
  | "trial"
  | "active"
  | "incomplete"
  | "inactive";

const ACCESS_STATUSES: SubscriptionStatus[] = ["trial", "active"];

/**
 * Whether a company can use the dashboard. When billing is disabled every
 * company has access (keeps existing/test accounts working). When enabled,
 * only trial/active subscriptions pass.
 */
export function companyHasAccess(
  company: Pick<Company, "subscription_status">,
): boolean {
  if (!paymentsEnabled()) {
    return true;
  }
  const status = (company.subscription_status ?? "") as SubscriptionStatus;
  return ACCESS_STATUSES.includes(status);
}

/** Maps a PayPal subscription status to our internal subscription_status. */
export function mapPayPalStatus(status: string): SubscriptionStatus {
  switch (status) {
    case "ACTIVE":
      return "active";
    case "APPROVAL_PENDING":
    case "APPROVED":
      return "incomplete";
    case "SUSPENDED":
    case "CANCELLED":
    case "EXPIRED":
      return "inactive";
    default:
      return "incomplete";
  }
}

export type ResolvedSubscription = {
  error?: string;
  status?: SubscriptionStatus;
};

/** Validates ownership/plan and maps PayPal subscription → internal status. */
export async function resolveSubscriptionStatus(
  subscription: PayPalSubscription,
  companyId: string,
): Promise<ResolvedSubscription> {
  if (subscription.custom_id && subscription.custom_id !== companyId) {
    return { error: "This subscription does not belong to your company." };
  }

  if (subscription.plan_id && !(await isKnownSubscriptionPlanId(subscription.plan_id))) {
    return { error: "Unexpected subscription plan." };
  }

  const mapped = mapPayPalStatus(subscription.status);
  let status =
    mapped === "incomplete" && subscription.status === "ACTIVE" ? "active" : mapped;

  if (
    status === "active" &&
    subscription.plan_id &&
    (await isTrialSubscriptionPlanId(subscription.plan_id))
  ) {
    status = "trial";
  }

  return { status };
}
