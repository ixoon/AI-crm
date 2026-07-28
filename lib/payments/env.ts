export type PayPalMode = "sandbox" | "live";

export const SUBSCRIPTION_PRICE_EUR = "5.00";
export const SUBSCRIPTION_CURRENCY = "EUR";
export const SUBSCRIPTION_TRIAL_DAYS = 7;

export function paymentsEnabled(): boolean {
  return process.env.PAYMENTS_ENABLED === "true";
}

export function getPayPalMode(): PayPalMode {
  return process.env.PAYPAL_MODE === "live" ? "live" : "sandbox";
}

export function getPayPalApiBase(): string {
  return getPayPalMode() === "live"
    ? "https://api-m.paypal.com"
    : "https://api-m.sandbox.paypal.com";
}

export function getPayPalCredentials(): { clientId: string; clientSecret: string } | null {
  const clientId = process.env.PAYPAL_CLIENT_ID?.trim();
  const clientSecret = process.env.PAYPAL_CLIENT_SECRET?.trim();
  if (!clientId || !clientSecret) {
    return null;
  }
  return { clientId, clientSecret };
}

export function isPayPalConfigured(): boolean {
  return getPayPalCredentials() !== null;
}

export function getPayPalTrialPlanIdFromEnv(): string | undefined {
  return process.env.PAYPAL_PLAN_ID_TRIAL?.trim() || undefined;
}

export function getPayPalImmediatePlanIdFromEnv(): string | undefined {
  return (
    process.env.PAYPAL_PLAN_ID_IMMEDIATE?.trim() ||
    process.env.PAYPAL_PLAN_ID?.trim() ||
    undefined
  );
}

export function getPayPalWebhookId(): string | undefined {
  return process.env.PAYPAL_WEBHOOK_ID?.trim() || undefined;
}

/** Public client id — safe to pass to the browser PayPal SDK. */
export function getPayPalClientId(): string | undefined {
  return (
    process.env.NEXT_PUBLIC_PAYPAL_CLIENT_ID?.trim() ||
    process.env.PAYPAL_CLIENT_ID?.trim() ||
    undefined
  );
}
