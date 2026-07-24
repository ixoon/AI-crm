import { slugifyCompanyName } from "@/lib/auth/slug";
import { paymentsEnabled } from "@/lib/payments/env";
import type { SupabaseClient } from "@supabase/supabase-js";

export async function createCompanyForOwner(
  supabase: SupabaseClient,
  ownerId: string,
  companyName: string,
  email: string,
): Promise<{ error?: string }> {
  const { data: existing } = await supabase
    .from("companies")
    .select("id")
    .eq("owner_id", ownerId)
    .maybeSingle();

  if (existing) {
    return {};
  }

  const baseSlug = slugifyCompanyName(companyName);

  for (let attempt = 0; attempt < 20; attempt++) {
    const slug = attempt === 0 ? baseSlug : `${baseSlug}-${attempt + 1}`;
    const { error } = await supabase.from("companies").insert({
      owner_id: ownerId,
      name: companyName,
      slug,
      email,
      subscription_status: paymentsEnabled() ? "incomplete" : "trial",
      subscription_plan: "free",
    });

    if (!error) {
      return {};
    }

    if (error.code === "23505") {
      continue;
    }

    return { error: error.message };
  }

  return { error: "Could not generate a unique booking link. Try a different business name." };
}

export async function ensureCompanyForOwnerFromMetadata(
  supabase: SupabaseClient,
  ownerId: string,
  email: string | undefined,
  metadata: Record<string, unknown> | undefined,
): Promise<{ error?: string }> {
  const companyName = String(metadata?.company_name ?? "").trim();
  if (!companyName) {
    return { error: "Company profile is incomplete. Please contact support." };
  }

  return createCompanyForOwner(supabase, ownerId, companyName, email ?? "");
}
