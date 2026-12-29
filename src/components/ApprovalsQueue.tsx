"use client";

import { useState } from "react";
import type { Approval, ApprovalDetail } from "@/lib/api";
import { formatAge, formatCents, formatDateTime } from "@/lib/format";

const KIND_LABEL: Record<string, string> = {
  invoice_issue: "Emissão de nota fiscal",
  claim_escalation: "Escalação de sinistro",
  daily_report: "Relatório diário",
};

const STATUS_LABEL: Record<string, string> = {
  pending: "Pendente",
  approved: "Aprovada",
  rejected: "Rejeitada",
  expired: "Expirada",
};

export function approvalSummary(approval: Approval): string {
  const payload = approval.payload ?? {};
  const parts: string[] = [];
  if (typeof payload.insurer === "string") parts.push(payload.insurer);
  if (typeof payload.competence === "string") parts.push(`competência ${payload.competence}`);
  if (typeof payload.client_name === "string") parts.push(payload.client_name);
  if (typeof payload.summary === "string") parts.push(payload.summary);
  if (typeof payload.amount_cents === "number") parts.push(formatCents(payload.amount_cents));
  if (typeof payload.commission_cents === "number")
    parts.push(`comissão de ${formatCents(payload.commission_cents)}`);
  return parts.join(" · ") || "Sem resumo informado";
}

function payloadValue(value: unknown): string {
  if (value === null || value === undefined) return "—";
  if (typeof value === "number" && Number.isInteger(value)) return String(value);
  if (typeof value === "string" || typeof value === "boolean") return String(value);
  return JSON.stringify(value, null, 2);
}

interface Props {
  initialPending: Approval[];
  initialHistory: Approval[];
}

export default function ApprovalsQueue({ initialPending, initialHistory }: Props) {
  const [pending, setPending] = useState(initialPending);
  const [history, setHistory] = useState(initialHistory);
  const [selected, setSelected] = useState<ApprovalDetail | null>(null);
  const [confirming, setConfirming] = useState<"approve" | "reject" | null>(null);
  const [note, setNote] = useState("");
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  async function openDetail(approval: Approval) {
    setFeedback(null);
    setConfirming(null);
    setNote("");
    try {
      const response = await fetch(`/api/approvals/${approval.id}`);
      if (!response.ok) throw new Error("detail failed");
      setSelected((await response.json()) as ApprovalDetail);
    } catch {
      // Fall back to the list row so the broker can still decide.
      setSelected({ ...approval, audit: [] });
    }
  }

  async function decide(action: "approve" | "reject") {
    if (!selected) return;
    setBusy(true);
    try {
      const response = await fetch(`/api/approvals/${selected.id}/${action}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(note.trim() ? { note: note.trim() } : {}),
      });
      const data = (await response.json().catch(() => ({}))) as Approval & { error?: string };
      if (!response.ok) {
        setFeedback({
          ok: false,
          text: data.error ?? "Não foi possível registrar a decisão.",
        });
        if (response.status === 409) {
          setPending((items) => items.filter((item) => item.id !== selected.id));
          setSelected(null);
        }
        return;
      }
      setPending((items) => items.filter((item) => item.id !== data.id));
      setHistory((items) => [data, ...items.filter((item) => item.id !== data.id)]);
      setSelected(null);
      setConfirming(null);
      setNote("");
      setFeedback({
        ok: true,
        text:
          action === "approve"
            ? data.execution_status === "failed"
              ? `Aprovada, mas a execução falhou${data.execution_error ? `: ${data.execution_error}` : "."}`
              : "Solicitação aprovada e executada."
            : "Solicitação rejeitada e descartada.",
      });
    } catch {
      setFeedback({ ok: false, text: "Não foi possível falar com o servidor." });
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      {feedback && (
        <p role="status" className={feedback.ok ? "feedback-ok" : "feedback-error"}>
          {feedback.text}
        </p>
      )}
      <div className="queue">
        <section aria-label="Solicitações pendentes">
          {pending.length === 0 ? (
            <div className="state-box">
              <p>Nenhuma solicitação aguardando decisão.</p>
            </div>
          ) : (
            <ul className="queue-list">
              {pending.map((approval) => (
                <li key={approval.id}>
                  <button
                    type="button"
                    className="queue-item"
                    aria-current={selected?.id === approval.id}
                    onClick={() => openDetail(approval)}
                  >
                    <span className="queue-kind">
                      {KIND_LABEL[approval.kind] ?? approval.kind}
                    </span>
                    <span>{approvalSummary(approval)}</span>
                    <span className="queue-meta">
                      {formatAge(approval.created_at)}
                      {approval.requested_by ? ` · solicitado por ${approval.requested_by}` : ""}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>
        <section aria-label="Detalhe da solicitação">
          {selected ? (
            <article className="detail-card">
              <h2>{KIND_LABEL[selected.kind] ?? selected.kind}</h2>
              <p className="muted">
                Solicitada {formatAge(selected.created_at)} ·{" "}
                {formatDateTime(selected.created_at)}
                {selected.expires_at
                  ? ` · expira em ${formatDateTime(selected.expires_at)}`
                  : ""}
              </p>
              <dl className="payload">
                {Object.entries(selected.payload ?? {}).map(([key, value]) => (
                  <div key={key} style={{ display: "contents" }}>
                    <dt>{key}</dt>
                    <dd>
                      {typeof value === "object" && value !== null ? (
                        <pre>{payloadValue(value)}</pre>
                      ) : (
                        payloadValue(value)
                      )}
                    </dd>
                  </div>
                ))}
              </dl>
              {selected.audit.length > 0 && (
                <>
                  <h3>Histórico da solicitação</h3>
                  <ul className="audit">
                    {selected.audit.map((entry, index) => (
                      <li key={index}>
                        {entry.action} · {formatDateTime(entry.created_at)}
                      </li>
                    ))}
                  </ul>
                </>
              )}
              <div className="decide">
                <label>
                  Observação (opcional)
                  <textarea
                    value={note}
                    onChange={(event) => setNote(event.target.value)}
                    rows={2}
                  />
                </label>
                {confirming ? (
                  <div className="decide-actions">
                    <span>
                      {confirming === "approve"
                        ? "Confirmar a aprovação? A ação é executada em seguida."
                        : "Confirmar a rejeição? A ação é descartada."}
                    </span>
                    <button
                      type="button"
                      className={confirming === "approve" ? "btn-approve" : "btn-reject"}
                      disabled={busy}
                      onClick={() => decide(confirming)}
                    >
                      {busy ? "Registrando…" : "Confirmar"}
                    </button>
                    <button
                      type="button"
                      className="btn-ghost"
                      disabled={busy}
                      onClick={() => setConfirming(null)}
                    >
                      Voltar
                    </button>
                  </div>
                ) : (
                  <div className="decide-actions">
                    <button
                      type="button"
                      className="btn-approve"
                      onClick={() => setConfirming("approve")}
                    >
                      Aprovar
                    </button>
                    <button
                      type="button"
                      className="btn-reject"
                      onClick={() => setConfirming("reject")}
                    >
                      Rejeitar
                    </button>
                  </div>
                )}
              </div>
            </article>
          ) : (
            <div className="state-box">
              <p>Selecione uma solicitação para ver os detalhes e decidir.</p>
            </div>
          )}
        </section>
      </div>
      <section className="history" aria-label="Histórico de decisões">
        <h2>Histórico</h2>
        {history.length === 0 ? (
          <p className="muted">Nenhuma decisão registrada ainda.</p>
        ) : (
          <ul className="queue-list">
            {history.map((approval) => (
              <li key={approval.id} className="queue-item" style={{ cursor: "default" }}>
                <span className="queue-kind">
                  {KIND_LABEL[approval.kind] ?? approval.kind}{" "}
                  <span className={`badge badge-${approval.status}`}>
                    {STATUS_LABEL[approval.status] ?? approval.status}
                  </span>
                </span>
                <span>{approvalSummary(approval)}</span>
                <span className="queue-meta">
                  Decidida em {formatDateTime(approval.decided_at)}
                  {approval.decision_note ? ` · “${approval.decision_note}”` : ""}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
