import { NextResponse } from "next/server";

import {
  AUTH_FLOW_COOKIE,
  AUTH_INTENT_COOKIE,
  clientAccountPath,
  clientLoginPath,
  companyLoginPath,
  companyOAuthCompletePath,
  companyRegisterPath,
  dashboardPath,
  subscribePath,
  type AuthFlow,
  type UserRole,
} from "@/lib/auth/constants";
import { ensureProfileForUser } from "@/lib/auth/profile";
import { createClient } from "@/lib/supabase/server";
import { cookies } from "next/headers";

function safeNextPath(next: string | null, fallback: string): string {
  if (!next || !next.startsWith("/") || next.startsWith("//")) {
    return fallback;
  }
  return next;
}

function parseIntent(value: string | null): UserRole | undefined {
  if (value === "company_owner" || value === "client") {
    return value;
  }
  return undefined;
}

function parseFlow(value: string | null): AuthFlow | undefined {
  if (value === "login" || value === "register") {
    return value;
  }
  return undefined;
}

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const next = safeNextPath(searchParams.get("next"), dashboardPath);
  const clientNext = safeNextPath(searchParams.get("next"), clientAccountPath);
  const looksLikeRegister =
    parseFlow(searchParams.get("flow")) === "register" ||
    next === companyOAuthCompletePath ||
    next === subscribePath;

  if (!code) {
    return NextResponse.redirect(`${origin}${companyLoginPath}?error=missing_code`);
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.exchangeCodeForSession(code);

  if (error) {
    const cookieStore = await cookies();
    const intent = cookieStore.get(AUTH_INTENT_COOKIE)?.value as UserRole | undefined;
    cookieStore.delete(AUTH_INTENT_COOKIE);
    cookieStore.delete(AUTH_FLOW_COOKIE);

    const loginPath =
      intent === "company_owner" ? companyLoginPath : clientLoginPath;
    return NextResponse.redirect(
      `${origin}${loginPath}?error=${encodeURIComponent(error.message)}`,
    );
  }

  const cookieStore = await cookies();
  const intentFromCookie = cookieStore.get(AUTH_INTENT_COOKIE)?.value as UserRole | undefined;
  const flowFromCookie = cookieStore.get(AUTH_FLOW_COOKIE)?.value as AuthFlow | undefined;
  cookieStore.delete(AUTH_INTENT_COOKIE);
  cookieStore.delete(AUTH_FLOW_COOKIE);

  // Query params survive the OAuth round-trip; cookies may not in production.
  const intent = parseIntent(searchParams.get("intent")) ?? intentFromCookie;
  const flow = parseFlow(searchParams.get("flow")) ?? flowFromCookie;
  const isRegisterFlow = flow === "register" || looksLikeRegister;

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.redirect(`${origin}${clientLoginPath}?error=session_failed`);
  }

  let profile = await ensureProfileForUser(user);

  if (!profile) {
    await supabase.auth.signOut();
    return NextResponse.redirect(
      `${origin}${clientLoginPath}?error=profile_missing`,
    );
  }

  const resolvedIntent =
    intent ??
    (isRegisterFlow
      ? "company_owner"
      : profile.role === "company_owner"
        ? "company_owner"
        : "client");

  if (resolvedIntent === "company_owner") {
    if (profile.role !== "company_owner") {
      if (isRegisterFlow) {
        const { error: updateError } = await supabase
          .from("profiles")
          .update({ role: "company_owner" })
          .eq("id", user.id);

        if (updateError) {
          await supabase.auth.signOut();
          return NextResponse.redirect(
            `${origin}${companyRegisterPath}?error=${encodeURIComponent(updateError.message)}`,
          );
        }
        profile = { ...profile, role: "company_owner" };
      } else {
        await supabase.auth.signOut();
        return NextResponse.redirect(
          `${origin}${companyLoginPath}?error=no_company_account`,
        );
      }
    }

    const { data: company } = await supabase
      .from("companies")
      .select("id, subscription_status")
      .eq("owner_id", user.id)
      .maybeSingle();

    if (!company) {
      return NextResponse.redirect(`${origin}${companyOAuthCompletePath}`);
    }

    // Unpaid / incomplete subscriptions go to checkout, not the dashboard.
    if (
      company.subscription_status === "incomplete" ||
      company.subscription_status === "inactive" ||
      isRegisterFlow
    ) {
      return NextResponse.redirect(`${origin}${subscribePath}`);
    }

    return NextResponse.redirect(
      `${origin}${next.startsWith("/dashboard") || next.startsWith("/subscribe") ? next : dashboardPath}`,
    );
  }

  if (profile.role === "company_owner") {
    return NextResponse.redirect(`${origin}${subscribePath}`);
  }

  return NextResponse.redirect(`${origin}${clientNext}`);
}
