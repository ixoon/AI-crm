import type { AuthFlow, OAuthProvider, UserRole } from "@/lib/auth/constants";

export function oauthStartPath(
  provider: OAuthProvider,
  role: UserRole,
  flow: AuthFlow,
  next?: string,
) {
  const params = new URLSearchParams({
    provider,
    role,
    flow,
  });
  if (next) {
    params.set("next", next);
  }
  return `/auth/oauth?${params.toString()}`;
}
