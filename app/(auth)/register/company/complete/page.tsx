import { redirect } from "next/navigation";

import { AuthShell } from "@/components/auth/auth-shell";
import { CompleteCompanyOAuthForm } from "@/components/auth/complete-company-oauth-form";
import { companyLoginPath, dashboardPath } from "@/lib/auth/constants";
import { getCompanyForOwner } from "@/lib/company/queries";
import { createClient } from "@/lib/supabase/server";

export default async function CompleteCompanyOAuthPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect(companyLoginPath);
  }

  const company = await getCompanyForOwner(user.id);
  if (company) {
    redirect(dashboardPath);
  }

  return (
    <AuthShell
      badge="Business"
      title="Almost done"
      description="Add your business details to finish Google signup."
      wide
    >
      <CompleteCompanyOAuthForm />
    </AuthShell>
  );
}
