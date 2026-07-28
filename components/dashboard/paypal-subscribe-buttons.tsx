"use client";

import {
  FUNDING,
  PayPalButtons,
  PayPalScriptProvider,
} from "@paypal/react-paypal-js";
import { CreditCard } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { activateSubscription } from "@/lib/payments/actions";
import {
  SUBSCRIPTION_CURRENCY,
  SUBSCRIPTION_PRICE_EUR,
  SUBSCRIPTION_TRIAL_DAYS,
} from "@/lib/payments/env";

type PayPalSubscribeButtonsProps = {
  clientId: string;
  planId: string;
  companyId: string;
  subscriberEmail?: string | null;
  isTrial?: boolean;
};

function SubscribeButtons({
  planId,
  companyId,
  subscriberEmail,
  isTrial = false,
}: Omit<PayPalSubscribeButtonsProps, "clientId">) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function handleApprove(data: { subscriptionID?: string | null }) {
    const subscriptionId = data.subscriptionID ?? undefined;
    if (!subscriptionId) {
      setError("PayPal did not return a subscription id.");
      return;
    }

    setBusy(true);
    setError(null);

    const result = await activateSubscription(subscriptionId);
    if (result.error) {
      setError(result.error);
      setBusy(false);
      return;
    }

    router.push("/dashboard");
    router.refresh();
  }

  const subscriptionPayload = {
    plan_id: planId,
    custom_id: companyId,
    ...(subscriberEmail
      ? { subscriber: { email_address: subscriberEmail } }
      : {}),
  };

  const buttonStyle = {
    shape: "rect" as const,
    label: "subscribe" as const,
    height: 44,
  };

  return (
    <div className="space-y-4">
      {error ? (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      ) : null}

      {busy ? (
        <p className="text-center text-sm text-muted-foreground">Activating your subscription…</p>
      ) : null}

      <p className="rounded-lg bg-muted/50 px-3 py-2 text-xs text-muted-foreground">
        {isTrial
          ? `You won't be charged today. After ${SUBSCRIPTION_TRIAL_DAYS} days PayPal starts billing €${SUBSCRIPTION_PRICE_EUR}/month. Cancel anytime.`
          : `€${SUBSCRIPTION_PRICE_EUR} is charged today, then every month. Cancel anytime.`}
      </p>

      <div className={busy ? "pointer-events-none opacity-60" : undefined}>
        <p className="mb-2 text-sm font-medium">Pay with PayPal</p>
        <PayPalButtons
          fundingSource={FUNDING.PAYPAL}
          style={buttonStyle}
          createSubscription={(_data, actions) =>
            actions.subscription.create(subscriptionPayload)
          }
          onApprove={handleApprove}
          onError={() => setError("PayPal checkout failed. Please try again.")}
        />

        <div className="relative my-5">
          <div className="absolute inset-0 flex items-center">
            <span className="w-full border-t border-border/80" />
          </div>
          <div className="relative flex justify-center text-xs uppercase tracking-wide">
            <span className="bg-card px-2 text-muted-foreground">or</span>
          </div>
        </div>

        <p className="mb-2 flex items-center gap-2 text-sm font-medium">
          <CreditCard className="size-4 text-muted-foreground" />
          Pay with debit or credit card
        </p>
        <PayPalButtons
          fundingSource={FUNDING.CARD}
          style={buttonStyle}
          createSubscription={(_data, actions) =>
            actions.subscription.create(subscriptionPayload)
          }
          onApprove={handleApprove}
          onError={() => setError("Card checkout failed. Please try again.")}
        />
        <p className="mt-2 text-xs text-muted-foreground">
          Visa, Mastercard and Maestro, processed securely by PayPal. For recurring plans PayPal may
          ask you to create an account while entering your card.
        </p>
      </div>
    </div>
  );
}

export function PayPalSubscribeButtons({
  clientId,
  planId,
  companyId,
  subscriberEmail,
  isTrial = false,
}: PayPalSubscribeButtonsProps) {
  return (
    <PayPalScriptProvider
      options={{
        clientId,
        intent: "subscription",
        vault: true,
        currency: SUBSCRIPTION_CURRENCY,
        components: "buttons",
      }}
    >
      <SubscribeButtons
        planId={planId}
        companyId={companyId}
        subscriberEmail={subscriberEmail}
        isTrial={isTrial}
      />
    </PayPalScriptProvider>
  );
}
