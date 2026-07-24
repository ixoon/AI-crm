import { DashboardHeader } from "@/components/dashboard/dashboard-header";
import { ClientsManager } from "@/components/dashboard/clients-manager";
import { listClientsForCompany } from "@/lib/clients/queries";
import { requireCompanyForOwner } from "@/lib/company/queries";

export default async function ClientsPage() {
  const { company } = await requireCompanyForOwner();
  const clients = await listClientsForCompany(company.id);

  return (
    <>
      <DashboardHeader
        title="Clients"
        description="Manage contact details, notes, and interaction history."
      />
      <div className="p-4 md:p-6">
        <ClientsManager clients={clients} industry={company.industry} />
      </div>
    </>
  );
}
