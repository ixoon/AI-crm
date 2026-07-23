import Link from "next/link";
import { redirect } from "next/navigation";

import { UpdatePasswordForm } from "@/components/auth/update-password-form";
import { AuthShell } from "@/components/auth/auth-shell";
import { createClient } from "@/lib/supabase/server";

export default async function UpdatePasswordPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login/client?error=sign_in_to_reset");
  }

  return (
    <AuthShell
      badge="Security"
      title="Set a new password"
      description="Choose a strong password for your account."
      footer={
        <Link href="/" className="underline-offset-4 hover:underline">
          Back to home
        </Link>
      }
    >
      <UpdatePasswordForm />
    </AuthShell>
  );
}
