import Link from "next/link";

import { AuthShell } from "@/components/auth/auth-shell";
import { LoginForm } from "@/components/auth/login-form";
import { clientRegisterPath } from "@/lib/auth/constants";

const errorMessages: Record<string, string> = {
  oauth_start_failed:
    "Google login is not configured yet. Use email sign-in, or follow the setup steps below.",
  missing_code: "Sign-in was interrupted. Please try again.",
  session_failed: "Could not create a session. Please try again.",
  profile_missing: "Account profile missing. Contact support.",
};

type PageProps = {
  searchParams: Promise<{ next?: string; error?: string; registered?: string }>;
};

function resolveErrorMessage(error: string | undefined): string | undefined {
  if (!error) {
    return undefined;
  }
  const decoded = decodeURIComponent(error);
  return errorMessages[decoded] ?? decoded;
}

export default async function ClientLoginPage({ searchParams }: PageProps) {
  const params = await searchParams;
  const errorMessage = resolveErrorMessage(params.error);
  const banner = params.registered
    ? "Account created. Check your email to confirm, then sign in."
    : errorMessage;

  return (
    <AuthShell
      badge="Customer"
      title="Customer login"
      description="Sign in to book and manage your appointments."
      footer={
        <Link href="/login" className="underline-offset-4 hover:underline">
          Other login options
        </Link>
      }
    >
      <LoginForm
        role="client"
        next={params.next}
        banner={banner}
        registerHref={
          params.next
            ? `${clientRegisterPath}?next=${encodeURIComponent(params.next)}`
            : clientRegisterPath
        }
      />
    </AuthShell>
  );
}
