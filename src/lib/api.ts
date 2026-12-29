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
