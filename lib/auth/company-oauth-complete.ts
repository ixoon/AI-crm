"use server";

import { redirect } from "next/navigation";

import { createCompanyForOwner } from "@/lib/auth/company";
import type { AuthActionState } from "@/lib/auth/actions";
import { dashboardPath } from "@/lib/auth/constants";
import { createClient } from "@/lib/supabase/server";

export async function completeCompanyOAuthSignup(
  _prev: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const companyName = String(formData.get("companyName") ?? "").trim();
  const industry = String(formData.get("industry") ?? "").trim() || null;

  if (!companyName) {
    return { error: "Business name is required." };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login/company");
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  if (profile?.role !== "company_owner") {
    return { error: "This session is not a business signup." };
  }

  const result = await createCompanyForOwner(
    supabase,
    user.id,
    companyName,
    user.email ?? "",
  );

  if (result.error) {
    return { error: result.error };
  }

  if (industry) {
    await supabase.from("companies").update({ industry }).eq("owner_id", user.id);
  }

  redirect(dashboardPath);
}
