import { DashboardHeader } from "@/components/dashboard/dashboard-header";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function AppointmentsPage() {
  return (
    <>
      <DashboardHeader
        title="Appointments"
        description="Review, confirm, and comment on booking requests."
      />
      <div className="p-4 md:p-6">
        <Card>
          <CardHeader>
            <CardTitle>Appointments</CardTitle>
            <CardDescription>Pending, confirmed, and completed visits.</CardDescription>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">
            Coming soon: client-proposed times, company comments, and Brevo notifications.
          </CardContent>
        </Card>
      </div>
    </>
  );
}
