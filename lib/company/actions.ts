"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { isValidBookingSlug, normalizeBookingSlug } from "@/lib/auth/slug";
import { countActiveServices, requireCompanyForOwner } from "@/lib/company/queries";
import { createClient } from "@/lib/supabase/server";

export type CompanyActionState = {
  error?: string;
  success?: string;
};

function parseDuration(raw: FormDataEntryValue | null): number | null {
  const value = Number(String(raw ?? "").trim());
  if (!Number.isFinite(value) || value <= 0) {
    return null;
  }
  return Math.round(value);
}

export async function updateCompanySettings(
  _prev: CompanyActionState,
  formData: FormData,
): Promise<CompanyActionState> {
  const { company } = await requireCompanyForOwner();

  const phone = String(formData.get("phone") ?? "").trim();
  const address = String(formData.get("address") ?? "").trim();
  const slug = normalizeBookingSlug(String(formData.get("slug") ?? ""));

  if (!phone) {
    return { error: "Phone number is required." };
  }
  if (!address) {
    return { error: "Business address is required." };
  }
  if (!isValidBookingSlug(slug)) {
    return {
      error:
        "Booking link must be 3–48 characters and use only lowercase letters, numbers, and hyphens.",
    };
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("companies")
    .update({ phone, address, slug })
    .eq("id", company.id);

  if (error) {
    if (error.code === "23505") {
      return { error: "That booking link is already taken. Try another slug." };
    }
    return { error: error.message };
  }

  revalidatePath("/dashboard/settings");
  revalidatePath("/dashboard");

  const activeServices = await countActiveServices(company.id);
  if (activeServices === 0) {
    redirect("/dashboard/services?onboarding=1");
  }

  return { success: "Company profile saved." };
}

export async function createService(
  _prev: CompanyActionState,
  formData: FormData,
): Promise<CompanyActionState> {
  const { company } = await requireCompanyForOwner();

  const name = String(formData.get("name") ?? "").trim();
  const durationMinutes = parseDuration(formData.get("durationMinutes"));

  if (!name) {
    return { error: "Service name is required." };
  }
  if (durationMinutes === null) {
    return { error: "Duration must be a positive number of minutes." };
  }

  const supabase = await createClient();
  const { error } = await supabase.from("services").insert({
    company_id: company.id,
    name,
    duration_minutes: durationMinutes,
  });

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/dashboard/services");
  revalidatePath("/dashboard");
  return { success: "Service added." };
}

export async function updateService(
  _prev: CompanyActionState,
  formData: FormData,
): Promise<CompanyActionState> {
  const { company } = await requireCompanyForOwner();

  const serviceId = String(formData.get("serviceId") ?? "").trim();
  const name = String(formData.get("name") ?? "").trim();
  const durationMinutes = parseDuration(formData.get("durationMinutes"));

  if (!serviceId) {
    return { error: "Missing service." };
  }
  if (!name) {
    return { error: "Service name is required." };
  }
  if (durationMinutes === null) {
    return { error: "Duration must be a positive number of minutes." };
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("services")
    .update({ name, duration_minutes: durationMinutes })
    .eq("id", serviceId)
    .eq("company_id", company.id)
    .select("id")
    .maybeSingle();

  if (error) {
    return { error: error.message };
  }
  if (!data) {
    return { error: "Service not found." };
  }

  revalidatePath("/dashboard/services");
  return { success: "Service updated." };
}

export async function deleteService(
  _prev: CompanyActionState,
  formData: FormData,
): Promise<CompanyActionState> {
  const { company } = await requireCompanyForOwner();

  const serviceId = String(formData.get("serviceId") ?? "").trim();
  if (!serviceId) {
    return { error: "Missing service." };
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("services")
    .delete()
    .eq("id", serviceId)
    .eq("company_id", company.id)
    .select("id")
    .maybeSingle();

  if (error) {
    return { error: error.message };
  }
  if (!data) {
    return { error: "Service not found." };
  }

  revalidatePath("/dashboard/services");
  revalidatePath("/dashboard");
  return { success: "Service removed." };
}
