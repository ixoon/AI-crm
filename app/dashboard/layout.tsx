import { redirect } from "next/navigation";

import { AppSidebar } from "@/components/dashboard/app-sidebar";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { requireCompanyForOwner } from "@/lib/company/queries";
import { companyHasAccess } from "@/lib/payments/subscription";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { company } = await requireCompanyForOwner();

  if (!companyHasAccess(company)) {
    redirect("/subscribe");
  }

  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset className="min-h-svh bg-muted/30">{children}</SidebarInset>
    </SidebarProvider>
  );
}
