import { DashboardHeader } from "@/components/dashboard/dashboard-header";
import { AppointmentsManager } from "@/components/dashboard/appointments-manager";
import { requireCompanyAppointments } from "@/lib/appointments/queries";

export default async function AppointmentsPage() {
  const { appointments } = await requireCompanyAppointments();

  const pending = appointments.filter((item) => item.status === "pending");
  const rest = appointments.filter((item) => item.status !== "pending");

  return (
    <>
      <DashboardHeader
        title="Appointments"
        description="Review, confirm, and comment on booking requests."
      />
      <div className="flex flex-1 flex-col gap-6 p-4 md:p-6">
        <AppointmentsManager appointments={pending} mode="pending" />
        <AppointmentsManager appointments={rest} mode="all" />
      </div>
    </>
  );
}
