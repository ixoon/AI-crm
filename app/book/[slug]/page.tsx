import Link from "next/link";
import { notFound, redirect } from "next/navigation";

import { BookingForm } from "@/components/booking/booking-form";
import { SignOutButton } from "@/components/auth/sign-out-button";
import { ThemeToggle } from "@/components/theme-toggle";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { clientAccountPath, clientLoginPath, dashboardPath } from "@/lib/auth/constants";
import { getCurrentProfile } from "@/lib/auth/profile";
import { getBookingPageBySlug } from "@/lib/booking/queries";
import { getCompanyForOwner } from "@/lib/company/queries";
import { hasAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

type BookPageProps = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ requested?: string }>;
};

export default async function BookPage({ params, searchParams }: BookPageProps) {
  const { slug } = await params;
  const query = await searchParams;

  if (!hasAdminClient()) {
    return (
      <BookShell title="Booking unavailable" auth={null}>
        <p className="text-sm text-muted-foreground">
          Server configuration is incomplete (missing service role key). The business cannot accept
          online bookings yet.
        </p>
      </BookShell>
    );
  }

  const booking = await getBookingPageBySlug(slug);
  if (!booking) {
    notFound();
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect(`${clientLoginPath}?next=${encodeURIComponent(`/book/${slug}`)}`);
  }

  const profile = await getCurrentProfile();

  let viewer: "client" | "company_owner" | "company_owner_other" = "client";
  if (profile?.role === "company_owner") {
    const ownCompany = await getCompanyForOwner(user.id);
    viewer = ownCompany?.slug === slug ? "company_owner" : "company_owner_other";
  }

  const authHeader = {
    displayName: profile?.full_name?.trim() || user.email || "Account",
    role: profile?.role ?? "client",
  };

  return (
    <BookShell title={booking.company.name} auth={authHeader}>
      <div className="grid gap-6 lg:grid-cols-[1fr_1.1fr]">
        <Card>
          <CardHeader>
            <CardTitle>{booking.company.name}</CardTitle>
            <CardDescription>Book an appointment online</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            {booking.company.phone ? (
              <p>
                <span className="text-muted-foreground">Phone:</span> {booking.company.phone}
              </p>
            ) : null}
            {booking.company.address ? (
              <p>
                <span className="text-muted-foreground">Address:</span> {booking.company.address}
              </p>
            ) : null}
            <p className="text-xs text-muted-foreground">
              Booking link: <span className="font-mono">/book/{booking.company.slug}</span>
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Request a visit</CardTitle>
            <CardDescription>
              Choose a service and propose a time. The business confirms before it is final.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <BookingForm
              slug={slug}
              booking={booking}
              viewer={viewer}
              requested={query.requested === "1"}
            />
          </CardContent>
        </Card>
      </div>
    </BookShell>
  );
}

type BookShellAuth = {
  displayName: string;
  role: string;
};

function BookShell({
  title,
  children,
  auth,
}: {
  title: string;
  children: React.ReactNode;
  auth: BookShellAuth | null;
}) {
  return (
    <div className="min-h-svh bg-muted/30">
      <header className="flex items-center justify-between border-b bg-background px-4 py-4 md:px-8">
        <Link href="/" className="font-semibold tracking-tight">
          AI CRM
        </Link>
        <div className="flex items-center gap-2">
          <ThemeToggle />
          {auth ? (
            <>
              <span className="hidden max-w-[12rem] truncate text-sm text-muted-foreground sm:inline">
                {auth.displayName}
              </span>
              {auth.role === "company_owner" ? (
                <Link
                  href={dashboardPath}
                  className="text-sm font-medium text-primary underline-offset-4 hover:underline"
                >
                  Dashboard
                </Link>
              ) : (
                <Link
                  href={clientAccountPath}
                  className="text-sm font-medium text-primary underline-offset-4 hover:underline"
                >
                  My account
                </Link>
              )}
              <SignOutButton />
            </>
          ) : null}
        </div>
      </header>
      <main className="mx-auto max-w-4xl p-4 md:p-8">
        <h1 className="mb-6 text-2xl font-semibold tracking-tight">{title}</h1>
        {children}
      </main>
    </div>
  );
}
