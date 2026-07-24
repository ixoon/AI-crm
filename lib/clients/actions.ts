"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { requireCompanyForOwner } from "@/lib/company/queries";
import { createClient } from "@/lib/supabase/server";

import type { ClientCustomFields } from "@/lib/clients/types";

export type ClientActionState = {
  error?: string;
  success?: string;
};

function parseCustomFields(raw: FormDataEntryValue | null): ClientCustomFields {
  const value = String(raw ?? "").trim();
  if (!value) {
    return {};
  }

  try {
    const parsed: unknown = JSON.parse(value);
    if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) {
      return {};
    }

    const result: ClientCustomFields = {};
    for (const [key, fieldValue] of Object.entries(parsed)) {
      const trimmedKey = key.trim();
      if (!trimmedKey) {
        continue;
      }
      if (typeof fieldValue === "string" && fieldValue.trim()) {
        result[trimmedKey] = fieldValue.trim();
      } else if (typeof fieldValue === "number" || typeof fieldValue === "boolean") {
        result[trimmedKey] = String(fieldValue);
      }
    }
    return result;
  } catch {
    return {};
  }
}

function readClientFields(formData: FormData) {
  const name = String(formData.get("name") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim();
  const phone = String(formData.get("phone") ?? "").trim();
  const address = String(formData.get("address") ?? "").trim();
  const notes = String(formData.get("notes") ?? "").trim();
  const custom_fields = parseCustomFields(formData.get("customFields"));

  return { name, email, phone, address, notes, custom_fields };
}

function clientPayload(fields: ReturnType<typeof readClientFields>) {
  return {
    name: fields.name,
    email: fields.email || null,
    phone: fields.phone || null,
    address: fields.address || null,
    notes: fields.notes || null,
    custom_fields: fields.custom_fields,
  };
}

function revalidateClientPaths(clientId?: string) {
  revalidatePath("/dashboard/clients");
  revalidatePath("/dashboard");
  if (clientId) {
    revalidatePath(`/dashboard/clients/${clientId}`);
  }
}

export async function createClientRecord(
  _prev: ClientActionState,
  formData: FormData,
): Promise<ClientActionState> {
  const { company } = await requireCompanyForOwner();
  const fields = readClientFields(formData);

  if (!fields.name) {
    return { error: "Client name is required." };
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("clients")
    .insert({
      company_id: company.id,
      ...clientPayload(fields),
    })
    .select("id")
    .single();

  if (error) {
    return { error: error.message };
  }

  revalidateClientPaths(data.id);
  return { success: "Client added." };
}

export async function updateClientRecord(
  _prev: ClientActionState,
  formData: FormData,
): Promise<ClientActionState> {
  const { company } = await requireCompanyForOwner();

  const clientId = String(formData.get("clientId") ?? "").trim();
  const fields = readClientFields(formData);

  if (!clientId) {
    return { error: "Missing client." };
  }
  if (!fields.name) {
    return { error: "Client name is required." };
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("clients")
    .update(clientPayload(fields))
    .eq("id", clientId)
    .eq("company_id", company.id)
    .select("id")
    .maybeSingle();

  if (error) {
    return { error: error.message };
  }
  if (!data) {
    return { error: "Client not found." };
  }

  revalidateClientPaths(clientId);
  return { success: "Client updated." };
}

export async function deleteClientRecord(
  _prev: ClientActionState,
  formData: FormData,
): Promise<ClientActionState> {
  const { company } = await requireCompanyForOwner();

  const clientId = String(formData.get("clientId") ?? "").trim();
  if (!clientId) {
    return { error: "Missing client." };
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("clients")
    .delete()
    .eq("id", clientId)
    .eq("company_id", company.id)
    .select("id")
    .maybeSingle();

  if (error) {
    return { error: error.message };
  }
  if (!data) {
    return { error: "Client not found." };
  }

  revalidateClientPaths();
  redirect("/dashboard/clients");
}

async function logInteraction(
  clientId: string,
  type: "call" | "visit" | "note",
  content: string | null,
  updateLast?: "call" | "visit",
): Promise<ClientActionState> {
  const { company, userId } = await requireCompanyForOwner();
  const supabase = await createClient();
  const now = new Date().toISOString();

  const { data: client, error: clientError } = await supabase
    .from("clients")
    .select("id")
    .eq("id", clientId)
    .eq("company_id", company.id)
    .maybeSingle();

  if (clientError) {
    return { error: clientError.message };
  }
  if (!client) {
    return { error: "Client not found." };
  }

  if (updateLast) {
    const patch =
      updateLast === "call" ? { last_call_at: now } : { last_visit_at: now };
    const { error: updateError } = await supabase
      .from("clients")
      .update(patch)
      .eq("id", clientId)
      .eq("company_id", company.id);

    if (updateError) {
      return { error: updateError.message };
    }
  }

  const { error: interactionError } = await supabase.from("interactions").insert({
    company_id: company.id,
    client_id: clientId,
    type,
    content,
    occurred_at: now,
    created_by: userId,
  });

  if (interactionError) {
    return { error: interactionError.message };
  }

  revalidateClientPaths(clientId);
  return { success: updateLast === "call" ? "Call logged." : updateLast === "visit" ? "Visit logged." : "Note added." };
}

export async function logClientCall(
  _prev: ClientActionState,
  formData: FormData,
): Promise<ClientActionState> {
  const clientId = String(formData.get("clientId") ?? "").trim();
  if (!clientId) {
    return { error: "Missing client." };
  }

  const note = String(formData.get("content") ?? "").trim();
  return logInteraction(clientId, "call", note || null, "call");
}

export async function logClientVisit(
  _prev: ClientActionState,
  formData: FormData,
): Promise<ClientActionState> {
  const clientId = String(formData.get("clientId") ?? "").trim();
  if (!clientId) {
    return { error: "Missing client." };
  }

  const note = String(formData.get("content") ?? "").trim();
  return logInteraction(clientId, "visit", note || null, "visit");
}

export async function addClientNote(
  _prev: ClientActionState,
  formData: FormData,
): Promise<ClientActionState> {
  const clientId = String(formData.get("clientId") ?? "").trim();
  const content = String(formData.get("content") ?? "").trim();

  if (!clientId) {
    return { error: "Missing client." };
  }
  if (!content) {
    return { error: "Note cannot be empty." };
  }

  return logInteraction(clientId, "note", content);
}
