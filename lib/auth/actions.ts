"use server";

import { redirect } from "next/navigation";

import {
  clientAccountPath,
  clientLoginPath,
  companyLoginPath,
  dashboardPath,
  subscribePath,
  type UserRole,
} from "@/lib/auth/constants";
import { createCompanyForOwner, ensureCompanyForOwnerFromMetadata } from "@/lib/auth/company";
import { ensureProfileForUser } from "@/lib/auth/profile";
import { seedIndustryServicesIfEmpty } from "@/lib/company/service-presets";
import { createClient } from "@/lib/supabase/server";

export type AuthActionState = {
  error?: string;
};

function safeNextPath(next: string | null, fallback: string): string {
  if (!next || !next.startsWith("/") || next.startsWith("//")) {
    return fallback;
  }
  return next;
}

export async function signInWithPassword(
  role: UserRole,
  _prev: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const next = safeNextPath(
    String(formData.get("next") ?? ""),
    role === "company_owner" ? dashboardPath : clientAccountPath,
  );

  if (!email || !password) {
    return { error: "Email and password are required." };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) {
    return { error: error.message };
  }

  const profile = await ensureProfileForUser(data.user);

  if (!profile) {
    await supabase.auth.signOut();
    return {
      error:
        "Could not load your profile. Run supabase/migrations/20260323000000_auth_profiles.sql in the Supabase SQL Editor, then try again.",
    };
  }

  if (role === "company_owner" && profile.role !== "company_owner") {
    await supabase.auth.signOut();
    return {
      error:
        "This account is not a company account. Use customer login or contact support.",
    };
  }

  if (role === "company_owner") {
    const { data: company } = await supabase
      .from("companies")
      .select("id")
      .eq("owner_id", data.user.id)
      .maybeSingle();

    if (!company) {
      const companyResult = await ensureCompanyForOwnerFromMetadata(
        supabase,
        data.user.id,
        data.user.email,
        data.user.user_metadata as Record<string, unknown>,
      );
      if (companyResult.error) {
        await supabase.auth.signOut();
        return { error: companyResult.error };
      }
    }
  }

  if (role === "client" && profile.role !== "client") {
    await supabase.auth.signOut();
    return { error: "Use company login for business accounts." };
  }

  redirect(next);
}

export async function signUpClient(
  _prev: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const fullName = String(formData.get("fullName") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const next = safeNextPath(String(formData.get("next") ?? ""), clientAccountPath);

  if (!fullName || !email || !password) {
    return { error: "All fields are required." };
  }

  if (password.length < 8) {
    return { error: "Password must be at least 8 characters." };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        full_name: fullName,
        role: "client",
      },
    },
  });

  if (error) {
    return { error: error.message };
  }

  if (data.user) {
    await ensureProfileForUser(data.user);
  }

  redirect(`${clientLoginPath}?registered=1&next=${encodeURIComponent(next)}`);
}

export async function signUpCompany(
  _prev: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const companyName = String(formData.get("companyName") ?? "").trim();
  const fullName = String(formData.get("fullName") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const industry = String(formData.get("industry") ?? "").trim() || null;

  if (!companyName || !fullName || !email || !password) {
    return { error: "All required fields must be filled in." };
  }

  if (password.length < 8) {
    return { error: "Password must be at least 8 characters." };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        full_name: fullName,
        role: "company_owner",
        company_name: companyName,
        industry,
      },
    },
  });

  if (error) {
    return { error: error.message };
  }

  if (!data.user) {
    return { error: "Signup failed. Please try again." };
  }

  await ensureProfileForUser(data.user);

  if (data.session) {
    const companyResult = await createCompanyForOwner(
      supabase,
      data.user.id,
      companyName,
      email,
    );

    if (companyResult.error) {
      return { error: companyResult.error };
    }

    if (industry) {
      await supabase
        .from("companies")
        .update({ industry })
        .eq("owner_id", data.user.id);
    }

    const { data: companyRow } = await supabase
      .from("companies")
      .select("id, industry")
      .eq("owner_id", data.user.id)
      .maybeSingle();

    if (companyRow) {
      await seedIndustryServicesIfEmpty(supabase, companyRow.id, companyRow.industry);
    }

    redirect(subscribePath);
  }

  redirect(`${companyLoginPath}?registered=1`);
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/");
}
