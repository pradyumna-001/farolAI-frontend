import Link from "next/link";
import type { Claim } from "@/lib/api";
import { formatAge, formatDateTime } from "@/lib/format";
import { claimSeverityLabel, claimStageLabel, claimTypeLabel } from "@/lib/labels";
import ClaimActions from "./ClaimActions";

export const CLAIM_STAGE_FILTERS = [
  { value: "active", label: "Ativos" },
  { value: "collecting", label: "Coletando dados" },
  { value: "classified", label: "Classificados" },
  { value: "open", label: "Abertos" },
  { value: "escalated", label: "Escalados" },
  { value: "closed", label: "Encerrados" },
] as const;

function badgeClass(stage: string): string {
  if (stage === "escalated") return "badge badge-escalated";
  if (stage === "closed") return "badge badge-closed";
  return "badge badge-open";
}

function readableValue(value: unknown): string {
  if (value === null || value === undefined) return "—";
  if (typeof value === "string" || typeof value === "number" || typeof value === "boolean") {
    return String(value);
  }
  return JSON.stringify(value);
}

export default function ClaimsView({
  claims,
  total,
  stage,
  selected,
}: {
  claims: Claim[];
  total: number;
  stage: string;
  selected: Claim | null;
}) {
  return (
    <>
      <nav className="filter-links" aria-label="Filtrar por estágio">
        {CLAIM_STAGE_FILTERS.map((filter) => (
          <Link
            key={filter.value}
            href={`/sinistros?estagio=${filter.value}`}
            className="filter-link"
            aria-current={stage === filter.value ? "true" : undefined}
          >
            {filter.label}
          </Link>
        ))}
      </nav>
      {claims.length === 0 ? (
        <div className="state-box" role="status">
          <p>Nenhum sinistro neste estágio.</p>
        </div>
      ) : (
        <div className="queue">
          <ul className="queue-list">
            {claims.map((claim) => (
              <li key={claim.id}>
                <Link
                  href={`/sinistros?estagio=${stage}&id=${claim.id}`}
                  className="queue-item"
                  aria-current={selected?.id === claim.id ? "true" : undefined}
                >
                  <span className="queue-kind">
                    {claim.protocol ?? "Sem protocolo"}{" "}
                    <span className={badgeClass(claim.stage)}>
                      {claimStageLabel(claim.stage)}
                    </span>
                  </span>
                  <span className="queue-meta">
                    {claimTypeLabel(claim.claim_type)}
                    {claim.severity ? ` · gravidade ${claimSeverityLabel(claim.severity)}` : ""} · atualizado{" "}
                    {formatAge(claim.updated_at)}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
          {selected ? (
            <article className="detail-card" aria-label="Detalhe do sinistro">
              <h2 className="section-title" style={{ marginTop: 0 }}>
                {selected.protocol ?? "Sinistro sem protocolo"}{" "}
                <span className={badgeClass(selected.stage)}>
                  {claimStageLabel(selected.stage)}
                </span>
              </h2>
              {selected.stage === "escalated" && selected.summary && (
                <p className="notice" role="status">
                  <strong>Resumo da escalação:</strong> {selected.summary}
                </p>
              )}
              <dl className="payload">
                <dt>Tipo</dt>
                <dd>{claimTypeLabel(selected.claim_type)}</dd>
                <dt>Gravidade</dt>
                <dd>{claimSeverityLabel(selected.severity)}</dd>
                <dt>Descrição</dt>
                <dd>{selected.description ?? "—"}</dd>
                <dt>Local</dt>
                <dd>{selected.location ?? "—"}</dd>
                <dt>Cliente</dt>
                <dd>
                  {selected.client_id ? (
                    <Link href={`/clientes/${selected.client_id}`}>abrir ficha do cliente</Link>
                  ) : (
                    "—"
                  )}
                </dd>
                <dt>Aberto em</dt>
                <dd>{formatDateTime(selected.created_at)}</dd>
                <dt>Atualizado em</dt>
                <dd>{formatDateTime(selected.updated_at)}</dd>
                {Object.entries(selected.collected_info).map(([key, value]) => (
                  <span key={key} style={{ display: "contents" }}>
                    <dt>{key}</dt>
                    <dd>{readableValue(value)}</dd>
                  </span>
                ))}
              </dl>
              {selected.stage !== "closed" ? (
                <ClaimActions claimId={selected.id} />
              ) : (
                <p className="muted">Sinistro encerrado; nenhuma ação disponível.</p>
              )}
            </article>
          ) : (
            <div className="state-box" role="status">
              <p>Selecione um sinistro para ver o detalhe.</p>
            </div>
          )}
        </div>
      )}
      {total > claims.length && (
        <p className="muted">
          Mostrando {claims.length} de {total} sinistros neste estágio.
        </p>
      )}
    </>
  );
}
