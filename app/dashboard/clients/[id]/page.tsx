import { DashboardHeader } from "@/components/dashboard/dashboard-header";
import { ClientDetailManager } from "@/components/dashboard/client-detail-manager";
import { requireClientDetail } from "@/lib/clients/queries";
import { requireCompanyForOwner } from "@/lib/company/queries";

type ClientDetailPageProps = {
  params: Promise<{ id: string }>;
};

export default async function ClientDetailPage({ params }: ClientDetailPageProps) {
  const { id } = await params;
  const [{ company }, { client, timeline }] = await Promise.all([
    requireCompanyForOwner(),
    requireClientDetail(id),
  ]);

  return (
    <>
      <DashboardHeader
        title={client.name}
        description="Client profile, timeline, and PDF export."
      />
      <div className="p-4 md:p-6">
        <ClientDetailManager
          client={client}
          timeline={timeline}
          industry={company.industry}
        />
      </div>
    </>
  );
}
