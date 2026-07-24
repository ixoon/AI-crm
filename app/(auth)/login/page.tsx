import Link from "next/link";

import { AuthShell } from "@/components/auth/auth-shell";
import { buttonVariants } from "@/components/ui/button";
import { clientLoginPath, clientRegisterPath, companyLoginPath, companyRegisterPath } from "@/lib/auth/constants";
import { cn } from "@/lib/utils";
import { Building2Icon, UserRoundIcon } from "lucide-react";

export default function LoginHubPage() {
  return (
    <AuthShell
      title="Sign in"
      description="Choose whether you manage a business or book as a customer."
      footer={
        <Link href="/" className="underline-offset-4 hover:underline">
          Back to home
        </Link>
      }
    >
      <div className="grid gap-3">
        <Link
          href={companyLoginPath}
          className="group flex items-start gap-3 rounded-xl border border-border/70 bg-muted/20 p-4 transition-colors hover:border-primary/30 hover:bg-primary/5"
        >
          <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <Building2Icon className="size-5" />
          </span>
          <span>
            <span className="block font-medium">I run a business</span>
            <span className="mt-0.5 block text-sm text-muted-foreground">
              Dashboard, clients, appointments, and settings
            </span>
            <span className={cn(buttonVariants({ size: "sm" }), "mt-3 inline-flex")}>
              Sign in to dashboard
            </span>
          </span>
        </Link>
        <Link
          href={clientLoginPath}
          className="group flex items-start gap-3 rounded-xl border border-border/70 bg-muted/20 p-4 transition-colors hover:border-primary/30 hover:bg-primary/5"
        >
          <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-muted text-foreground">
            <UserRoundIcon className="size-5" />
          </span>
          <span>
            <span className="block font-medium">I&apos;m a customer</span>
            <span className="mt-0.5 block text-sm text-muted-foreground">
              View appointments and booking status
            </span>
            <span
              className={cn(
                buttonVariants({ size: "sm", variant: "outline" }),
                "mt-3 inline-flex",
              )}
            >
              Sign in to my appointments
            </span>
          </span>
        </Link>
      </div>
      <p className="mt-5 text-center text-xs text-muted-foreground">
        New here?{" "}
        <Link href={companyRegisterPath} className="text-primary hover:underline">
          Register a business
        </Link>
        {" · "}
        <Link href={clientRegisterPath} className="text-primary hover:underline">
          Register as customer
        </Link>
      </p>
    </AuthShell>
  );
}
