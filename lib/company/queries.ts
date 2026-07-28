import { redirect } from "next/navigation";

import { companyLoginPath, companyOAuthCompletePath } from "@/lib/auth/constants";
import { createClient } from "@/lib/supabase/server";

import type { Company, Service } from "@/lib/company/types";

const companyColumns =
  "id, owner_id, name, slug, industry, phone, email, address, logo_url, accent_color, subscription_status, subscription_plan, paypal_subscription_id, created_at, updated_at";

export async function getCompanyForOwner(userId: string): Promise<Company | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("companies")
    .select(companyColumns)
    .eq("owner_id", userId)
    .maybeSingle();

  if (error) {
    console.error("getCompanyForOwner", error.message);
    return null;
  }

  return data as Company | null;
}

export async function requireCompanyForOwner(): Promise<{
  userId: string;
  company: Company;
}> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect(companyLoginPath);
  }

  const company = await getCompanyForOwner(user.id);

  if (!company) {
    redirect(companyOAuthCompletePath);
  }

  return { userId: user.id, company };
}

export async function listActiveServices(companyId: string): Promise<Service[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("services")
    .select("id, company_id, name, duration_minutes, price, is_active, created_at")
    .eq("company_id", companyId)
    .eq("is_active", true)
    .order("created_at", { ascending: true });

  if (error) {
    console.error("listActiveServices", error.message);
    return [];
  }

  return (data ?? []) as Service[];
}

export async function countActiveServices(companyId: string): Promise<number> {
  const supabase = await createClient();
  const { count, error } = await supabase
    .from("services")
    .select("id", { count: "exact", head: true })
    .eq("company_id", companyId)
    .eq("is_active", true);

  if (error) {
    console.error("countActiveServices", error.message);
    return 0;
  }

  return count ?? 0;
}
