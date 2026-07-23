import { DashboardHeader } from "@/components/dashboard/dashboard-header";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function ServicesPage() {
  return (
    <>
      <DashboardHeader
        title="Services"
        description="Configure offerings and industry presets for your business."
      />
      <div className="p-4 md:p-6">
        <Card>
          <CardHeader>
            <CardTitle>Services</CardTitle>
            <CardDescription>Name, duration, and optional pricing per service.</CardDescription>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">
            Coming soon: industry templates (dentist, mechanic, salon) and editable service list.
          </CardContent>
        </Card>
      </div>
    </>
  );
}
