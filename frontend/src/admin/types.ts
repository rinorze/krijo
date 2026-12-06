// Shapes returned by the admin API (backend/app/views.py).

export type Sub = { id: number; name: string; monthly_eur: number; start_date: string; end_date: string | null };
export type PortalUser = { id: number; email: string; name: string; last_login_at: string | null; last_seen_at: string | null };
export type ClientStatus = "onboarding" | "active" | "paused" | "past";

export type Client = {
  id: number;
  name: string;
  slug: string;
  city: string;
  country: string;
  contact_name: string;
  email: string;
  phone: string;
  services: string;
  status: ClientStatus;
  since: string | null;
  notes: string;
  vat_registered: boolean;
  language: "sq" | "en" | "de" | "mk";
  color: string;
  mrr: number;
  subscriptions: Sub[];
  users: PortalUser[];
  portal: { enabled: boolean; show_invoices: boolean; allow_uploads: boolean; approvals: boolean; email_updates: boolean };
  projects?: Project[];
  invoices?: Invoice[];
};

export type ProjectStatus = "active" | "client_review" | "paused" | "done";
export type Project = {
  id: number;
  client_id: number;
  client_name: string;
  name: string;
  template_name: string;
  status: ProjectStatus;
  stage: string;
  start_date: string | null;
  due_date: string | null;
  value_eur: number;
  currency: string;
  description: string;
  progress: { total: number; done: number; pct: number; current_phase: number };
  next_action: string; // internal, never shown in the client portal
  next_action_on: string | null;
};
export type Approval = {
  id: number;
  project_id: number;
  title: string;
  description: string;
  link: string;
  status: "pending" | "approved" | "changes";
  comment: string;
  created_at: string;
  decided_at: string | null;
  decided_by: string;
};
export type ProjectDetail = Project & {
  phases: { id: number; name_en: string; name_sq: string; tasks: { id: number; title: string; done: boolean }[] }[];
  approvals: Approval[];
};

export type InvoiceStatus = "draft" | "sent" | "overdue" | "paid" | "void";
export type InvoiceItem = { id?: number; description: string; qty: number; unit_price: number };
export type Invoice = {
  id: number;
  number: string;
  client_id: number;
  client_name: string;
  project_id: number | null;
  title: string;
  currency: string;
  issue_date: string;
  due_date: string;
  status: InvoiceStatus;
  vat_rate: number;
  discount_pct: number;
  notes: string;
  sent_at: string | null;
  paid_at: string | null;
  reminded_at: string | null;
  subtotal: number;
  discount: number;
  vat: number;
  total: number;
  total_eur: number;
  items: InvoiceItem[];
};

export type Template = {
  id: number;
  name: string;
  category: string;
  price_eur: number;
  monthly_eur: number;
  days: number;
  phases: { en: string; sq: string; tasks: string[] }[];
  task_count: number;
  used_count: number;
  active: boolean;
};

export const CLIENT_STATUS: Record<ClientStatus, [string, "green" | "blue" | "" | "amber"]> = {
  active: ["Active", "green"],
  onboarding: ["Onboarding", "blue"],
  paused: ["Paused", "amber"],
  past: ["Past", ""],
};
export const COUNTRY_NAME: Record<string, string> = { KS: "Kosovo", AL: "Albania", MK: "N. Macedonia", OT: "Other" };

export type PriceType = "fixed" | "from" | "brief";
export const PRICE_TYPES: [PriceType, string][] = [
  ["fixed", "Fixed"],
  ["from", "From"],
  ["brief", "After a brief"],
];
export type TextList = "questions" | "access" | "checks" | "included" | "not_included" | "client_tasks" | "steps" | "handover";
export type StartingPointContent = { first: Record<"sq" | "en" | "de", string[]>; drafts: { title: string; text: string }[] } & Record<TextList, string[]>;
export type StartingPoint = {
  key: string;
  name_en: string;
  name_sq: string;
  group: string;
  status: "available" | "brief" | "ask" | "off";
  price_type: PriceType;
  content: StartingPointContent;
  delivery: { checklist: string; sample_url: string; limits: string; confirmed: Record<"checklist" | "sample" | "limits" | "price", boolean> };
  version: number;
};
