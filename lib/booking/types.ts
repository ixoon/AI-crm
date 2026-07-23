import type { Service } from "@/lib/company/types";

export type BookingCompany = {
  id: string;
  name: string;
  slug: string;
  phone: string | null;
  address: string | null;
};

export type BookingPageData = {
  company: BookingCompany;
  services: Service[];
};

export type AppointmentStatus = "pending" | "confirmed" | "cancelled" | "completed";

export type AppointmentListItem = {
  id: string;
  starts_at: string;
  ends_at: string | null;
  status: AppointmentStatus;
  reason: string | null;
  company_comment: string | null;
  client: { id: string; name: string; email: string | null; phone: string | null };
  service: { id: string; name: string; duration_minutes: number } | null;
};
