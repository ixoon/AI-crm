import { appPublicUrl } from "@/lib/email/env";
import { getSupabaseUrl } from "@/lib/supabase/env";

export type OAuthSetupInfo = {
  supabaseProjectRef: string;
  supabaseCallbackUrl: string;
  appCallbackUrl: string;
  siteUrl: string;
  supabaseAuthProvidersUrl: string;
};

export function getOAuthSetupInfo(): OAuthSetupInfo {
  const supabaseUrl = getSupabaseUrl().replace(/\/$/, "");
  const siteUrl = appPublicUrl();
  const supabaseProjectRef = new URL(supabaseUrl).hostname.split(".")[0] ?? "";

  return {
    supabaseProjectRef,
    supabaseCallbackUrl: `${supabaseUrl}/auth/v1/callback`,
    appCallbackUrl: `${siteUrl}/auth/callback`,
    siteUrl,
    supabaseAuthProvidersUrl: `https://supabase.com/dashboard/project/${supabaseProjectRef}/auth/providers`,
  };
}

export function isOAuthSetupError(message: string | undefined): boolean {
  if (!message) {
    return false;
  }
  const lower = message.toLowerCase();
  return (
    lower.includes("oauth") ||
    lower.includes("provider") ||
    lower.includes("unsupported") ||
    lower.includes("not enabled") ||
    lower.includes("invalid client") ||
    lower.includes("redirect_uri") ||
    message === "oauth_start_failed"
  );
}
