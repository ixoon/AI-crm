export type UserRole = "company_owner" | "client";
export type AuthFlow = "login" | "register";

export const AUTH_INTENT_COOKIE = "auth_intent";
export const AUTH_FLOW_COOKIE = "auth_flow";
export const AUTH_COOKIE_MAX_AGE = 60 * 10;

export const companyLoginPath = "/login/company";
export const clientLoginPath = "/login/client";
export const clientRegisterPath = "/register";
export const companyRegisterPath = "/register/company";
export const companyOAuthCompletePath = "/register/company/complete";
export const dashboardPath = "/dashboard";
export const subscribePath = "/subscribe";
export const clientAccountPath = "/account";

export type OAuthProvider = "google";

export const OAUTH_PROVIDERS: OAuthProvider[] = ["google"];
