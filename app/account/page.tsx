import Link from "next/link";
import { redirect } from "next/navigation";

import {
  ClientAppointmentsSection,
  normalizeAppointmentEmbed,
  type ClientAppointmentRow,
} from "@/components/account/client-appointments-section";
import { ClientProfileCard } from "@/components/account/client-profile-card";
import { SignOutButton } from "@/components/auth/sign-out-button";
import { ThemeToggle } from "@/components/theme-toggle";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { dashboardPath } from "@/lib/auth/constants";
import { getCurrentProfile } from "@/lib/auth/profile";
import { createClient } from "@/lib/supabase/server";

export default async function AccountPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login/client");
  }

  const profile = await getCurrentProfile();

  if (profile?.role === "company_owner") {
    redirect(dashboardPath);
  }

  const { data: appointmentsRaw } = await supabase
    .from("appointments")
    .select(
      `
      id,
      starts_at,
      status,
      reason,
      company_comment,
      company:companies ( name, slug ),
      service:services ( name )
    `,
    )
    .order("starts_at", { ascending: false })
    .limit(50);

  const now = Date.now();
  const appointments: ClientAppointmentRow[] = (appointmentsRaw ?? []).map((row) => ({
    id: row.id,
    starts_at: row.starts_at,
    status: row.status,
    reason: row.reason,
    company_comment: row.company_comment,
    company: normalizeAppointmentEmbed(
      row.company as ClientAppointmentRow["company"] | ClientAppointmentRow["company"][],
    ),
    service: normalizeAppointmentEmbed(
      row.service as ClientAppointmentRow["service"] | ClientAppointmentRow["service"][],
    ),
  }));

  const upcoming = appointments
    .filter((a) => new Date(a.starts_at).getTime() >= now && a.status !== "cancelled")
    .sort((a, b) => new Date(a.starts_at).getTime() - new Date(b.starts_at).getTime());

  const pastAndCancelled = appointments.filter(
    (a) => new Date(a.starts_at).getTime() < now || a.status === "cancelled",
  );

  const pendingCount = appointments.filter((a) => a.status === "pending").length;
  const confirmedUpcoming = upcoming.filter((a) => a.status === "confirmed").length;

  return (
    <div className="min-h-svh bg-muted/30">
      <header className="sticky top-0 z-10 flex items-center justify-between border-b bg-background/90 px-4 py-4 backdrop-blur md:px-8">
        <Link href="/" className="font-semibold tracking-tight">
          AI CRM
        </Link>
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <SignOutButton />
        </div>
      </header>

      <main className="mx-auto max-w-2xl space-y-6 p-4 md:p-8">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Your account</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Manage your profile and track appointment requests with local businesses.
          </p>
        </div>

        <div className="grid gap-3 sm:grid-cols-3">
          <Card className="border-border/60 shadow-sm">
            <CardHeader className="pb-2">
              <CardDescription>Pending</CardDescription>
              <CardTitle className="text-2xl tabular-nums">{pendingCount}</CardTitle>
            </CardHeader>
          </Card>
          <Card className="border-border/60 shadow-sm">
            <CardHeader className="pb-2">
              <CardDescription>Upcoming confirmed</CardDescription>
              <CardTitle className="text-2xl tabular-nums">{confirmedUpcoming}</CardTitle>
            </CardHeader>
          </Card>
          <Card className="border-border/60 shadow-sm">
            <CardHeader className="pb-2">
              <CardDescription>Total requests</CardDescription>
              <CardTitle className="text-2xl tabular-nums">{appointments.length}</CardTitle>
            </CardHeader>
          </Card>
        </div>

        <ClientProfileCard
          email={user.email ?? profile?.email ?? ""}
          fullName={profile?.full_name ?? ""}
          phone={profile?.phone ?? null}
        />

        <Card>
          <CardHeader>
            <CardTitle>Appointments</CardTitle>
            <CardDescription>
              Your booking message and any reply from the business are shown on each card.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-8">
            <ClientAppointmentsSection
              title="Upcoming"
              description="Pending and confirmed visits that are still in the future."
              items={upcoming}
              emptyMessage="Nothing scheduled yet. Use a business booking link to request a visit."
            />
            <ClientAppointmentsSection
              title="Past & declined"
              description="Earlier visits and declined requests."
              items={pastAndCancelled}
              emptyMessage="No past appointments."
            />
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
