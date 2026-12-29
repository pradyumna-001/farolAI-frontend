import type { Commissions } from "@/lib/api";
import { formatCents, formatCompetence, formatCount } from "@/lib/format";
import { divergenceReasonLabel } from "@/lib/labels";

export default function CommissionsView({ data }: { data: Commissions }) {
  const divergences = data.divergences;
  return (
    <>
      <section className="kpi-grid" aria-label="Totais do período">
        <article className="kpi-card">
          <h2>Comissões · {formatCompetence(data.competence)}</h2>
          <p className="kpi-value">{formatCents(data.total_commission_cents)}</p>
          <p className="kpi-detail">
            sobre prêmio de {formatCents(data.total_premium_cents)}
          </p>
        </article>
        <article className="kpi-card">
          <h2>Divergências</h2>
          <p className="kpi-value">{formatCount(divergences.total)}</p>
          <p className="kpi-detail">
            {divergences.total > 0
              ? "lançamentos para conferir abaixo"
              : "nenhum lançamento divergente no período"}
          </p>
        </article>
      </section>

      <h2 className="section-title">Por seguradora</h2>
      {data.insurers.length === 0 ? (
        <div className="state-box" role="status">
          <p>Nenhum extrato de comissão neste período.</p>
        </div>
      ) : (
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Seguradora</th>
                <th>Lançamentos</th>
                <th>Prêmio</th>
                <th>Comissão</th>
                <th>Divergências</th>
              </tr>
            </thead>
            <tbody>
              {data.insurers.map((row) => (
                <tr key={row.insurer}>
                  <td>{row.insurer}</td>
                  <td>{formatCount(row.rows)}</td>
                  <td>{formatCents(row.premium_cents)}</td>
                  <td>{formatCents(row.commission_cents)}</td>
                  <td>
                    {row.divergences > 0 ? (
                      <span className="kpi-alert">{formatCount(row.divergences)}</span>
                    ) : (
                      "0"
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <h2 className="section-title">Divergências para conferir</h2>
      {divergences.items.length === 0 ? (
        <div className="state-box" role="status">
          <p>Nada divergente neste período. Extrato e carteira batem.</p>
        </div>
      ) : (
        <ul className="queue-list">
          {divergences.items.map((item) => (
            <li key={item.commission_id} className="list-card">
              <p className="list-card-title">
                {item.insurer} · apólice {item.policy_number ?? "sem número"}
                {item.client_name ? ` · ${item.client_name}` : ""}
              </p>
              <p className="queue-meta">
                prêmio {formatCents(item.premium_cents)} · comissão recebida{" "}
                {formatCents(item.commission_cents)}
              </p>
              <p className="queue-meta">
                {item.reasons.map(divergenceReasonLabel).join(" · ")}
              </p>
            </li>
          ))}
        </ul>
      )}
      {divergences.total > divergences.items.length && (
        <p className="muted">
          Mostrando {formatCount(divergences.items.length)} de{" "}
          {formatCount(divergences.total)} divergências.
        </p>
      )}
    </>
  );
}
