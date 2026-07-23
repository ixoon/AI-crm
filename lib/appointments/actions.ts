"use server";

import { revalidatePath } from "next/cache";

import { emailClientBookingDecision } from "@/lib/email/booking-emails";
import { requireCompanyForOwner } from "@/lib/company/queries";
import { createClient } from "@/lib/supabase/server";

export type AppointmentActionState = {
  error?: string;
  success?: string;
};

type Decision = "confirmed" | "cancelled";

type AppointmentEmailContext = {
  starts_at: string;
  reason: string | null;
  client: { name: string; email: string | null } | null;
  service: { name: string } | null;
  company: { name: string } | null;
};

function normalizeJoin<T>(value: T | T[] | null): T | null {
  if (value == null) {
    return null;
  }
  return Array.isArray(value) ? value[0] ?? null : value;
}

async function updateAppointmentDecision(
  appointmentId: string,
  decision: Decision,
  comment: string,
): Promise<AppointmentActionState> {
  const { company } = await requireCompanyForOwner();
  const supabase = await createClient();

  const { data: before, error: fetchError } = await supabase
    .from("appointments")
    .select(
      `
      id,
      starts_at,
      reason,
      status,
      client:clients ( name, email ),
      service:services ( name ),
      company:companies ( name )
    `,
    )
    .eq("id", appointmentId)
    .eq("company_id", company.id)
    .maybeSingle();

  if (fetchError) {
    return { error: fetchError.message };
  }
  if (!before || before.status !== "pending") {
    return { error: "Appointment not found or already handled." };
  }

  const ctx = before as unknown as AppointmentEmailContext;

  const { data, error } = await supabase
    .from("appointments")
    .update({
      status: decision,
      company_comment: comment || null,
    })
    .eq("id", appointmentId)
    .eq("company_id", company.id)
    .eq("status", "pending")
    .select("id")
    .maybeSingle();

  if (error) {
    return { error: error.message };
  }
  if (!data) {
    return { error: "Appointment not found or already handled." };
  }

  const client = normalizeJoin(ctx.client);
  const service = normalizeJoin(ctx.service);
  const companyInfo = normalizeJoin(ctx.company);

  if (client?.email) {
    await emailClientBookingDecision({
      clientEmail: client.email,
      clientName: client.name,
      companyName: companyInfo?.name ?? company.name,
      serviceName: service?.name ?? "Service",
      startsAt: ctx.starts_at,
      confirmed: decision === "confirmed",
      companyComment: comment || null,
      reason: ctx.reason,
    });
  } else {
    console.error("Booking decision: client has no email", appointmentId);
  }

  revalidatePath("/dashboard");
  revalidatePath("/dashboard/appointments");
  return {
    success: decision === "confirmed" ? "Appointment confirmed." : "Appointment declined.",
  };
}

export async function confirmAppointment(
  _prev: AppointmentActionState,
  formData: FormData,
): Promise<AppointmentActionState> {
  const appointmentId = String(formData.get("appointmentId") ?? "").trim();
  const comment = String(formData.get("companyComment") ?? "").trim();
  if (!appointmentId) {
    return { error: "Missing appointment." };
  }
  return updateAppointmentDecision(appointmentId, "confirmed", comment);
}

export async function declineAppointment(
  _prev: AppointmentActionState,
  formData: FormData,
): Promise<AppointmentActionState> {
  const appointmentId = String(formData.get("appointmentId") ?? "").trim();
  const comment = String(formData.get("companyComment") ?? "").trim();
  if (!appointmentId) {
    return { error: "Missing appointment." };
  }
  return updateAppointmentDecision(appointmentId, "cancelled", comment);
}
