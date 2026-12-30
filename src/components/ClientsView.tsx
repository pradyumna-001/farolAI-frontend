import Link from "next/link";
import type { ClientFile, DashboardClient } from "@/lib/api";
import {
  formatCents,
  formatCount,
  formatDate,
  formatDateTime,
  formatDocument,
} from "@/lib/format";
import {
  claimStageLabel,
  claimTypeLabel,
  conversationStatusLabel,
  policyStatusLabel,
} from "@/lib/labels";

export function ClientsList({
  clients,
  total,
  search,
  offset,
  limit,
}: {
  clients: DashboardClient[];
  total: number;
  search: string;
  offset: number;
  limit: number;
}) {
  const query = (nextOffset: number) => {
    const params = new URLSearchParams();
    if (search) params.set("busca", search);
    if (nextOffset > 0) params.set("offset", String(nextOffset));
    const text = params.toString();
    return text ? `/clientes?${text}` : "/clientes";
  };
  return (
    <>
      <form className="filter-bar" method="get">
        <label>
          Buscar por nome, documento ou e-mail
          <input type="search" name="busca" defaultValue={search} />
        </label>
        <button type="submit" className="btn-ghost">
          Buscar
        </button>
      </form>
      {clients.length === 0 ? (
        <div className="state-box" role="status">
          <p>
            {search
              ? `Nenhum cliente encontrado para "${search}".`
              : "Sua carteira ainda está vazia."}
          </p>
        </div>
      ) : (
        <div className="table-wrap" style={{ marginTop: "1.25rem" }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>Cliente</th>
                <th>Contato</th>
                <th>Apólices ativas</th>
                <th>Sinistros ativos</th>
                <th>Última conversa</th>
              </tr>
            </thead>
            <tbody>
              {clients.map((client) => (
                <tr key={client.id}>
                  <td>
                    <Link href={`/clientes/${client.id}`}>{client.name}</Link>
                    <br />
                    <span className="queue-meta">{formatDocument(client.document)}</span>
                  </td>
                  <td>
                    {client.phone ?? "—"}
                    <br />
                    <span className="queue-meta">{client.email ?? ""}</span>
                  </td>
                  <td>{formatCount(client.policies_active)}</td>
                  <td>
                    {client.claims_active > 0 ? (
                      <span className="kpi-alert">{formatCount(client.claims_active)}</span>
                    ) : (
                      "0"
                    )}
                  </td>
                  <td>{formatDateTime(client.last_conversation_at)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <div className="pager">
        {offset > 0 && (
          <Link className="filter-link" href={query(Math.max(0, offset - limit))}>
            ← Anterior
          </Link>
        )}
        <span className="muted">
          {total === 0
            ? "0 clientes"
            : `${formatCount(offset + 1)}–${formatCount(offset + clients.length)} de ${formatCount(total)}`}
        </span>
        {offset + clients.length < total && (
          <Link className="filter-link" href={query(offset + limit)}>
            Próxima →
          </Link>
        )}
      </div>
    </>
  );
}

export function ClientRecord({ file }: { file: ClientFile }) {
  const { client, policies, claims, conversations, facts } = file;
  return (
    <>
      <p>
        <Link href="/clientes">← Voltar para a carteira</Link>
      </p>
      <h1>{client.name}</h1>
      <p className="muted">
        {formatDocument(client.document)}
        {client.phone ? ` · ${client.phone}` : ""}
        {client.email ? ` · ${client.email}` : ""}
      </p>
      <div className="record-grid">
        <section className="detail-card" aria-label="Apólices">
          <h2 className="section-title" style={{ marginTop: 0 }}>
            Apólices
          </h2>
          {policies.length === 0 ? (
            <p className="muted">Nenhuma apólice registrada.</p>
          ) : (
            <ul className="queue-list">
              {policies.map((policy) => (
                <li key={policy.id} className="list-card">
                  <p className="list-card-title">
                    {policy.insurer} · {policy.policy_number}{" "}
                    <span className="badge">{policyStatusLabel(policy.status)}</span>
                  </p>
                  <p className="queue-meta">
                    {policy.product} · prêmio {formatCents(policy.premium_cents)}
                  </p>
                  <p className="queue-meta">
                    vigência {formatDate(policy.starts_on)} a {formatDate(policy.ends_on)}
                    {policy.ends_on ? ` · renovação em ${formatDate(policy.ends_on)}` : ""}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </section>
        <section className="detail-card" aria-label="Sinistros">
          <h2 className="section-title" style={{ marginTop: 0 }}>
            Sinistros
          </h2>
          {claims.length === 0 ? (
            <p className="muted">Nenhum sinistro registrado.</p>
          ) : (
            <ul className="queue-list">
              {claims.map((claim) => (
                <li key={claim.id} className="list-card">
                  <p className="list-card-title">
                    <Link href={`/sinistros?estagio=active&id=${claim.id}`}>
                      {claim.protocol ?? "Sem protocolo"}
                    </Link>{" "}
                    <span className="badge">{claimStageLabel(claim.stage)}</span>
                  </p>
                  <p className="queue-meta">
                    {claimTypeLabel(claim.claim_type)} · atualizado{" "}
                    {formatDateTime(claim.updated_at)}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </section>
        <section className="detail-card" aria-label="Conversas recentes">
          <h2 className="section-title" style={{ marginTop: 0 }}>
            Conversas recentes
          </h2>
          {conversations.length === 0 ? (
            <p className="muted">Nenhuma conversa registrada.</p>
          ) : (
            <ul className="queue-list">
              {conversations.map((conversation) => (
                <li key={conversation.id} className="list-card">
                  <p className="list-card-title">
                    {conversation.channel} ·{" "}
                    {conversationStatusLabel(conversation.status)}
                  </p>
                  <p className="queue-meta">
                    {conversation.intent ? `assunto: ${conversation.intent} · ` : ""}
                    última mensagem {formatDateTime(conversation.last_message_at)}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </section>
        <section className="detail-card" aria-label="O que o agente lembra">
          <h2 className="section-title" style={{ marginTop: 0 }}>
            O que o agente lembra
          </h2>
          {facts.length === 0 ? (
            <p className="muted">Nenhum fato registrado ainda.</p>
          ) : (
            <ul className="queue-list">
              {facts.map((fact) => (
                <li key={fact.id} className="list-card">
                  <p>{fact.fact}</p>
                  <p className="queue-meta">{formatDateTime(fact.created_at)}</p>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </>
  );
}
