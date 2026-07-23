import Link from "next/link";

import { AuthShell } from "@/components/auth/auth-shell";
import { LoginForm } from "@/components/auth/login-form";
import { companyRegisterPath } from "@/lib/auth/constants";

const errorMessages: Record<string, string> = {
  company_only: "Only company accounts can access the dashboard.",
  no_company_account:
    "No company account found. Create a business account or use company login.",
  oauth_start_failed: "Could not start social login. Try again.",
};

type PageProps = {
  searchParams: Promise<{ next?: string; error?: string; registered?: string }>;
};

export default async function CompanyLoginPage({ searchParams }: PageProps) {
  const params = await searchParams;
  const banner = params.registered
    ? "Business account created. Check your email to confirm, then sign in."
    : params.error
      ? errorMessages[params.error] ?? params.error
      : undefined;

  return (
    <AuthShell
      badge="Business"
      title="Company login"
      description="Sign in to your business workspace and dashboard."
      footer={
        <>
          <Link href="/login" className="underline-offset-4 hover:underline">
            Other login options
          </Link>
          {" · "}
          <Link href={companyRegisterPath} className="underline-offset-4 hover:underline">
            Business signup
          </Link>
        </>
      }
    >
      <LoginForm
        role="company_owner"
        next={params.next}
        banner={banner}
        registerHref={companyRegisterPath}
      />
    </AuthShell>
  );
}
