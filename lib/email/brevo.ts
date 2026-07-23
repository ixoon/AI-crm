import { getBrevoApiKey, getBrevoSender } from "@/lib/email/env";

export type SendEmailParams = {
  to: { email: string; name?: string };
  subject: string;
  html: string;
  text?: string;
};

export type SendEmailResult = { ok: true } | { ok: false; error: string };

export async function sendTransactionalEmail(
  params: SendEmailParams,
): Promise<SendEmailResult> {
  const apiKey = getBrevoApiKey();
  const sender = getBrevoSender();

  if (!apiKey || !sender) {
    return { ok: false, error: "Brevo is not configured (API key or sender email missing)." };
  }

  const response = await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    headers: {
      "api-key": apiKey,
      "Content-Type": "application/json",
      accept: "application/json",
    },
    body: JSON.stringify({
      sender,
      to: [{ email: params.to.email, name: params.to.name ?? params.to.email }],
      subject: params.subject,
      htmlContent: params.html,
      textContent: params.text,
    }),
  });

  if (!response.ok) {
    const body = await response.text();
    console.error("Brevo send failed", response.status, body);
    return { ok: false, error: `Brevo API error (${response.status}).` };
  }

  return { ok: true };
}
