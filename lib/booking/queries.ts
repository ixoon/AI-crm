import { createAdminClient, hasAdminClient } from "@/lib/supabase/admin";

import type { BookingPageData } from "@/lib/booking/types";
import type { Service } from "@/lib/company/types";

export async function getBookingPageBySlug(slug: string): Promise<BookingPageData | null> {
  if (!hasAdminClient()) {
    console.error("getBookingPageBySlug: SUPABASE_SERVICE_ROLE_KEY is not configured");
    return null;
  }

  const admin = createAdminClient();

  const { data: company, error: companyError } = await admin
    .from("companies")
    .select("id, name, slug, phone, address")
    .eq("slug", slug)
    .maybeSingle();

  if (companyError || !company) {
    return null;
  }

  const { data: services, error: servicesError } = await admin
    .from("services")
    .select("id, company_id, name, duration_minutes, price, is_active, created_at")
    .eq("company_id", company.id)
    .eq("is_active", true)
    .order("name", { ascending: true });

  if (servicesError) {
    console.error("getBookingPageBySlug services", servicesError.message);
    return null;
  }

  return {
    company,
    services: (services ?? []) as Service[],
  };
}
