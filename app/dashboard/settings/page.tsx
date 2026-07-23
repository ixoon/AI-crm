import { DashboardHeader } from "@/components/dashboard/dashboard-header";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function SettingsPage() {
  return (
    <>
      <DashboardHeader
        title="Settings"
        description="Company profile, booking link, logo, and subscription."
      />
      <div className="p-4 md:p-6">
        <Card>
          <CardHeader>
            <CardTitle>Company settings</CardTitle>
            <CardDescription>Public booking slug, branding, and contact info.</CardDescription>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">
            Coming soon: logo upload (Supabase Storage), booking URL, and PayPal subscription status.
          </CardContent>
        </Card>
      </div>
    </>
  );
}
