import { DashboardHeader } from "@/components/dashboard/dashboard-header";
import { ServicesManager } from "@/components/dashboard/services-manager";
import { companyProfileComplete } from "@/lib/company/onboarding";
import { seedIndustryServicesIfEmpty } from "@/lib/company/service-presets";
import { listActiveServices, requireCompanyForOwner } from "@/lib/company/queries";
import { createClient } from "@/lib/supabase/server";

type ServicesPageProps = {
  searchParams: Promise<{ onboarding?: string }>;
};

export default async function ServicesPage({ searchParams }: ServicesPageProps) {
  const { company } = await requireCompanyForOwner();
  let services = await listActiveServices(company.id);

  if (services.length === 0 && company.industry) {
    const supabase = await createClient();
    await seedIndustryServicesIfEmpty(supabase, company.id, company.industry);
    services = await listActiveServices(company.id);
  }

  const params = await searchParams;
  const onboarding =
    params.onboarding === "1" ||
    services.length === 0 ||
    !companyProfileComplete(company);

  return (
    <>
      <DashboardHeader
        title="Services"
        description="Offerings clients can choose when booking."
      />
      <div className="p-4 md:p-6">
        <ServicesManager services={services} onboarding={onboarding} />
      </div>
    </>
  );
}
