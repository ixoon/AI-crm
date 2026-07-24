import Link from "next/link";

import { DashboardHeader } from "@/components/dashboard/dashboard-header";
import { CompanyAccountSecurity } from "@/components/dashboard/company-account-security";
import { CompanyLogoForm } from "@/components/dashboard/company-logo-form";
import { CompanySettingsForm } from "@/components/dashboard/company-settings-form";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { companyProfileComplete } from "@/lib/company/onboarding";
import { requireCompanyForOwner } from "@/lib/company/queries";
import { createClient } from "@/lib/supabase/server";

function appOrigin(): string {
  const fromEnv = process.env.NEXT_PUBLIC_APP_URL?.replace(/\/$/, "");
  if (fromEnv) {
    return fromEnv;
  }
  return "http://localhost:3000";
}

type SettingsPageProps = {
  searchParams: Promise<{ onboarding?: string; password?: string }>;
};

export default async function SettingsPage({ searchParams }: SettingsPageProps) {
  const { company } = await requireCompanyForOwner();
  const params = await searchParams;
  const onboarding =
    params.onboarding === "1" || !companyProfileComplete(company);

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const hasEmailPassword = Boolean(
    user?.identities?.some((identity) => identity.provider === "email"),
  );

  return (
    <>
      <DashboardHeader
        title="Settings"
        description="Company profile, booking link, account security, and contact details."
      />
      <div className="flex flex-col gap-6 p-4 md:p-6">
        {params.password === "updated" ? (
          <Alert>
            <AlertDescription>Your password was updated successfully.</AlertDescription>
          </Alert>
        ) : null}

        <CompanySettingsForm
          company={company}
          appOrigin={appOrigin()}
          onboarding={onboarding}
        />

        {!onboarding ? <CompanyLogoForm logoUrl={company.logo_url} /> : null}

        {!onboarding && user?.email ? (
          <CompanyAccountSecurity userEmail={user.email} hasEmailPassword={hasEmailPassword} />
        ) : null}

        {!onboarding ? (
          <p className="text-xs text-muted-foreground">
            Customer accounts use the{" "}
            <Link href="/account" className="text-primary underline-offset-4 hover:underline">
              customer account area
            </Link>{" "}
            — not this dashboard.
          </p>
        ) : null}
      </div>
    </>
  );
}
