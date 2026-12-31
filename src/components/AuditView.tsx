import Link from "next/link";
import type { AuditEntry, AuditPage } from "@/lib/api";
import {
  auditFilterParams,
  hasAuditFilters,
  type AuditFilters,
} from "@/lib/audit-filters";
import { formatCount, formatDateTime } from "@/lib/format";
import {
  AUDIT_ACTION_OPTIONS,
  AUDIT_ACTOR_TYPE_OPTIONS,
  AUDIT_ENTITY_TYPE_OPTIONS,
  approvalKindLabel,
  auditActionLabel,
  auditActorTypeLabel,
  auditEntityTypeLabel,
} from "@/lib/labels";

// Audit trail screen (issue #9): newest first, filterable, with a CSV export
// that goes through the server-side proxy so the JWT never reaches the
// browser. Entry detail payloads are intentionally not rendered here; the
// export carries the full record.
function actorLabel(entry: AuditEntry): string {
  if (entry.actor_email) return entry.actor_email;
  if (entry.actor_type === "human") return "usuário";
  return entry.actor_type === "agent" ? "agente" : "sistema";
}

function entityLabel(entry: AuditEntry): string {
  const base = auditEntityTypeLabel(entry.entity_type);
  if (!entry.entity_label) return base;
  const label =
    entry.entity_type === "approval"
      ? approvalKindLabel(entry.entity_label)
      : entry.entity_label;
  return `${base} · ${label}`;
}

function pageHref(filters: AuditFilters, offset: number): string {
  const params = auditFilterParams(filters);
  if (offset > 0) params.set("offset", String(offset));
  const query = params.toString();
  return query ? `/auditoria?${query}` : "/auditoria";
}

export default function AuditView({
  page,
  filters,
}: {
  page: AuditPage;
  filters: AuditFilters;
}) {
  const exportParams = auditFilterParams(filters).toString();
  const exportHref = exportParams
    ? `/api/audit/export?${exportParams}`
    : "/api/audit/export";
  const firstShown = page.items.length === 0 ? 0 : page.offset + 1;
  const lastShown = page.offset + page.items.length;
  const hasPrevious = page.offset > 0;
  const hasNext = page.offset + page.items.length < page.total;

  return (
    <>
      <form className="filter-bar" method="get" action="/auditoria">
        <label>
          Ação
          <select name="action" defaultValue={filters.action ?? ""}>
            <option value="">todas</option>
            {AUDIT_ACTION_OPTIONS.map((action) => (
              <option key={action} value={action}>
                {auditActionLabel(action)}
              </option>
            ))}
          </select>
        </label>
        <label>
          Entidade
          <select name="entity_type" defaultValue={filters.entity_type ?? ""}>
            <option value="">todas</option>
            {AUDIT_ENTITY_TYPE_OPTIONS.map((entityType) => (
              <option key={entityType} value={entityType}>
                {auditEntityTypeLabel(entityType)}
              </option>
            ))}
          </select>
        </label>
        <label>
          Quem
          <select name="actor_type" defaultValue={filters.actor_type ?? ""}>
            <option value="">todos</option>
            {AUDIT_ACTOR_TYPE_OPTIONS.map((actorType) => (
              <option key={actorType} value={actorType}>
                {auditActorTypeLabel(actorType)}
              </option>
            ))}
          </select>
        </label>
        <label>
          De
          <input type="date" name="date_from" defaultValue={filters.date_from ?? ""} />
        </label>
        <label>
          Até
          <input type="date" name="date_to" defaultValue={filters.date_to ?? ""} />
        </label>
        <button type="submit" className="btn-ghost">
          Filtrar
        </button>
        {hasAuditFilters(filters) && (
          <Link href="/auditoria" className="btn-ghost btn-link">
            Limpar filtros
          </Link>
        )}
        <a href={exportHref} className="btn-primary btn-link">
          Exportar CSV
        </a>
      </form>

      {page.items.length === 0 ? (
        <div className="state-box" role="status">
          <p>
            {hasAuditFilters(filters)
              ? "Nenhum registro de auditoria para esses filtros."
              : "Nenhum registro de auditoria ainda."}
          </p>
        </div>
      ) : (
        <>
          <p className="muted">
            Mostrando {formatCount(firstShown)}–{formatCount(lastShown)} de{" "}
            {formatCount(page.total)} registros, do mais novo para o mais antigo.
          </p>
          <ul className="queue-list">
            {page.items.map((entry) => (
              <li key={entry.id} className="list-card">
                <p className="list-card-title">
                  {auditActionLabel(entry.action)} · {entityLabel(entry)}
                </p>
                <p className="queue-meta">
                  {formatDateTime(entry.at)} · {actorLabel(entry)}
                </p>
              </li>
            ))}
          </ul>
          {(hasPrevious || hasNext) && (
            <nav className="pager" aria-label="Paginação da auditoria">
              {hasPrevious && (
                <Link
                  href={pageHref(filters, Math.max(0, page.offset - page.limit))}
                  className="btn-ghost btn-link"
                >
                  Anterior
                </Link>
              )}
              {hasNext && (
                <Link
                  href={pageHref(filters, page.offset + page.limit)}
                  className="btn-ghost btn-link"
                >
                  Próxima
                </Link>
              )}
            </nav>
          )}
        </>
      )}

      <div className="notice" role="note">
        <p>
          Retenção de registros: {formatCount(page.retention.years)}{" "}
          {page.retention.years === 1 ? "ano" : "anos"}. {page.retention.note}
        </p>
      </div>
    </>
  );
}
