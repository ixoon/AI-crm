import type { User } from "@supabase/supabase-js";

import type { UserRole } from "@/lib/auth/constants";
import { createClient } from "@/lib/supabase/server";

export type Profile = {
  id: string;
  full_name: string | null;
  email: string | null;
  phone: string | null;
  role: UserRole;
  created_at: string;
};

function roleFromUserMetadata(user: User): UserRole {
  const metaRole = user.user_metadata?.role;
  return metaRole === "company_owner" ? "company_owner" : "client";
}

export async function ensureProfileForUser(user: User): Promise<Profile | null> {
  const supabase = await createClient();

  const { data: existing } = await supabase
    .from("profiles")
    .select("id, full_name, email, phone, role, created_at")
    .eq("id", user.id)
    .maybeSingle();

  if (existing) {
    return existing as Profile;
  }

  const { data: inserted, error } = await supabase
    .from("profiles")
    .insert({
      id: user.id,
      email: user.email,
      full_name: String(user.user_metadata?.full_name ?? ""),
      role: roleFromUserMetadata(user),
    })
    .select("id, full_name, email, phone, role, created_at")
    .single();

  if (error) {
    console.error("ensureProfileForUser", error.message);
    return null;
  }

  return inserted as Profile;
}

export async function getProfile(userId: string): Promise<Profile | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("profiles")
    .select("id, full_name, email, phone, role, created_at")
    .eq("id", userId)
    .maybeSingle();

  if (error) {
    console.error("getProfile", error.message);
    return null;
  }

  return data as Profile | null;
}

export async function getCurrentProfile(): Promise<Profile | null> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return null;
  }

  return getProfile(user.id);
}
