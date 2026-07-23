"use server";

import { redirect } from "next/navigation";

import { clientAccountPath, dashboardPath } from "@/lib/auth/constants";
import { getProfile } from "@/lib/auth/profile";
import { requireCompanyForOwner } from "@/lib/company/queries";
import { createAdminClient, hasAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

import { DELETE_COMPANY_ACCOUNT_PHRASE } from "@/lib/auth/account-constants";

export type AccountSecurityState = {
  error?: string;
  success?: string;
};

function appOrigin(): string {
  return (process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000").replace(/\/$/, "");
}

async function verifyEmailPassword(email: string, password: string): Promise<boolean> {
  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  return !error;
}

function userHasEmailPassword(user: { identities?: { provider: string }[] | null }): boolean {
  return Boolean(user.identities?.some((identity) => identity.provider === "email"));
}

export async function changeCompanyOwnerPassword(
  _prev: AccountSecurityState,
  formData: FormData,
): Promise<AccountSecurityState> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user?.email) {
    return { error: "Not signed in." };
  }

  const profile = await getProfile(user.id);
  if (profile?.role !== "company_owner") {
    return { error: "Only company accounts can use this form." };
  }

  if (!userHasEmailPassword(user)) {
    return {
      error: "You sign in with Google or Microsoft. Use “Email me a reset link” to set a password.",
    };
  }

  const currentPassword = String(formData.get("currentPassword") ?? "");
  const newPassword = String(formData.get("newPassword") ?? "");
  const confirmPassword = String(formData.get("confirmPassword") ?? "");

  if (!currentPassword || !newPassword) {
    return { error: "Fill in all password fields." };
  }
  if (newPassword.length < 8) {
    return { error: "New password must be at least 8 characters." };
  }
  if (newPassword !== confirmPassword) {
    return { error: "New passwords do not match." };
  }

  const valid = await verifyEmailPassword(user.email, currentPassword);
  if (!valid) {
    return { error: "Current password is incorrect." };
  }

  const { error } = await supabase.auth.updateUser({ password: newPassword });
  if (error) {
    return { error: error.message };
  }

  return { success: "Password updated." };
}

export async function sendCompanyOwnerPasswordResetEmail(
  _prev: AccountSecurityState,
): Promise<AccountSecurityState> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user?.email) {
    return { error: "No email on this account." };
  }

  const profile = await getProfile(user.id);
  if (profile?.role !== "company_owner") {
    return { error: "Only company accounts can use this action." };
  }

  const redirectTo = `${appOrigin()}/auth/callback?next=${encodeURIComponent("/update-password")}`;
  const { error } = await supabase.auth.resetPasswordForEmail(user.email, { redirectTo });

  if (error) {
    return { error: error.message };
  }

  return { success: `Reset link sent to ${user.email}. Check your inbox.` };
}

export async function setPasswordFromRecovery(
  _prev: AccountSecurityState,
  formData: FormData,
): Promise<AccountSecurityState> {
  const newPassword = String(formData.get("newPassword") ?? "");
  const confirmPassword = String(formData.get("confirmPassword") ?? "");

  if (!newPassword) {
    return { error: "Enter a new password." };
  }
  if (newPassword.length < 8) {
    return { error: "Password must be at least 8 characters." };
  }
  if (newPassword !== confirmPassword) {
    return { error: "Passwords do not match." };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.updateUser({ password: newPassword });
  if (error) {
    return { error: error.message };
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();
  const profile = user ? await getProfile(user.id) : null;
  const destination =
    profile?.role === "company_owner"
      ? `${dashboardPath}/settings?password=updated`
      : clientAccountPath;

  redirect(destination);
}

export async function deleteCompanyOwnerAccount(
  _prev: AccountSecurityState,
  formData: FormData,
): Promise<AccountSecurityState> {
  if (!hasAdminClient()) {
    return { error: "Account deletion is not configured on the server." };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user?.email) {
    return { error: "Not signed in." };
  }

  await requireCompanyForOwner();

  const confirmPhrase = String(formData.get("confirmPhrase") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  if (confirmPhrase !== DELETE_COMPANY_ACCOUNT_PHRASE) {
    return { error: `Type exactly: ${DELETE_COMPANY_ACCOUNT_PHRASE}` };
  }

  if (!userHasEmailPassword(user)) {
    return {
      error:
        "Set a password first (use the reset link email), then try again. OAuth-only accounts cannot be deleted this way yet.",
    };
  }

  if (!password) {
    return { error: "Enter your password to confirm deletion." };
  }

  const valid = await verifyEmailPassword(user.email, password);
  if (!valid) {
    return { error: "Password is incorrect." };
  }

  const admin = createAdminClient();
  const { error: deleteError } = await admin.auth.admin.deleteUser(user.id);

  if (deleteError) {
    return { error: deleteError.message };
  }

  await supabase.auth.signOut();
  redirect("/?account=deleted");
}
