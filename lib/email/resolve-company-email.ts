import type { SupabaseClient } from "@supabase/supabase-js";

/** Company contact email, or owner profile/auth email as fallback. */
export async function resolveCompanyNotificationEmail(
  admin: SupabaseClient,
  companyId: string,
  ownerId: string,
  companyEmail: string | null,
): Promise<string | null> {
  if (companyEmail?.trim()) {
    return companyEmail.trim();
  }

  const { data: profile } = await admin
    .from("profiles")
    .select("email")
    .eq("id", ownerId)
    .maybeSingle();

  if (profile?.email?.trim()) {
    return profile.email.trim();
  }

  const { data: userData, error } = await admin.auth.admin.getUserById(ownerId);
  if (error) {
    console.error("resolveCompanyNotificationEmail getUserById", error.message);
    return null;
  }

  return userData.user?.email?.trim() ?? null;
}
