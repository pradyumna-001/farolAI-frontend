import Link from "next/link";
import type { AgentStatus } from "@/lib/api";
import {
  formatAge,
  formatCount,
  formatDateTime,
  formatDecimalCents,
} from "@/lib/format";
import { conversationStatusLabel, logSourceLabel } from "@/lib/labels";

export default function AgentStatusView({ status }: { status: AgentStatus }) {
  const conversations = Object.entries(status.conversations_by_status).sort(
    (a, b) => b[1] - a[1],
  );
  const totalConversations = conversations.reduce((sum, [, count]) => sum + count, 0);
  return (
    <>
      <section className="kpi-grid" aria-label="Resumo do agente">
        <article className="kpi-card">
          <h2>Conversas</h2>
          <p className="kpi-value">{formatCount(totalConversations)}</p>
          <p className="kpi-detail">
            {conversations.length === 0
              ? "nenhuma conversa ainda"
              : conversations
                  .map(
                    ([name, count]) =>
                      `${formatCount(count)} ${conversationStatusLabel(name)}`,
                  )
                  .join(" · ")}
          </p>
        </article>
        <article className="kpi-card">
          <h2>Aprovações pendentes</h2>
          <p className="kpi-value">{formatCount(status.pending_approvals)}</p>
          <p className="kpi-detail">
            {status.pending_approvals > 0 ? (
              <Link href="/aprovacoes">decidir na fila de aprovações</Link>
            ) : (
              "fila limpa"
            )}
          </p>
        </article>
        <article className="kpi-card">
          <h2>IA · 24 horas</h2>
          <p className="kpi-value">{formatCount(status.llm_calls_24h)}</p>
          <p className="kpi-detail">
            chamadas · custo de {formatDecimalCents(status.llm_cost_cents_24h)}
          </p>
        </article>
        <article className="kpi-card">
          <h2>IA · 30 dias</h2>
          <p className="kpi-value">{formatCount(status.llm_calls_30d)}</p>
          <p className="kpi-detail">
            chamadas · custo de {formatDecimalCents(status.llm_cost_cents_30d)}
          </p>
        </article>
      </section>
      <p className="muted">
        Última mensagem{" "}
        {status.last_message_at
          ? `${formatAge(status.last_message_at)} (${formatDateTime(status.last_message_at)})`
          : "—"}{" "}
        · última chamada de IA{" "}
        {status.last_llm_call_at
          ? `${formatAge(status.last_llm_call_at)} (${formatDateTime(status.last_llm_call_at)})`
          : "—"}
      </p>

      <h2 className="section-title">Canais de WhatsApp</h2>
      {status.channels.length === 0 ? (
        <div className="state-box" role="status">
          <p>Nenhum canal de WhatsApp conectado.</p>
        </div>
      ) : (
        <ul className="queue-list">
          {status.channels.map((channel) => (
            <li key={channel.id} className="list-card">
              <p className="list-card-title">
                {channel.instance_name}{" "}
                <span className={channel.is_active ? "badge badge-approved" : "badge badge-closed"}>
                  {channel.is_active ? "ativo" : "inativo"}
                </span>
              </p>
              <p className="queue-meta">
                {channel.provider}
                {channel.phone_number ? ` · ${channel.phone_number}` : ""}
              </p>
            </li>
          ))}
        </ul>
      )}

      <h2 className="section-title">Atividade recente</h2>
      {status.recent_logs.length === 0 ? (
        <div className="state-box" role="status">
          <p>Nenhum evento recente registrado.</p>
        </div>
      ) : (
        <ul className="queue-list">
          {status.recent_logs.map((log, index) => (
            <li key={`${log.at}-${index}`} className="list-card">
              <p className="list-card-title">
                {logSourceLabel(log.source)} · {log.kind}
              </p>
              <p className="queue-meta">
                {formatDateTime(log.at)}
                {log.detail ? ` · ${log.detail}` : ""}
              </p>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
