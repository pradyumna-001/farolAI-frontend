"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function ClaimActions({ claimId }: { claimId: string }) {
  const router = useRouter();
  const [message, setMessage] = useState("");
  const [confirmingClose, setConfirmingClose] = useState(false);
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  async function act(action: "relay" | "close") {
    setBusy(true);
    setFeedback(null);
    try {
      const response = await fetch(
        `/api/claims/${encodeURIComponent(claimId)}/${action}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(action === "relay" ? { message: message.trim() } : {}),
        },
      );
      const data = (await response.json().catch(() => ({}))) as { error?: string };
      if (!response.ok) {
        setFeedback({ ok: false, text: data.error ?? "Não foi possível concluir a ação." });
        return;
      }
      setFeedback({
        ok: true,
        text:
          action === "relay"
            ? "Atualização enviada ao cliente pelo WhatsApp."
            : "Sinistro encerrado.",
      });
      setMessage("");
      setConfirmingClose(false);
      if (action === "close") {
        // The claim leaves the active list on refresh, which would unmount
        // this feedback; land on its detail under the closed filter instead.
        router.push(`/sinistros?estagio=closed&id=${claimId}`);
      } else {
        router.refresh();
      }
    } catch {
      setFeedback({ ok: false, text: "Falha de conexão. Tente de novo." });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="decide">
      <label>
        Atualização para o cliente (WhatsApp)
        <textarea
          value={message}
          onChange={(event) => setMessage(event.target.value)}
          rows={3}
          maxLength={2000}
          placeholder="Ex.: a seguradora aprovou a vistoria para amanhã às 10h."
        />
      </label>
      <div className="decide-actions">
        <button
          type="button"
          className="btn-primary"
          disabled={busy || message.trim().length === 0}
          onClick={() => act("relay")}
        >
          Enviar atualização
        </button>
        {confirmingClose ? (
          <>
            <button
              type="button"
              className="btn-reject"
              disabled={busy}
              onClick={() => act("close")}
            >
              Confirmar encerramento
            </button>
            <button
              type="button"
              className="btn-ghost"
              disabled={busy}
              onClick={() => setConfirmingClose(false)}
            >
              Voltar
            </button>
          </>
        ) : (
          <button
            type="button"
            className="btn-ghost"
            disabled={busy}
            onClick={() => setConfirmingClose(true)}
          >
            Encerrar sinistro
          </button>
        )}
      </div>
      {feedback && (
        <p className={feedback.ok ? "feedback-ok" : "feedback-error"} role="status">
          {feedback.text}
        </p>
      )}
    </div>
  );
}
