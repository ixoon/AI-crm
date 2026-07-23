import Link from "next/link";

import { DashboardHeader } from "@/components/dashboard/dashboard-header";
import { AppointmentsManager } from "@/components/dashboard/appointments-manager";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { getDashboardStats, listAppointmentsForCompany } from "@/lib/appointments/queries";
import { requireCompanyForOwner } from "@/lib/company/queries";
import { formatDateTime } from "@/lib/format/datetime";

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

        <Card className="border-border/60 shadow-sm">
          <CardHeader className="flex flex-row items-start justify-between gap-4">
            <div>
              <CardTitle>Pending appointments</CardTitle>
              <CardDescription>
                New booking requests appear here until you confirm or decline.
              </CardDescription>
            </div>
            <Link
              href="/dashboard/appointments"
              className="text-sm font-medium text-primary underline-offset-4 hover:underline"
            >
              View all
            </Link>
          </CardHeader>
          <CardContent className="space-y-3">
            {pending.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                No pending requests. Share your{" "}
                <Link href="/dashboard/settings" className="text-primary underline-offset-4 hover:underline">
                  booking link
                </Link>{" "}
                with customers.
              </p>
            ) : (
              pending.slice(0, 5).map((item) => (
                <div
                  key={item.id}
                  className="flex flex-col gap-2 rounded-xl border bg-card p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div>
                    <p className="font-medium">{item.client.name}</p>
                    <p className="text-sm text-muted-foreground">
                      {item.service?.name ?? "Service"} · {formatDateTime(item.starts_at)}
                    </p>
                  </div>
                  <Badge variant="secondary" className="w-fit capitalize">
                    {item.status}
                  </Badge>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>
    </>
  );
}
