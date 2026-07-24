export type NotificationType = "new_booking" | "cancellation" | "system";

export type Notification = {
  id: string;
  company_id: string;
  type: NotificationType;
  title: string;
  body: string | null;
  related_appointment_id: string | null;
  is_read: boolean;
  created_at: string;
};
