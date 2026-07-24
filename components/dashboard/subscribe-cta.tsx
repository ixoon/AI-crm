"use client";

import { useActionState } from "react";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { startSubscription, type SubscriptionActionState } from "@/lib/payments/actions";

const initialState: SubscriptionActionState = {};

type SubscribeCtaProps = {
  disabled?: boolean;
};

export function SubscribeCta({ disabled = false }: SubscribeCtaProps) {
  const [state, action, pending] = useActionState(startSubscription, initialState);

  return (
    <div className="space-y-3">
      {state.error ? (
        <Alert variant="destructive">
          <AlertDescription>{state.error}</AlertDescription>
        </Alert>
      ) : null}
      <form action={action}>
        <Button type="submit" className="h-10 w-full" disabled={pending || disabled}>
          {pending ? "Redirecting to PayPal…" : "Subscribe with PayPal"}
        </Button>
      </form>
      <p className="text-center text-xs text-muted-foreground">
        You will be redirected to PayPal to approve the subscription. Cancel anytime.
      </p>
    </div>
  );
}
