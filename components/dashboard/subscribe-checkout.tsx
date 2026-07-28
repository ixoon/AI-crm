"use client";

import { useState } from "react";

import { PayPalSubscribeButtons } from "@/components/dashboard/paypal-subscribe-buttons";
import { cn } from "@/lib/utils";
import { SUBSCRIPTION_PRICE_EUR, SUBSCRIPTION_TRIAL_DAYS } from "@/lib/payments/env";

export type SubscriptionPlanChoice = "immediate" | "trial";

type SubscribeCheckoutProps = {
  clientId: string;
  planIds: { trial: string; immediate: string };
  companyId: string;
  subscriberEmail?: string | null;
};

const options: {
  id: SubscriptionPlanChoice;
  title: string;
  description: string;
  badge?: string;
}[] = [
  {
    id: "immediate",
    title: "Subscribe now",
    description: `€${SUBSCRIPTION_PRICE_EUR}/month — first payment today.`,
    badge: "Most popular",
  },
  {
    id: "trial",
    title: "Start 7-day free trial",
    description: `Try free for ${SUBSCRIPTION_TRIAL_DAYS} days, then €${SUBSCRIPTION_PRICE_EUR}/month.`,
  },
];

export function SubscribeCheckout({
  clientId,
  planIds,
  companyId,
  subscriberEmail,
}: SubscribeCheckoutProps) {
  const [choice, setChoice] = useState<SubscriptionPlanChoice>("immediate");
  const planId = choice === "trial" ? planIds.trial : planIds.immediate;

  return (
    <div className="space-y-5">
      <div className="grid gap-2">
        {options.map((option) => {
          const selected = choice === option.id;
          return (
            <button
              key={option.id}
              type="button"
              onClick={() => setChoice(option.id)}
              className={cn(
                "rounded-xl border p-4 text-left transition-colors",
                selected
                  ? "border-primary bg-primary/5 ring-2 ring-primary/20"
                  : "border-border/80 bg-muted/20 hover:border-primary/30",
              )}
            >
              <div className="flex items-start justify-between gap-2">
                <span className="font-medium">{option.title}</span>
                {option.badge ? (
                  <span className="shrink-0 rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-medium text-primary">
                    {option.badge}
                  </span>
                ) : null}
              </div>
              <p className="mt-1 text-sm text-muted-foreground">{option.description}</p>
            </button>
          );
        })}
      </div>

      <PayPalSubscribeButtons
        key={planId}
        clientId={clientId}
        planId={planId}
        companyId={companyId}
        subscriberEmail={subscriberEmail}
        isTrial={choice === "trial"}
      />
    </div>
  );
}
