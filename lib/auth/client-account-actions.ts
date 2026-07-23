"use server";

import { revalidatePath } from "next/cache";

import { clientAccountPath } from "@/lib/auth/constants";
import { getProfile } from "@/lib/auth/profile";
import { createClient } from "@/lib/supabase/server";

export type ClientAccountState = {
  error?: string;
  success?: string;
};

export async function updateClientProfile(
  _prev: ClientAccountState,
  formData: FormData,
): Promise<ClientAccountState> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "Not signed in." };
  }

  const profile = await getProfile(user.id);
  if (profile?.role !== "client") {
    return { error: "Only customer accounts can update this profile." };
  }

  const fullName = String(formData.get("fullName") ?? "").trim();
  const phone = String(formData.get("phone") ?? "").trim();

  if (!fullName) {
    return { error: "Name is required." };
  }

  const { error } = await supabase
    .from("profiles")
    .update({ full_name: fullName, phone: phone || null })
    .eq("id", user.id);

  if (error) {
    return { error: error.message };
  }

  await supabase.auth.updateUser({
    data: { full_name: fullName },
  });

  revalidatePath(clientAccountPath);
  return { success: "Profile saved." };
}

export async function sendClientPasswordResetEmail(
  _prev: ClientAccountState,
): Promise<ClientAccountState> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user?.email) {
    return { error: "No email on this account." };
  }

  const profile = await getProfile(user.id);
  if (profile?.role !== "client") {
    return { error: "Only customer accounts can use this action." };
  }

  const origin = (process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000").replace(/\/$/, "");
  const redirectTo = `${origin}/auth/callback?next=${encodeURIComponent("/update-password")}`;
  const { error } = await supabase.auth.resetPasswordForEmail(user.email, { redirectTo });

  if (error) {
    return { error: error.message };
  }

  return { success: `Reset link sent to ${user.email}.` };
}
