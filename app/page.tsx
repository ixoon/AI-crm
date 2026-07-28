import Link from "next/link";
import { ArrowRight, Building2, CalendarClock, Mail, UserRound, Users } from "lucide-react";

import { ThemeToggle } from "@/components/theme-toggle";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  clientLoginPath,
  companyLoginPath,
  companyRegisterPath,
} from "@/lib/auth/constants";
import { cn } from "@/lib/utils";

const features = [
  {
    icon: Users,
    title: "Client CRM",
    description: "Contacts, notes, custom fields, and a full interaction timeline per client.",
  },
  {
    icon: CalendarClock,
    title: "Online booking",
    description: "Share your booking link. Customers propose a time; you confirm or decline.",
  },
  {
    icon: Mail,
    title: "Email updates",
    description: "Automatic emails when bookings arrive and when you approve or decline.",
  },
];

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
          <Link href="/login" className={buttonVariants({ variant: "outline" })}>
            Sign in
          </Link>
        </div>
      </header>

      <main className="relative z-10 mx-auto flex w-full max-w-5xl flex-1 flex-col justify-center gap-10 px-4 pb-16 pt-8 md:px-8">
        <div className="max-w-2xl space-y-4">
          <p className="text-sm font-medium text-primary">Built for small businesses</p>
          <h1 className="text-4xl font-semibold tracking-tight text-balance md:text-5xl">
            Clients, appointments, and confirmations in one place
          </h1>
          <p className="text-lg text-muted-foreground text-pretty">
            Manage your client list, let customers book online, confirm appointments from
            your dashboard, export PDF reports, and keep everyone updated by email.
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <Card className="border-border/60 bg-card/90 shadow-sm backdrop-blur-sm">
            <CardHeader className="space-y-3">
              <div className="flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <Building2 className="size-5" />
              </div>
              <div>
                <CardTitle className="text-lg">I run a business</CardTitle>
                <CardDescription className="mt-1.5 text-pretty">
                  Salon, clinic, garage, or any small team — manage clients, services, and
                  booking requests from your dashboard.
                </CardDescription>
              </div>
            </CardHeader>
            <CardContent className="flex flex-col gap-2 sm:flex-row">
              <Link
                href={companyRegisterPath}
                className={cn(buttonVariants({ size: "lg" }), "flex-1")}
              >
                Get started
                <ArrowRight className="size-4" />
              </Link>
              <Link
                href={companyLoginPath}
                className={cn(buttonVariants({ size: "lg", variant: "outline" }), "flex-1")}
              >
                Sign in to dashboard
              </Link>
            </CardContent>
            <p className="px-6 pb-5 text-xs text-muted-foreground">
              €5/month — pay now or choose a 7-day free trial at checkout. Cancel anytime.
            </p>
          </Card>

          <Card className="border-border/60 bg-card/90 shadow-sm backdrop-blur-sm">
            <CardHeader className="space-y-3">
              <div className="flex size-11 items-center justify-center rounded-xl bg-muted text-foreground">
                <UserRound className="size-5" />
              </div>
              <div>
                <CardTitle className="text-lg">I&apos;m a customer</CardTitle>
                <CardDescription className="mt-1.5 text-pretty">
                  Book an appointment with a business and track your visit status. Use the
                  booking link they sent you, or sign in if you already have an account.
                </CardDescription>
              </div>
            </CardHeader>
            <CardContent>
              <Link
                href={clientLoginPath}
                className={cn(buttonVariants({ size: "lg", variant: "outline" }), "w-full")}
              >
                Sign in to my appointments
              </Link>
            </CardContent>
            <p className="px-6 pb-5 text-xs text-muted-foreground">
              New customer? Open the booking link from your provider (e.g.{" "}
              <span className="font-mono text-foreground/70">/book/their-name</span>
              ).
            </p>
          </Card>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          {features.map((feature) => (
            <Card key={feature.title} className="border-border/60 bg-card/80 shadow-sm backdrop-blur-sm">
              <CardHeader className="space-y-3">
                <div className="flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <feature.icon className="size-5" />
                </div>
                <CardTitle className="text-base">{feature.title}</CardTitle>
                <CardDescription>{feature.description}</CardDescription>
              </CardHeader>
            </Card>
          ))}
        </div>
      </main>
    </div>
  );
}
