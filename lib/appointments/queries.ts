import { requireCompanyForOwner } from "@/lib/company/queries";
import { createClient } from "@/lib/supabase/server";

import type { AppointmentListItem, AppointmentStatus } from "@/lib/booking/types";

const appointmentColumns = `
  id,
  starts_at,
  ends_at,
  status,
  reason,
  company_comment,
  client:clients!inner ( id, name, email, phone ),
  service:services ( id, name, duration_minutes )
`;

export async function listAppointmentsForCompany(
  companyId: string,
  options?: { status?: AppointmentStatus | AppointmentStatus[] },
): Promise<AppointmentListItem[]> {
  const supabase = await createClient();
  let query = supabase
    .from("appointments")
    .select(appointmentColumns)
    .eq("company_id", companyId)
    .order("starts_at", { ascending: true });

  if (options?.status) {
    const statuses = Array.isArray(options.status) ? options.status : [options.status];
    query = query.in("status", statuses);
  }

  const { data, error } = await query;

  if (error) {
    console.error("listAppointmentsForCompany", error.message);
    return [];
  }

  return (data ?? []) as unknown as AppointmentListItem[];
}

export async function getDashboardStats(companyId: string) {
  const supabase = await createClient();

  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);
  const endOfToday = new Date(startOfToday);
  endOfToday.setDate(endOfToday.getDate() + 1);

  const [clientsRes, pendingRes, todayRes] = await Promise.all([
    supabase
      .from("clients")
      .select("id", { count: "exact", head: true })
      .eq("company_id", companyId),
    supabase
      .from("appointments")
      .select("id", { count: "exact", head: true })
      .eq("company_id", companyId)
      .eq("status", "pending"),
    supabase
      .from("appointments")
      .select("id", { count: "exact", head: true })
      .eq("company_id", companyId)
      .eq("status", "confirmed")
      .gte("starts_at", startOfToday.toISOString())
      .lt("starts_at", endOfToday.toISOString()),
  ]);

  return {
    totalClients: clientsRes.count ?? 0,
    pendingApproval: pendingRes.count ?? 0,
    appointmentsToday: todayRes.count ?? 0,
  };
}

export async function requireCompanyAppointments(
  status?: AppointmentStatus | AppointmentStatus[],
): Promise<{ companyId: string; appointments: AppointmentListItem[] }> {
  const { company } = await requireCompanyForOwner();
  const appointments = await listAppointmentsForCompany(company.id, { status });
  return { companyId: company.id, appointments };
}
