import Link from "next/link";

import { AuthShell } from "@/components/auth/auth-shell";
import { RegisterCompanyForm } from "@/components/auth/register-company-form";
import { companyLoginPath } from "@/lib/auth/constants";

type PageProps = {
  searchParams: Promise<{ registered?: string }>;
};

export default async function RegisterCompanyPage({ searchParams }: PageProps) {
  const params = await searchParams;

  if (params.registered) {
    return (
      <AuthShell
        title="Check your email"
        description="Confirm your address to finish business signup."
        footer={
          <Link href={companyLoginPath} className="underline-offset-4 hover:underline">
            Back to company login
          </Link>
        }
      >
        <p className="text-sm text-muted-foreground">
          We sent a confirmation link to your inbox. After confirming, sign in to open
          your dashboard.
        </p>
      </AuthShell>
    );
  }

  return (
    <AuthShell
      badge="Business"
      wide
      title="Create business account"
      description="Create your business workspace — subscribe or start a free trial after signup."
      footer={
        <Link href={companyLoginPath} className="underline-offset-4 hover:underline">
          Already have a company account? Sign in
        </Link>
      }
    >
      <RegisterCompanyForm />
    </AuthShell>
  );
}
