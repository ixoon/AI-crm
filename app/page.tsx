import Link from "next/link";

import { ThemeToggle } from "@/components/theme-toggle";
import { buttonVariants } from "@/components/ui/button";
import { clientLoginPath, companyLoginPath, companyRegisterPath } from "@/lib/auth/constants";
import { cn } from "@/lib/utils";

export default function Home() {
  return (
    <div className="relative flex min-h-svh flex-col overflow-hidden bg-background">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,oklch(0.55_0.22_276/0.18),transparent_55%)] dark:bg-[radial-gradient(ellipse_at_top,oklch(0.55_0.22_276/0.25),transparent_55%)]" />
      <header className="relative z-10 flex items-center justify-between px-4 py-4 md:px-8">
        <div className="flex items-center gap-2 font-semibold tracking-tight">
          <span className="flex size-9 items-center justify-center rounded-lg bg-primary text-sm text-primary-foreground">
            AI
          </span>
          AI CRM
        </div>
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <Link href={companyLoginPath} className={buttonVariants({ variant: "outline" })}>
            Company login
          </Link>
        </div>
      </header>

      <main className="relative z-10 mx-auto flex w-full max-w-5xl flex-1 flex-col justify-center gap-8 px-4 pb-16 pt-8 md:px-8">
        <div className="max-w-2xl space-y-4">
          <p className="text-sm font-medium text-primary">Built for small businesses</p>
          <h1 className="text-4xl font-semibold tracking-tight text-balance md:text-5xl">
            Clients, appointments, and confirmations in one place
          </h1>
          <p className="text-lg text-muted-foreground text-pretty">
            Manage your client list, let customers book online, confirm appointments from
            your dashboard, and keep everyone updated by email.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link href={companyLoginPath} className={cn(buttonVariants({ size: "lg" }))}>
            Company dashboard
          </Link>
          <Link
            href={companyRegisterPath}
            className={cn(buttonVariants({ size: "lg", variant: "outline" }))}
          >
            Start free business trial
          </Link>
          <Link
            href={clientLoginPath}
            className={cn(buttonVariants({ size: "lg", variant: "ghost" }))}
          >
            Customer login
          </Link>
        </div>
      </main>
    </div>
  );
}
