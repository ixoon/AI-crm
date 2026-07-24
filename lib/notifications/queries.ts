import { createClient } from "@/lib/supabase/server";

import type { Notification } from "@/lib/notifications/types";

const notificationColumns =
  "id, company_id, type, title, body, related_appointment_id, is_read, created_at";

export async function listNotificationsForCompany(
  companyId: string,
  options?: { limit?: number; unreadOnly?: boolean },
): Promise<Notification[]> {
  const supabase = await createClient();
  let query = supabase
    .from("notifications")
    .select(notificationColumns)
    .eq("company_id", companyId)
    .order("created_at", { ascending: false });

  if (options?.unreadOnly) {
    query = query.eq("is_read", false);
  }

  if (options?.limit) {
    query = query.limit(options.limit);
  }

  const { data, error } = await query;

  if (error) {
    console.error("listNotificationsForCompany", error.message);
    return [];
  }

  return (data ?? []) as Notification[];
}

export async function countUnreadNotifications(companyId: string): Promise<number> {
  const supabase = await createClient();
  const { count, error } = await supabase
    .from("notifications")
    .select("id", { count: "exact", head: true })
    .eq("company_id", companyId)
    .eq("is_read", false);

  if (error) {
    console.error("countUnreadNotifications", error.message);
    return 0;
  }

  return count ?? 0;
}
