import Link from "next/link";

import { DashboardHeader } from "@/components/dashboard/dashboard-header";
import { AppointmentsManager } from "@/components/dashboard/appointments-manager";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { getDashboardStats, listAppointmentsForCompany } from "@/lib/appointments/queries";
import { requireCompanyForOwner } from "@/lib/company/queries";

export default async function DashboardPage() {
  const { company } = await requireCompanyForOwner();
  const [stats, pending] = await Promise.all([
    getDashboardStats(company.id),
    listAppointmentsForCompany(company.id, { status: "pending" }),
  ]);

  const statCards = [
    { label: "Total clients", value: stats.totalClients, hint: "Linked customers and CRM records" },
    { label: "Appointments today", value: stats.appointmentsToday, hint: "Confirmed for today" },
    { label: "Pending approval", value: stats.pendingApproval, hint: "Awaiting your confirmation" },
  ];

  return (
    <>
      <DashboardHeader
        title="Dashboard"
        description="Overview of clients, appointments, and pending bookings."
      />
      <div className="flex flex-1 flex-col gap-6 p-4 md:p-6">
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {statCards.map((stat) => (
            <Card key={stat.label} className="border-border/60 shadow-sm">
              <CardHeader className="pb-2">
                <CardDescription>{stat.label}</CardDescription>
                <CardTitle className="text-3xl font-semibold tabular-nums">
                  {stat.value}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-xs text-muted-foreground">{stat.hint}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="space-y-3">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="text-base font-semibold tracking-tight">Pending appointments</h2>
              <p className="text-sm text-muted-foreground">
                Confirm or decline without leaving the dashboard.
              </p>
            </div>
            <Link
              href="/dashboard/appointments"
              className="text-sm font-medium text-primary underline-offset-4 hover:underline"
            >
              View all
            </Link>
          </div>
          {pending.length === 0 ? (
            <Card className="border-border/60 shadow-sm">
              <CardContent className="py-8 text-sm text-muted-foreground">
                No pending requests. Share your{" "}
                <Link href="/dashboard/settings" className="text-primary underline-offset-4 hover:underline">
                  booking link
                </Link>{" "}
                with customers.
              </CardContent>
            </Card>
          ) : (
            <AppointmentsManager appointments={pending.slice(0, 5)} mode="pending" />
          )}
        </div>
      </div>
    </>
  );
}
