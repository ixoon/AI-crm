export function getBrevoApiKey(): string | undefined {
  return process.env.BREVO_API_KEY?.trim() || undefined;
}

export function getBrevoSender(): { email: string; name: string } | null {
  const email = process.env.BREVO_SENDER_EMAIL?.trim();
  if (!email) {
    return null;
  }
  return {
    email,
    name: process.env.BREVO_SENDER_NAME?.trim() || "AI CRM",
  };
}

export function isBrevoConfigured(): boolean {
  return Boolean(getBrevoApiKey() && getBrevoSender());
}

export function appPublicUrl(): string {
  return (process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000").replace(/\/$/, "");
}
