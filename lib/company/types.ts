export type Company = {
  id: string;
  owner_id: string;
  name: string;
  slug: string;
  industry: string | null;
  phone: string | null;
  email: string | null;
  address: string | null;
  logo_url: string | null;
  accent_color: string | null;
  subscription_status: string | null;
  subscription_plan: string | null;
  paypal_subscription_id: string | null;
  created_at: string;
  updated_at: string;
};

export type Service = {
  id: string;
  company_id: string;
  name: string;
  duration_minutes: number;
  price: number | null;
  is_active: boolean;
  created_at: string;
};
