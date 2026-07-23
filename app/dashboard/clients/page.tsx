import { DashboardHeader } from "@/components/dashboard/dashboard-header";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function ClientsPage() {
  return (
    <>
      <DashboardHeader
        title="Clients"
        description="Manage contact details, notes, and interaction history."
      />
      <div className="p-4 md:p-6">
        <Card>
          <CardHeader>
            <CardTitle>Client list</CardTitle>
            <CardDescription>CRUD and timeline views will be implemented here.</CardDescription>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">
            Coming soon: add clients, custom fields, last call/visit, and PDF export.
          </CardContent>
        </Card>
      </div>
    </>
  );
}
