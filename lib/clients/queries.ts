import { notFound } from "next/navigation";

import { requireCompanyForOwner } from "@/lib/company/queries";
import { createClient } from "@/lib/supabase/server";

import { buildClientTimeline } from "@/lib/clients/timeline";
import type { Client, ClientListItem, Interaction, TimelineEntry } from "@/lib/clients/types";

const clientColumns =
  "id, company_id, user_id, name, email, phone, address, notes, custom_fields, last_call_at, last_visit_at, created_at, updated_at";

const listColumns =
  "id, name, email, phone, last_call_at, last_visit_at, created_at";

export async function listClientsForCompany(companyId: string): Promise<ClientListItem[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("clients")
    .select(listColumns)
    .eq("company_id", companyId)
    .order("name", { ascending: true });

  if (error) {
    console.error("listClientsForCompany", error.message);
    return [];
  }

  return (data ?? []) as ClientListItem[];
}

export async function getClientForCompany(
  companyId: string,
  clientId: string,
): Promise<Client | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("clients")
    .select(clientColumns)
    .eq("company_id", companyId)
    .eq("id", clientId)
    .maybeSingle();

  if (error) {
    console.error("getClientForCompany", error.message);
    return null;
  }

  return data as Client | null;
}

export async function listInteractionsForClient(
  companyId: string,
  clientId: string,
): Promise<Interaction[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("interactions")
    .select("id, company_id, client_id, type, content, occurred_at, created_by, created_at")
    .eq("company_id", companyId)
    .eq("client_id", clientId)
    .order("occurred_at", { ascending: false });

  if (error) {
    console.error("listInteractionsForClient", error.message);
    return [];
  }

  return (data ?? []) as Interaction[];
}

export async function getClientTimeline(
  companyId: string,
  clientId: string,
): Promise<TimelineEntry[]> {
  const supabase = await createClient();

  const [interactions, appointmentsRes] = await Promise.all([
    listInteractionsForClient(companyId, clientId),
    supabase
      .from("appointments")
      .select("id, starts_at, status, reason, company_comment, service:services ( name )")
      .eq("company_id", companyId)
      .eq("client_id", clientId)
      .order("starts_at", { ascending: false }),
  ]);

  if (appointmentsRes.error) {
    console.error("getClientTimeline appointments", appointmentsRes.error.message);
  }

  type AppointmentRow = {
    id: string;
    starts_at: string;
    status: string;
    reason: string | null;
    company_comment: string | null;
    service: { name: string } | { name: string }[] | null;
  };

  const appointments = (appointmentsRes.data ?? []) as unknown as AppointmentRow[];

  return buildClientTimeline(interactions, appointments);
}

export async function requireClientDetail(clientId: string): Promise<{
  companyId: string;
  client: Client;
  timeline: TimelineEntry[];
}> {
  const { company } = await requireCompanyForOwner();
  const client = await getClientForCompany(company.id, clientId);

  if (!client) {
    notFound();
  }

  const timeline = await getClientTimeline(company.id, clientId);

  return { companyId: company.id, client, timeline };
}
