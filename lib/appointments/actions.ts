"use server";

import { revalidatePath } from "next/cache";

import { requireCompanyForOwner } from "@/lib/company/queries";
import { createClient } from "@/lib/supabase/server";

export type AppointmentActionState = {
  error?: string;
  success?: string;
};

type Decision = "confirmed" | "cancelled";

async function updateAppointmentDecision(
  appointmentId: string,
  decision: Decision,
  comment: string,
): Promise<AppointmentActionState> {
  const { company } = await requireCompanyForOwner();
  const supabase = await createClient();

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
