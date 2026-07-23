import { AuthShell } from "@/components/auth/auth-shell";
import { CompleteCompanyOAuthForm } from "@/components/auth/complete-company-oauth-form";

export default function CompleteCompanyOAuthPage() {
  return (
    <AuthShell
      badge="Business"
      title="Almost done"
      description="Add your business details to finish Google or Microsoft signup."
      wide
    >
      <CompleteCompanyOAuthForm />
    </AuthShell>
  );
}
