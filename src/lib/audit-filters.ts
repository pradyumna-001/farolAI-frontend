// Audit trail filter handling shared by the page, the view links and the
// CSV export proxy. The UI keeps dates as plain days (YYYY-MM-DD); the
// backend receives ISO datetimes covering the whole broker-local day.
import {
  AUDIT_ACTION_OPTIONS,
  AUDIT_ACTOR_TYPE_OPTIONS,
  AUDIT_ENTITY_TYPE_OPTIONS,
} from "./labels";

export interface AuditFilters {
  action?: string;
  entity_type?: string;
  actor_type?: string;
  date_from?: string;
  date_to?: string;
}

const DATE_ONLY = /^\d{4}-\d{2}-\d{2}$/;

/** "2026-12-31" -> start (or end) of that day in America/Sao_Paulo. */
export function auditDateTime(value: string, endOfDay: boolean): string | null {
  if (DATE_ONLY.test(value)) {
    return `${value}T${endOfDay ? "23:59:59" : "00:00:00"}-03:00`;
  }
  return Number.isNaN(Date.parse(value)) ? null : value;
}

function pick(value: string | undefined, allowed: string[]): string | undefined {
  return value && allowed.includes(value) ? value : undefined;
}

function pickDate(value: string | undefined): string | undefined {
  if (!value) return undefined;
  return auditDateTime(value, false) ? value : undefined;
}

/** Keep only known filter values; anything else is dropped, never forwarded. */
export function sanitizeAuditFilters(raw: AuditFilters): AuditFilters {
  return {
    action: pick(raw.action, AUDIT_ACTION_OPTIONS),
    entity_type: pick(raw.entity_type, AUDIT_ENTITY_TYPE_OPTIONS),
    actor_type: pick(raw.actor_type, AUDIT_ACTOR_TYPE_OPTIONS),
    date_from: pickDate(raw.date_from),
    date_to: pickDate(raw.date_to),
  };
}

export function hasAuditFilters(filters: AuditFilters): boolean {
  return Object.values(filters).some((value) => value !== undefined);
}

/** Raw UI params, for page/pagination/export links that preserve the filters. */
export function auditFilterParams(filters: AuditFilters): URLSearchParams {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(filters)) {
    if (value) params.set(key, value);
  }
  return params;
}

/** Backend query: dates expanded to ISO datetimes, optional paging. */
export function auditBackendQuery(
  filters: AuditFilters,
  paging?: { limit: number; offset: number },
): string {
  const params = new URLSearchParams();
  if (filters.action) params.set("action", filters.action);
  if (filters.entity_type) params.set("entity_type", filters.entity_type);
  if (filters.actor_type) params.set("actor_type", filters.actor_type);
  if (filters.date_from) {
    const from = auditDateTime(filters.date_from, false);
    if (from) params.set("date_from", from);
  }
  if (filters.date_to) {
    const to = auditDateTime(filters.date_to, true);
    if (to) params.set("date_to", to);
  }
  if (paging) {
    params.set("limit", String(paging.limit));
    params.set("offset", String(paging.offset));
  }
  return params.toString();
}
