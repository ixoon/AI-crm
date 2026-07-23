import { DashboardHeader } from "@/components/dashboard/dashboard-header";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

const stats = [
  { label: "Total clients", value: "—", hint: "Connect Supabase to load data" },
  { label: "Appointments today", value: "—", hint: "Scheduled for today" },
  { label: "Pending approval", value: "—", hint: "Awaiting your confirmation" },
];

const pendingPreview = [
  {
    client: "Sample client",
    service: "Consultation",
    when: "Tomorrow, 10:00",
    status: "pending" as const,
  },
];

export default function DashboardPage() {
  return (
    <>
      <DashboardHeader
        title="Dashboard"
        description="Overview of clients, appointments, and pending bookings."
      />
      <div className="flex flex-1 flex-col gap-6 p-4 md:p-6">
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {stats.map((stat) => (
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
          <CardHeader>
            <CardTitle>Pending appointments</CardTitle>
            <CardDescription>
              New booking requests appear here until you confirm or decline.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {pendingPreview.map((item) => (
              <div
                key={`${item.client}-${item.when}`}
                className="flex flex-col gap-2 rounded-xl border bg-card p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <p className="font-medium">{item.client}</p>
                  <p className="text-sm text-muted-foreground">
                    {item.service} · {item.when}
                  </p>
                </div>
                <Badge variant="secondary" className="w-fit capitalize">
                  {item.status}
                </Badge>
              </div>
            ))}
            <p className="text-xs text-muted-foreground">
              Placeholder preview — real data will load after Supabase setup.
            </p>
          </CardContent>
        </Card>
      </div>
    </>
  );
}
