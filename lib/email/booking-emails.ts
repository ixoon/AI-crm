import { sendTransactionalEmail } from "@/lib/email/brevo";
import { appPublicUrl } from "@/lib/email/env";
import { formatDateTime } from "@/lib/format/datetime";

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function layout(title: string, bodyHtml: string): string {
  return `<!DOCTYPE html>
<html>
  <body style="font-family:system-ui,sans-serif;line-height:1.5;color:#111;max-width:560px;margin:0 auto;padding:24px">
    <h1 style="font-size:20px;margin:0 0 16px">${escapeHtml(title)}</h1>
    ${bodyHtml}
    <p style="margin-top:24px;font-size:12px;color:#666">AI CRM — appointment notifications</p>
  </body>
</html>`;
}

export async function emailCompanyNewBooking(input: {
  companyEmail: string;
  companyName: string;
  clientName: string;
  clientEmail: string | null;
  serviceName: string;
  startsAt: string;
  reason: string;
}): Promise<void> {
  const when = formatDateTime(input.startsAt);
  const dashboardUrl = `${appPublicUrl()}/dashboard/appointments`;

  const html = layout(
    "New booking request",
    `<p><strong>${escapeHtml(input.clientName)}</strong> requested an appointment at <strong>${escapeHtml(input.companyName)}</strong>.</p>
     <ul>
       <li><strong>Service:</strong> ${escapeHtml(input.serviceName)}</li>
       <li><strong>When:</strong> ${escapeHtml(when)}</li>
       <li><strong>Reason:</strong> ${escapeHtml(input.reason)}</li>
       ${input.clientEmail ? `<li><strong>Customer email:</strong> ${escapeHtml(input.clientEmail)}</li>` : ""}
     </ul>
     <p><a href="${escapeHtml(dashboardUrl)}">Review in dashboard</a></p>`,
  );

  const result = await sendTransactionalEmail({
    to: { email: input.companyEmail, name: input.companyName },
    subject: `New booking request — ${input.clientName}`,
    html,
    text: `New booking from ${input.clientName}. Service: ${input.serviceName}. When: ${when}. Reason: ${input.reason}. Dashboard: ${dashboardUrl}`,
  });

  if (!result.ok) {
    console.error("emailCompanyNewBooking", result.error);
  }
}

export async function emailClientBookingDecision(input: {
  clientEmail: string;
  clientName: string;
  companyName: string;
  serviceName: string;
  startsAt: string;
  confirmed: boolean;
  companyComment: string | null;
  reason: string | null;
}): Promise<void> {
  const when = formatDateTime(input.startsAt);
  const accountUrl = `${appPublicUrl()}/account`;
  const statusLabel = input.confirmed ? "confirmed" : "declined";
  const title = input.confirmed ? "Appointment confirmed" : "Appointment declined";

  const commentBlock = input.companyComment
    ? `<p><strong>Message from ${escapeHtml(input.companyName)}:</strong><br>${escapeHtml(input.companyComment)}</p>`
    : "";

  const reasonBlock = input.reason
    ? `<p><strong>Your note:</strong> ${escapeHtml(input.reason)}</p>`
    : "";

  const html = layout(
    title,
    `<p>Hi ${escapeHtml(input.clientName)},</p>
     <p>Your appointment with <strong>${escapeHtml(input.companyName)}</strong> was <strong>${statusLabel}</strong>.</p>
     <ul>
       <li><strong>Service:</strong> ${escapeHtml(input.serviceName)}</li>
       <li><strong>Requested time:</strong> ${escapeHtml(when)}</li>
     </ul>
     ${reasonBlock}
     ${commentBlock}
     <p><a href="${escapeHtml(accountUrl)}">View your appointments</a></p>`,
  );

  const result = await sendTransactionalEmail({
    to: { email: input.clientEmail, name: input.clientName },
    subject: `${input.confirmed ? "Confirmed" : "Update"}: ${input.companyName} — ${input.serviceName}`,
    html,
    text: `Your appointment with ${input.companyName} was ${statusLabel}. Service: ${input.serviceName}. Time: ${when}. ${input.companyComment ?? ""} Account: ${accountUrl}`,
  });

  if (!result.ok) {
    console.error("emailClientBookingDecision", result.error);
  }
}
