import { NextResponse, type NextRequest } from "next/server";

import {
  clientAccountPath,
  clientLoginPath,
  companyLoginPath,
  companyOAuthCompletePath,
  dashboardPath,
  subscribePath,
} from "@/lib/auth/constants";
import {
  getOnboardingStep,
  isOnboardingPath,
  onboardingPathForStep,
} from "@/lib/company/onboarding";
import { createServerClient } from "@supabase/ssr";

import { getSupabaseAnonKey } from "@/lib/supabase/env";

function safeNextPath(next: string | null, fallback: string): string {
  if (!next || !next.startsWith("/") || next.startsWith("//")) {
    return fallback;
  }
  return next;
}

function companyOwnerDestination(
  subscriptionStatus: string | null | undefined,
): string {
  if (subscriptionStatus === "incomplete" || subscriptionStatus === "inactive") {
    return subscribePath;
  }
  return dashboardPath;
}

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({
    request,
  });

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = getSupabaseAnonKey();

  if (!supabaseUrl || !supabaseAnonKey) {
    return supabaseResponse;
  }

  const supabase = createServerClient(supabaseUrl, supabaseAnonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => {
          request.cookies.set(name, value);
        });
        supabaseResponse = NextResponse.next({
          request,
        });
        cookiesToSet.forEach(({ name, value, options }) => {
          supabaseResponse.cookies.set(name, value, options);
        });
      },
    },
  });

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const pathname = request.nextUrl.pathname;

  const isDashboard = pathname === dashboardPath || pathname.startsWith(`${dashboardPath}/`);
  const isCompanyAuth =
    pathname === companyLoginPath || pathname.startsWith("/register/company");
  const isClientAuth =
    pathname === clientLoginPath ||
    pathname === "/register" ||
    (pathname.startsWith("/register/") &&
      !pathname.startsWith("/register/company"));

  const isAccount = pathname === clientAccountPath;
  const isBookPath = pathname.startsWith("/book/");

  if (isBookPath && !user) {
    const url = request.nextUrl.clone();
    url.pathname = clientLoginPath;
    url.searchParams.set("next", `${pathname}${request.nextUrl.search}`);
    return NextResponse.redirect(url);
  }

  if (isAccount && !user) {
    const url = request.nextUrl.clone();
    url.pathname = clientLoginPath;
    url.searchParams.set("next", pathname);
    return NextResponse.redirect(url);
  }

  if (isAccount && user) {
    const { data: profile } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .maybeSingle();

    if (profile?.role === "company_owner") {
      const url = request.nextUrl.clone();
      url.pathname = dashboardPath;
      return NextResponse.redirect(url);
    }
  }

  if (isDashboard) {
    if (!user) {
      const url = request.nextUrl.clone();
      url.pathname = companyLoginPath;
      url.searchParams.set("next", pathname);
      return NextResponse.redirect(url);
    }

    const { data: profile } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .maybeSingle();

    if (profile?.role !== "company_owner") {
      const url = request.nextUrl.clone();
      url.pathname = companyLoginPath;
      url.searchParams.set("error", "company_only");
      return NextResponse.redirect(url);
    }

    if (!isOnboardingPath(pathname)) {
      const { data: company } = await supabase
        .from("companies")
        .select("id, phone, address, subscription_status")
        .eq("owner_id", user.id)
        .maybeSingle();

      if (!company) {
        const url = request.nextUrl.clone();
        url.pathname = companyOAuthCompletePath;
        url.search = "";
        return NextResponse.redirect(url);
      }

      if (company) {
        const { count: serviceCount } = await supabase
          .from("services")
          .select("id", { count: "exact", head: true })
          .eq("company_id", company.id)
          .eq("is_active", true);

        const step = getOnboardingStep(company, serviceCount ?? 0);
        if (step) {
          const url = request.nextUrl.clone();
          url.pathname = onboardingPathForStep(step);
          url.searchParams.set("onboarding", "1");
          return NextResponse.redirect(url);
        }
      }
    }
  }

  if (user && isCompanyAuth) {
    const { data: profile } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .maybeSingle();

    if (profile?.role === "company_owner") {
      const { data: company } = await supabase
        .from("companies")
        .select("id, subscription_status")
        .eq("owner_id", user.id)
        .maybeSingle();

      // No company yet — must finish setup (do not bounce to dashboard).
      if (!company) {
        if (pathname !== companyOAuthCompletePath) {
          const url = request.nextUrl.clone();
          url.pathname = companyOAuthCompletePath;
          url.search = "";
          return NextResponse.redirect(url);
        }
        return supabaseResponse;
      }

      // Already set up — keep them off login/register pages.
      if (pathname !== companyOAuthCompletePath) {
        const url = request.nextUrl.clone();
        url.pathname = companyOwnerDestination(company.subscription_status);
        url.search = "";
        return NextResponse.redirect(url);
      }
    }
  }

  if (user && isClientAuth && !pathname.startsWith("/register/company")) {
    const { data: profile } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .maybeSingle();

    if (profile?.role === "client") {
      const url = request.nextUrl.clone();
      const nextParam = request.nextUrl.searchParams.get("next");
      url.pathname = safeNextPath(nextParam, clientAccountPath);
      url.search = "";
      return NextResponse.redirect(url);
    }
  }

  return supabaseResponse;
}
