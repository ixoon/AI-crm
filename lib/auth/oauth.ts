import type { AuthFlow, OAuthProvider, UserRole } from "@/lib/auth/constants";
import {
  AUTH_FLOW_COOKIE,
  AUTH_COOKIE_MAX_AGE,
  AUTH_INTENT_COOKIE,
  clientAccountPath,
  clientLoginPath,
  companyLoginPath,
  companyOAuthCompletePath,
  dashboardPath,
  subscribePath,
} from "@/lib/auth/constants";
import { createClient } from "@/lib/supabase/server";
import { cookies } from "next/headers";

function safeNextPath(next: string | null, fallback: string): string {
  if (!next || !next.startsWith("/") || next.startsWith("//")) {
    return fallback;
  }
  return next;
}

export async function setOAuthCookies(role: UserRole, flow: AuthFlow) {
  const cookieStore = await cookies();
  const base = {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    maxAge: AUTH_COOKIE_MAX_AGE,
    path: "/",
  };
  cookieStore.set(AUTH_INTENT_COOKIE, role, base);
  cookieStore.set(AUTH_FLOW_COOKIE, flow, base);
}

export async function startOAuthRedirect(
  provider: OAuthProvider,
  role: UserRole,
  flow: AuthFlow,
  next?: string | null,
) {
  await setOAuthCookies(role, flow);

  const supabase = await createClient();
  const origin =
    process.env.NEXT_PUBLIC_APP_URL?.replace(/\/$/, "") ?? "http://localhost:3000";

  const fallbackNext =
    role === "company_owner"
      ? flow === "register"
        ? companyOAuthCompletePath
        : dashboardPath
      : clientAccountPath;

  const callbackParams = new URLSearchParams({
    next: safeNextPath(next ?? null, fallbackNext),
    intent: role,
    flow,
  });
  const redirectTo = `${origin}/auth/callback?${callbackParams.toString()}`;

  const { data, error } = await supabase.auth.signInWithOAuth({
    provider,
    options: {
      redirectTo,
      skipBrowserRedirect: true,
      queryParams: { access_type: "offline", prompt: "consent" },
    },
  });

  if (error) {
    const loginPath = role === "company_owner" ? companyLoginPath : clientLoginPath;
    return { error: error.message, url: `${loginPath}?error=${encodeURIComponent(error.message)}` };
  }

  if (!data.url) {
    return { error: "oauth_start_failed", url: null };
  }

  return { error: null, url: data.url };
}
