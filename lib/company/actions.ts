"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { isValidBookingSlug, normalizeBookingSlug } from "@/lib/auth/slug";
import { countActiveServices, requireCompanyForOwner } from "@/lib/company/queries";
import { seedIndustryServicesIfEmpty } from "@/lib/company/service-presets";
import { createClient } from "@/lib/supabase/server";
import { getSupabaseUrl } from "@/lib/supabase/env";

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

function parseOptionalPrice(raw: FormDataEntryValue | null): number | null {
  const value = String(raw ?? "").trim();
  if (!value) {
    return null;
  }
  const parsed = Number(value);
  if (!Number.isFinite(parsed) || parsed < 0) {
    return null;
  }
  return Math.round(parsed * 100) / 100;
}

const LOGO_BUCKET = "logos";
const LOGO_MAX_BYTES = 2 * 1024 * 1024;
const LOGO_MIME_TYPES = new Set(["image/png", "image/jpeg", "image/webp", "image/gif"]);

function publicLogoUrl(path: string): string {
  return `${getSupabaseUrl()}/storage/v1/object/public/${LOGO_BUCKET}/${path}`;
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
    await seedIndustryServicesIfEmpty(supabase, company.id, company.industry);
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
  const price = parseOptionalPrice(formData.get("price"));

  if (!name) {
    return { error: "Service name is required." };
  }
  if (durationMinutes === null) {
    return { error: "Duration must be a positive number of minutes." };
  }
  if (String(formData.get("price") ?? "").trim() && price === null) {
    return { error: "Price must be a valid non-negative number." };
  }

  const supabase = await createClient();
  const { error } = await supabase.from("services").insert({
    company_id: company.id,
    name,
    duration_minutes: durationMinutes,
    price,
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
  const price = parseOptionalPrice(formData.get("price"));

  if (!serviceId) {
    return { error: "Missing service." };
  }
  if (!name) {
    return { error: "Service name is required." };
  }
  if (durationMinutes === null) {
    return { error: "Duration must be a positive number of minutes." };
  }
  if (String(formData.get("price") ?? "").trim() && price === null) {
    return { error: "Price must be a valid non-negative number." };
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("services")
    .update({ name, duration_minutes: durationMinutes, price })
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

export async function uploadCompanyLogo(
  _prev: CompanyActionState,
  formData: FormData,
): Promise<CompanyActionState> {
  const { company } = await requireCompanyForOwner();
  const file = formData.get("logo");

  if (!(file instanceof File) || file.size === 0) {
    return { error: "Choose an image file to upload." };
  }

  if (!LOGO_MIME_TYPES.has(file.type)) {
    return { error: "Logo must be PNG, JPEG, WebP, or GIF." };
  }

  if (file.size > LOGO_MAX_BYTES) {
    return { error: "Logo must be 2 MB or smaller." };
  }

  const extension = file.type.split("/")[1]?.replace("jpeg", "jpg") ?? "png";
  const objectPath = `${company.id}/logo.${extension}`;
  const supabase = await createClient();

  const { error: uploadError } = await supabase.storage
    .from(LOGO_BUCKET)
    .upload(objectPath, file, {
      upsert: true,
      contentType: file.type,
      cacheControl: "3600",
    });

  if (uploadError) {
    return { error: uploadError.message };
  }

  const logoUrl = publicLogoUrl(objectPath);
  const { error: updateError } = await supabase
    .from("companies")
    .update({ logo_url: logoUrl })
    .eq("id", company.id);

  if (updateError) {
    return { error: updateError.message };
  }

  revalidatePath("/dashboard/settings");
  return { success: "Logo uploaded." };
}

export async function removeCompanyLogo(
  _prev: CompanyActionState,
  _formData: FormData,
): Promise<CompanyActionState> {
  const { company } = await requireCompanyForOwner();
  const supabase = await createClient();

  const { data: objects } = await supabase.storage.from(LOGO_BUCKET).list(company.id);
  if (objects?.length) {
    const paths = objects.map((item) => `${company.id}/${item.name}`);
    await supabase.storage.from(LOGO_BUCKET).remove(paths);
  }

  const { error } = await supabase
    .from("companies")
    .update({ logo_url: null })
    .eq("id", company.id);

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/dashboard/settings");
  return { success: "Logo removed." };
}
