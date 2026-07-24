"use server";

import { revalidatePath } from "next/cache";

import { requireCompanyForOwner } from "@/lib/company/queries";
import { createClient } from "@/lib/supabase/server";

export type NotificationActionState = {
  error?: string;
  success?: string;
};

function revalidateNotificationPaths() {
  revalidatePath("/dashboard");
  revalidatePath("/dashboard/appointments");
}

export async function markNotificationRead(
  _prev: NotificationActionState,
  formData: FormData,
): Promise<NotificationActionState> {
  const { company } = await requireCompanyForOwner();
  const notificationId = String(formData.get("notificationId") ?? "").trim();

  if (!notificationId) {
    return { error: "Missing notification." };
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("notifications")
    .update({ is_read: true })
    .eq("id", notificationId)
    .eq("company_id", company.id)
    .select("id")
    .maybeSingle();

  if (error) {
    return { error: error.message };
  }
  if (!data) {
    return { error: "Notification not found." };
  }

  revalidateNotificationPaths();
  return { success: "Marked as read." };
}

export async function markAllNotificationsRead(
  _prev: NotificationActionState,
  _formData: FormData,
): Promise<NotificationActionState> {
  const { company } = await requireCompanyForOwner();
  const supabase = await createClient();

  const { error } = await supabase
    .from("notifications")
    .update({ is_read: true })
    .eq("company_id", company.id)
    .eq("is_read", false);

  if (error) {
    return { error: error.message };
  }

  revalidateNotificationPaths();
  return { success: "All notifications marked as read." };
}
