import { NextResponse } from "next/server";

import { requireCompanyForOwner } from "@/lib/company/queries";
import { appPublicUrl } from "@/lib/email/env";
import { getSubscription } from "@/lib/payments/paypal";
import { resolveSubscriptionStatus } from "@/lib/payments/subscription";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: Request) {
  const base = appPublicUrl();
  const url = new URL(request.url);
  const subscriptionId = url.searchParams.get("subscription_id");

  const { company } = await requireCompanyForOwner();

  if (!subscriptionId) {
    return NextResponse.redirect(new URL("/subscribe?error=missing", base));
  }

  let status = "incomplete";
  try {
    const subscription = await getSubscription(subscriptionId);
    const resolved = await resolveSubscriptionStatus(subscription, company.id);

    if (resolved.error) {
      console.error("paypal return:", resolved.error, { plan_id: subscription.plan_id });
      return NextResponse.redirect(new URL("/subscribe?error=plan", base));
    }

    status = resolved.status ?? "incomplete";
  } catch (error) {
    console.error("paypal return: lookup failed", error);
    return NextResponse.redirect(new URL("/subscribe?pending=1", base));
  }

  const supabase = await createClient();
  await supabase
    .from("companies")
    .update({
      subscription_status: status,
      subscription_plan: "monthly",
      paypal_subscription_id: subscriptionId,
    })
    .eq("id", company.id);

  if (status === "active" || status === "trial") {
    return NextResponse.redirect(new URL("/dashboard", base));
  }

  return NextResponse.redirect(new URL("/subscribe?pending=1", base));
}
