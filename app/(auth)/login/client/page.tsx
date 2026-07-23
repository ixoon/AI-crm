import Link from "next/link";

import { AuthShell } from "@/components/auth/auth-shell";
import { LoginForm } from "@/components/auth/login-form";
import { clientRegisterPath } from "@/lib/auth/constants";

type PageProps = {
  searchParams: Promise<{ next?: string; error?: string; registered?: string }>;
};

export default async function ClientLoginPage({ searchParams }: PageProps) {
  const params = await searchParams;
  const banner = params.registered
    ? "Account created. Check your email to confirm, then sign in."
    : params.error
      ? decodeURIComponent(params.error)
      : undefined;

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
