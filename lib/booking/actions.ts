"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { emailCompanyNewBooking } from "@/lib/email/booking-emails";
import { resolveCompanyNotificationEmail } from "@/lib/email/resolve-company-email";
import { getProfile } from "@/lib/auth/profile";
import { getBookingPageBySlug } from "@/lib/booking/queries";
import { createAdminClient, hasAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

export type BookingActionState = {
  error?: string;
  success?: string;
};

function parseStartsAt(raw: string): Date | null {
  const value = raw.trim();
  if (!value) {
    return null;
  }
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return null;
  }
  return date;
}

export async function requestAppointment(
  slug: string,
  _prev: BookingActionState,
  formData: FormData,
): Promise<BookingActionState> {
  if (!hasAdminClient()) {
    return { error: "Booking is not configured on the server. Contact the business." };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect(`/login/client?next=${encodeURIComponent(`/book/${slug}`)}`);
  }

  const profile = await getProfile(user.id);
  if (!profile || profile.role !== "client") {
    return { error: "Sign in with a customer account to book an appointment." };
  }

  const booking = await getBookingPageBySlug(slug);
  if (!booking) {
    return { error: "This booking page was not found." };
  }

  const serviceId = String(formData.get("serviceId") ?? "").trim();
  const reason = String(formData.get("reason") ?? "").trim();
  const startsAtRaw = String(formData.get("startsAt") ?? "");

  const service = booking.services.find((item) => item.id === serviceId);
  if (!service) {
    return { error: "Please select a valid service." };
  }

  if (!reason) {
    return { error: "Please describe the reason for your visit." };
  }

  const startsAt = parseStartsAt(startsAtRaw);
  if (!startsAt) {
    return { error: "Please choose a valid date and time." };
  }

  if (startsAt.getTime() <= Date.now()) {
    return { error: "Appointment time must be in the future." };
  }

  const endsAt = new Date(startsAt.getTime() + service.duration_minutes * 60_000);
  const admin = createAdminClient();

  const clientName = profile.full_name?.trim() || user.email?.split("@")[0] || "Customer";

  const { data: existingClient } = await admin
    .from("clients")
    .select("id")
    .eq("company_id", booking.company.id)
    .eq("user_id", user.id)
    .maybeSingle();

  let clientId = existingClient?.id;

  if (clientId) {
    await admin
      .from("clients")
      .update({
        name: clientName,
        email: profile.email ?? user.email,
        phone: profile.phone,
      })
      .eq("id", clientId);
  } else {
    const { data: insertedClient, error: clientError } = await admin
      .from("clients")
      .insert({
        company_id: booking.company.id,
        user_id: user.id,
        name: clientName,
        email: profile.email ?? user.email,
        phone: profile.phone,
      })
      .select("id")
      .single();

    if (clientError || !insertedClient) {
      return { error: clientError?.message ?? "Could not link your customer profile." };
    }
    clientId = insertedClient.id;
  }

  const { data: appointment, error: appointmentError } = await admin
    .from("appointments")
    .insert({
      company_id: booking.company.id,
      client_id: clientId,
      service_id: service.id,
      starts_at: startsAt.toISOString(),
      ends_at: endsAt.toISOString(),
      status: "pending",
      reason,
      created_by: "client",
    })
    .select("id")
    .single();

  if (appointmentError || !appointment) {
    return { error: appointmentError?.message ?? "Could not create the appointment." };
  }

  await admin.from("notifications").insert({
    company_id: booking.company.id,
    type: "new_booking",
    title: "New booking request",
    body: `${clientName} requested ${service.name}.`,
    related_appointment_id: appointment.id,
  });

  const { data: companyRow } = await admin
    .from("companies")
    .select("name, email, owner_id")
    .eq("id", booking.company.id)
    .single();

  if (companyRow) {
    const companyEmail = await resolveCompanyNotificationEmail(
      admin,
      booking.company.id,
      companyRow.owner_id,
      companyRow.email,
    );

    if (companyEmail) {
      await emailCompanyNewBooking({
        companyEmail,
        companyName: companyRow.name,
        clientName,
        clientEmail: profile.email ?? user.email ?? null,
        serviceName: service.name,
        startsAt: startsAt.toISOString(),
        reason,
      });
    } else {
      console.error("New booking: no company email for notification", booking.company.id);
    }
  }

  revalidatePath(`/book/${slug}`);
  revalidatePath("/dashboard");
  revalidatePath("/dashboard/appointments");

  redirect(`/book/${slug}?requested=1`);
}
