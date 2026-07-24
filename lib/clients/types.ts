export type ClientCustomFields = Record<string, string>;

export type Client = {
  id: string;
  company_id: string;
  user_id: string | null;
  name: string;
  email: string | null;
  phone: string | null;
  address: string | null;
  notes: string | null;
  custom_fields: ClientCustomFields;
  last_call_at: string | null;
  last_visit_at: string | null;
  created_at: string;
  updated_at: string;
};

export type ClientListItem = Pick<
  Client,
  "id" | "name" | "email" | "phone" | "last_call_at" | "last_visit_at" | "created_at"
>;

export type InteractionType = "call" | "visit" | "note" | "appointment" | "email";

export type Interaction = {
  id: string;
  company_id: string;
  client_id: string;
  type: InteractionType;
  content: string | null;
  occurred_at: string;
  created_by: string | null;
  created_at: string;
};

export type TimelineEntry = {
  id: string;
  type: InteractionType;
  content: string | null;
  occurred_at: string;
  source: "interaction" | "appointment";
  appointmentStatus?: string;
};
