import Link from "next/link";

import { AuthShell } from "@/components/auth/auth-shell";
import { RegisterClientForm } from "@/components/auth/register-client-form";

type PageProps = {
  searchParams: Promise<{ next?: string }>;
};

export default async function RegisterClientPage({ searchParams }: PageProps) {
  const params = await searchParams;

  return (
    <AuthShell
      badge="Customer"
      title="Create customer account"
      description="Register to book appointments with participating businesses."
      footer={
        <Link href="/login" className="underline-offset-4 hover:underline">
          Back to login
        </Link>
      }
    >
      <RegisterClientForm next={params.next} />
    </AuthShell>
  );
}
