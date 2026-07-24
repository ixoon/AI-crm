import Link from "next/link";
import { redirect } from "next/navigation";
import { CheckCircle2 } from "lucide-react";

import { SignOutButton } from "@/components/auth/sign-out-button";
import { SubscribeCta } from "@/components/dashboard/subscribe-cta";
import { ThemeToggle } from "@/components/theme-toggle";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { requireCompanyForOwner } from "@/lib/company/queries";
import {
  SUBSCRIPTION_PRICE_EUR,
  SUBSCRIPTION_TRIAL_DAYS,
  isPayPalConfigured,
  paymentsEnabled,
} from "@/lib/payments/env";
import { companyHasAccess } from "@/lib/payments/subscription";

type SubscribePageProps = {
  searchParams: Promise<{ cancelled?: string; pending?: string; error?: string }>;
};

const perks = [
  "Unlimited clients and appointments",
  "Online booking page for customers",
  "Email notifications and PDF reports",
  `${SUBSCRIPTION_TRIAL_DAYS}-day free trial, cancel anytime`,
];

export default async function SubscribePage({ searchParams }: SubscribePageProps) {
  const { company } = await requireCompanyForOwner();

  if (companyHasAccess(company)) {
    redirect("/dashboard");
  }

  const params = await searchParams;
  const configured = isPayPalConfigured();

  return (
    <div className="relative flex min-h-svh flex-col overflow-hidden bg-background">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,oklch(0.55_0.22_276/0.18),transparent_55%)]" />
      <header className="relative z-10 flex items-center justify-between px-4 py-4 md:px-8">
        <div className="flex items-center gap-2 font-semibold tracking-tight">
          <span className="flex size-9 items-center justify-center rounded-lg bg-primary text-sm text-primary-foreground">
            AI
          </span>
          AI CRM
        </div>
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <SignOutButton />
        </div>
      </header>

      <main className="relative z-10 mx-auto flex w-full max-w-lg flex-1 flex-col justify-center gap-6 px-4 pb-16 pt-8">
        {params.cancelled ? (
          <Alert>
            <AlertDescription>Checkout cancelled. You can subscribe whenever you are ready.</AlertDescription>
          </Alert>
        ) : null}
        {params.pending ? (
          <Alert>
            <AlertDescription>
              Your subscription is being confirmed. This can take a moment — refresh shortly.
            </AlertDescription>
          </Alert>
        ) : null}
        {params.error ? (
          <Alert variant="destructive">
            <AlertDescription>Something went wrong with checkout. Please try again.</AlertDescription>
          </Alert>
        ) : null}

        <Card className="border-border/60 shadow-sm">
          <CardHeader>
            <CardDescription>Activate {company.name}</CardDescription>
            <CardTitle className="text-2xl">
              €{SUBSCRIPTION_PRICE_EUR}
              <span className="text-base font-normal text-muted-foreground"> / month</span>
            </CardTitle>
            <CardDescription>
              Start with a {SUBSCRIPTION_TRIAL_DAYS}-day free trial. You won&apos;t be charged today.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            <ul className="space-y-2">
              {perks.map((perk) => (
                <li key={perk} className="flex items-start gap-2 text-sm">
                  <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-primary" />
                  <span>{perk}</span>
                </li>
              ))}
            </ul>

            {!paymentsEnabled() ? (
              <Alert>
                <AlertDescription>
                  Billing is currently disabled. Your account already has full access —{" "}
                  <Link href="/dashboard" className="text-primary underline-offset-4 hover:underline">
                    go to dashboard
                  </Link>
                  .
                </AlertDescription>
              </Alert>
            ) : !configured ? (
              <Alert variant="destructive">
                <AlertDescription>
                  Payments are not fully configured yet. Contact support.
                </AlertDescription>
              </Alert>
            ) : (
              <SubscribeCta />
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
