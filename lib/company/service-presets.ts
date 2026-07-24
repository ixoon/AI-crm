import type { SupabaseClient } from "@supabase/supabase-js";

export type ServicePreset = {
  name: string;
  duration_minutes: number;
  price?: number;
};

const DEFAULT_PRESETS: ServicePreset[] = [
  { name: "Consultation", duration_minutes: 30 },
  { name: "Standard appointment", duration_minutes: 45 },
];

const INDUSTRY_PRESETS: Record<string, ServicePreset[]> = {
  dentist: [
    { name: "Consultation", duration_minutes: 30, price: 50 },
    { name: "Check-up", duration_minutes: 45, price: 80 },
    { name: "Cleaning", duration_minutes: 60, price: 95 },
    { name: "Whitening", duration_minutes: 90, price: 250 },
  ],
  mechanic: [
    { name: "Diagnostic check", duration_minutes: 45, price: 60 },
    { name: "Oil change", duration_minutes: 30, price: 45 },
    { name: "Brake inspection", duration_minutes: 60, price: 75 },
    { name: "Full service", duration_minutes: 120, price: 180 },
  ],
  salon: [
    { name: "Consultation", duration_minutes: 15 },
    { name: "Haircut", duration_minutes: 45, price: 35 },
    { name: "Colour treatment", duration_minutes: 120, price: 95 },
    { name: "Styling", duration_minutes: 30, price: 25 },
  ],
  other: DEFAULT_PRESETS,
};

export function getServicePresetsForIndustry(industry: string | null | undefined): ServicePreset[] {
  if (!industry) {
    return DEFAULT_PRESETS;
  }
  return INDUSTRY_PRESETS[industry] ?? DEFAULT_PRESETS;
}

export async function seedIndustryServicesIfEmpty(
  supabase: SupabaseClient,
  companyId: string,
  industry: string | null | undefined,
): Promise<{ seeded: number; error?: string }> {
  const { count, error: countError } = await supabase
    .from("services")
    .select("id", { count: "exact", head: true })
    .eq("company_id", companyId)
    .eq("is_active", true);

  if (countError) {
    return { seeded: 0, error: countError.message };
  }

  if ((count ?? 0) > 0) {
    return { seeded: 0 };
  }

  const presets = getServicePresetsForIndustry(industry);
  const rows = presets.map((preset) => ({
    company_id: companyId,
    name: preset.name,
    duration_minutes: preset.duration_minutes,
    price: preset.price ?? null,
  }));

  const { error } = await supabase.from("services").insert(rows);

  if (error) {
    return { seeded: 0, error: error.message };
  }

  return { seeded: rows.length };
}
