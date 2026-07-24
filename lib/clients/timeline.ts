import type { Interaction, TimelineEntry } from "@/lib/clients/types";

type AppointmentTimelineSource = {
  id: string;
  starts_at: string;
  status: string;
  reason: string | null;
  company_comment: string | null;
  service: { name: string } | { name: string }[] | null;
};

function serviceName(service: AppointmentTimelineSource["service"]): string {
  if (!service) {
    return "Appointment";
  }
  if (Array.isArray(service)) {
    return service[0]?.name ?? "Appointment";
  }
  return service.name;
}

function appointmentContent(item: AppointmentTimelineSource): string | null {
  const parts: string[] = [serviceName(item.service)];
  if (item.reason) {
    parts.push(`Reason: ${item.reason}`);
  }
  if (item.company_comment) {
    parts.push(`Note: ${item.company_comment}`);
  }
  parts.push(`Status: ${item.status}`);
  return parts.join(" · ");
}

export function buildClientTimeline(
  interactions: Interaction[],
  appointments: AppointmentTimelineSource[],
): TimelineEntry[] {
  const fromInteractions: TimelineEntry[] = interactions.map((item) => ({
    id: item.id,
    type: item.type,
    content: item.content,
    occurred_at: item.occurred_at,
    source: "interaction",
  }));

  const fromAppointments: TimelineEntry[] = appointments.map((item) => ({
    id: `appointment-${item.id}`,
    type: "appointment",
    content: appointmentContent(item),
    occurred_at: item.starts_at,
    source: "appointment",
    appointmentStatus: item.status,
  }));

  return [...fromInteractions, ...fromAppointments].sort(
    (a, b) => new Date(b.occurred_at).getTime() - new Date(a.occurred_at).getTime(),
  );
}

export const timelineTypeLabels: Record<TimelineEntry["type"], string> = {
  call: "Phone call",
  visit: "Visit",
  note: "Note",
  appointment: "Appointment",
  email: "Email",
};
