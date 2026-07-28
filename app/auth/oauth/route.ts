import { NextResponse } from "next/server";

import type { AuthFlow, OAuthProvider, UserRole } from "@/lib/auth/constants";
import {
  OAUTH_PROVIDERS,
  clientLoginPath,
  companyLoginPath,
} from "@/lib/auth/constants";
import { startOAuthRedirect } from "@/lib/auth/oauth";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const provider = searchParams.get("provider") as OAuthProvider | null;
  const role = searchParams.get("role") as UserRole | null;
  const flow = searchParams.get("flow") as AuthFlow | null;
  const next = searchParams.get("next");

  if (
    !provider ||
    !role ||
    !flow ||
    !OAUTH_PROVIDERS.includes(provider) ||
    !["company_owner", "client"].includes(role) ||
    !["login", "register"].includes(flow)
  ) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  const result = await startOAuthRedirect(provider, role, flow, next);

  if (result.url) {
    return NextResponse.redirect(new URL(result.url, request.url));
  }

  const fallback =
    role === "company_owner" ? companyLoginPath : clientLoginPath;
  return NextResponse.redirect(
    new URL(`${fallback}?error=oauth_start_failed`, request.url),
  );
}
