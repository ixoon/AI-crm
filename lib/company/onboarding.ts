import type { Company } from "@/lib/company/types";

export type OnboardingStep = "settings" | "services";

export function companyProfileComplete(company: Pick<Company, "phone" | "address">): boolean {
  return Boolean(company.phone?.trim() && company.address?.trim());
}

export function getOnboardingStep(
  company: Pick<Company, "phone" | "address">,
  activeServiceCount: number,
): OnboardingStep | null {
  if (!companyProfileComplete(company)) {
    return "settings";
  }
  if (activeServiceCount === 0) {
    return "services";
  }
  return null;
}

export function onboardingPathForStep(step: OnboardingStep): string {
  return step === "settings" ? "/dashboard/settings" : "/dashboard/services";
}

export function isOnboardingPath(pathname: string): boolean {
  return (
    pathname === "/dashboard/settings" ||
    pathname === "/dashboard/services"
  );
}
