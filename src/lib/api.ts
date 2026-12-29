// Typed client contract for the Farol AI backend dashboard API.
// Shapes mirror docs/dashboard-api.md in the farolAI repository.
// Money is always integer cents; LLM cost is a decimal string in cents.

export interface Overview {
  competence: string;
  clients_total: number;
  policies_by_status: Record<string, number>;
  claims_by_stage: Record<string, number>;
  claims_active: number;
  claims_escalated: number;
  conversations_by_status: Record<string, number>;
  commission_rows: number;
  premium_cents: number;
  commission_cents: number;
  divergences: number;
  invoices_by_status: Record<string, number>;
  pending_approvals: number;
  llm_calls_30d: number;
  llm_cost_cents_30d: string;
}

export type ApprovalKind = "invoice_issue" | "claim_escalation" | "daily_report";
export type ApprovalStatus = "pending" | "approved" | "rejected" | "expired";

export interface Approval {
  id: string;
  tenant_id: string;
  kind: ApprovalKind;
  payload: Record<string, unknown>;
  status: ApprovalStatus;
  requested_by: string | null;
  decided_by: string | null;
  decided_at: string | null;
  decision_note: string | null;
  expires_at: string | null;
  execution_status: string;
  executed_at: string | null;
  execution_result: Record<string, unknown> | null;
  execution_error: string | null;
  notified_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface ApprovalAuditEntry {
  action: string;
  actor_id: string | null;
  detail: Record<string, unknown> | null;
  created_at: string;
}

export interface ApprovalDetail extends Approval {
  audit: ApprovalAuditEntry[];
}

export interface ListEnvelope<T> {
  items: T[];
  total: number;
  limit: number;
  offset: number;
}

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

/** Backend base URL from environment config (server-side only). */
export function apiBaseUrl(): string {
  return (process.env.FAROL_API_BASE_URL ?? "http://localhost:8000").replace(/\/$/, "");
}

export interface InsurerCommissions {
  insurer: string;
  rows: number;
  premium_cents: number;
  commission_cents: number;
  divergences: number;
}

export interface CommissionDivergence {
  commission_id: string;
  insurer: string;
  competence: string;
  policy_id: string | null;
  policy_number: string | null;
  client_name: string | null;
  premium_cents: number;
  commission_cents: number;
  reasons: string[];
}

export interface Commissions {
  competence: string;
  insurers: InsurerCommissions[];
  total_premium_cents: number;
  total_commission_cents: number;
  divergences: ListEnvelope<CommissionDivergence>;
}

export interface Claim {
  id: string;
  tenant_id: string;
  conversation_id: string | null;
  client_id: string | null;
  policy_id: string | null;
  claim_type: string | null;
  severity: string | null;
  stage: string;
  description: string | null;
  location: string | null;
  collected_info: Record<string, unknown>;
  protocol: string | null;
  summary: string | null;
  created_at: string;
  updated_at: string;
}

export interface Client {
  id: string;
  tenant_id: string;
  name: string;
  document: string | null;
  email: string | null;
  phone: string | null;
  created_at: string;
  updated_at: string;
}

export interface DashboardClient extends Client {
  policies_active: number;
  claims_active: number;
  last_conversation_at: string | null;
}

export interface Policy {
  id: string;
  tenant_id: string;
  client_id: string;
  insurer: string;
  policy_number: string;
  product: string;
  status: string;
  starts_on: string | null;
  ends_on: string | null;
  premium_cents: number;
  created_at: string;
  updated_at: string;
}

export interface Conversation {
  id: string;
  tenant_id: string;
  channel: string;
  contact_id: string;
  contact_name: string | null;
  client_id: string | null;
  status: string;
  intent: string | null;
  last_message_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface ClientFact {
  id: string;
  tenant_id: string;
  client_id: string;
  conversation_id: string | null;
  kind: string;
  fact: string;
  source: string;
  created_at: string;
  updated_at: string;
}

export interface ClientFile {
  client: Client;
  policies: Policy[];
  claims: Claim[];
  conversations: Conversation[];
  facts: ClientFact[];
}

export interface AgentChannel {
  id: string;
  provider: string;
  instance_name: string;
  phone_number: string | null;
  is_active: boolean;
}

export interface AgentLogEntry {
  at: string;
  source: string;
  kind: string;
  detail: string | null;
}

export interface AgentStatus {
  channels: AgentChannel[];
  conversations_by_status: Record<string, number>;
  pending_approvals: number;
  llm_calls_24h: number;
  llm_cost_cents_24h: string;
  llm_calls_30d: number;
  llm_cost_cents_30d: string;
  last_message_at: string | null;
  last_llm_call_at: string | null;
  recent_logs: AgentLogEntry[];
}
