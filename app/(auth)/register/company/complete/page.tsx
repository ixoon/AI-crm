import Link from "next/link";
import { redirect } from "next/navigation";

import { AuthShell } from "@/components/auth/auth-shell";
import { CompleteCompanyOAuthForm } from "@/components/auth/complete-company-oauth-form";
import {
  companyLoginPath,
  companyRegisterPath,
  subscribePath,
} from "@/lib/auth/constants";
import { getCompanyForOwner } from "@/lib/company/queries";
import { createClient } from "@/lib/supabase/server";

export default async function CompleteCompanyOAuthPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect(
      `${companyRegisterPath}?error=${encodeURIComponent(
        "Sign in with Google again to finish setting up your business.",
      )}`,
    );
  }

  const company = await getCompanyForOwner(user.id);
  if (company) {
    redirect(subscribePath);
  }

  return (
    <AuthShell
      badge="Business"
      title="Almost done"
      description="Add your business details, then choose a plan to activate your workspace."
      wide
      footer={
        <Link href={companyLoginPath} className="underline-offset-4 hover:underline">
          Already finished? Sign in
        </Link>
      }
    >
      <CompleteCompanyOAuthForm />
    </AuthShell>
  );
}
