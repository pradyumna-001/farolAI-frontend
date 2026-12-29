import type { Overview } from "@/lib/api";
import {
  formatCents,
  formatCompetence,
  formatCount,
  formatDecimalCents,
} from "@/lib/format";

function sum(values: Record<string, number>): number {
  return Object.values(values).reduce((total, value) => total + value, 0);
}

export function isEmptyTenant(overview: Overview): boolean {
  return (
    overview.clients_total === 0 &&
    overview.claims_active === 0 &&
    overview.pending_approvals === 0 &&
    overview.commission_rows === 0 &&
    sum(overview.conversations_by_status) === 0
  );
}

export default function KpiCards({ overview }: { overview: Overview }) {
  const policiesActive = overview.policies_by_status["active"] ?? 0;
  const conversations = sum(overview.conversations_by_status);
  return (
    <>
      {isEmptyTenant(overview) && (
        <p className="notice" role="status">
          Sua carteira ainda está vazia. Quando os primeiros clientes, apólices e
          conversas entrarem, os números aparecem aqui.
        </p>
      )}
      <section className="kpi-grid" aria-label="Indicadores da corretora">
        <article className="kpi-card">
          <h2>Carteira</h2>
          <p className="kpi-value">{formatCount(overview.clients_total)}</p>
          <p className="kpi-detail">
            {overview.clients_total === 1 ? "cliente" : "clientes"} ·{" "}
            {formatCount(policiesActive)}{" "}
            {policiesActive === 1 ? "apólice ativa" : "apólices ativas"}
          </p>
        </article>
        <article className="kpi-card">
          <h2>Sinistros ativos</h2>
          <p className="kpi-value">{formatCount(overview.claims_active)}</p>
          <p className="kpi-detail">
            {overview.claims_escalated > 0 ? (
              <span className="kpi-alert">
                {formatCount(overview.claims_escalated)} escalado(s) aguardando você
              </span>
            ) : (
              "nenhum escalado"
            )}
          </p>
        </article>
        <article className="kpi-card">
          <h2>Aprovações pendentes</h2>
          <p className="kpi-value">{formatCount(overview.pending_approvals)}</p>
          <p className="kpi-detail">
            {overview.pending_approvals > 0
              ? "decisões aguardando na fila de aprovações"
              : "fila limpa"}
          </p>
        </article>
        <article className="kpi-card">
          <h2>Comissões · {formatCompetence(overview.competence)}</h2>
          <p className="kpi-value">{formatCents(overview.commission_cents)}</p>
          <p className="kpi-detail">
            prêmio de {formatCents(overview.premium_cents)} em{" "}
            {formatCount(overview.commission_rows)} lançamento(s)
            {overview.divergences > 0 && (
              <>
                {" · "}
                <span className="kpi-alert">
                  {formatCount(overview.divergences)} divergência(s)
                </span>
              </>
            )}
          </p>
        </article>
        <article className="kpi-card">
          <h2>Conversas</h2>
          <p className="kpi-value">{formatCount(conversations)}</p>
          <p className="kpi-detail">
            {formatCount(overview.conversations_by_status["bot"] ?? 0)} com o agente ·{" "}
            {formatCount(overview.conversations_by_status["human"] ?? 0)} com humano
          </p>
        </article>
        <article className="kpi-card">
          <h2>Atividade do agente · 30 dias</h2>
          <p className="kpi-value">{formatCount(overview.llm_calls_30d)}</p>
          <p className="kpi-detail">
            chamadas de IA · custo de {formatDecimalCents(overview.llm_cost_cents_30d)}
          </p>
        </article>
      </section>
    </>
  );
}
