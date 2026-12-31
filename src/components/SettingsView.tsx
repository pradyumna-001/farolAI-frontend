"use client";

import { useState, type FormEvent } from "react";
import type { IntegrationStatus, Settings, Tenant } from "@/lib/api";
import { formatCount, formatDateTime } from "@/lib/format";
import { integrationLabel } from "@/lib/labels";

// Settings screen (issue #8). The backend only reports whether each
// integration is configured, plus non-secret detail; credential values are
// never sent to the browser and never shown here.
function integrationDetailLines(integration: IntegrationStatus): string[] {
  switch (integration.key) {
    case "whatsapp": {
      if (!integration.detail) return ["Nenhum canal de WhatsApp conectado."];
      const lines = [
        `Instância ${integration.detail.instance_name} (${integration.detail.provider})`,
      ];
      if (integration.detail.phone_number) {
        lines.push(`Número ${integration.detail.phone_number}`);
      }
      lines.push(integration.detail.is_active ? "Canal ativo" : "Canal inativo");
      return lines;
    }
    case "invoice_provider": {
      if (!integration.detail) return [];
      return [
        "Provedor Focus NFe",
        integration.detail.environment === "production"
          ? "Ambiente de produção"
          : "Ambiente de testes (sandbox)",
        integration.detail.taker_document_configured
          ? "Documento do tomador configurado"
          : "Documento do tomador não configurado",
      ];
    }
    case "llm":
      return [
        integration.detail?.model
          ? `Modelo ${integration.detail.model}`
          : "Modelo não informado",
      ];
    case "insurer_portals": {
      const stored = integration.detail?.stored_credentials ?? 0;
      return [
        stored === 0
          ? "Nenhuma credencial de portal armazenada."
          : `${formatCount(stored)} credencial(is) de portal armazenada(s).`,
      ];
    }
  }
}

export default function SettingsView({ settings }: { settings: Settings }) {
  const [name, setName] = useState(settings.tenant.name);
  const [savedName, setSavedName] = useState(settings.tenant.name);
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  async function saveProfile(event: FormEvent) {
    event.preventDefault();
    const trimmed = name.trim();
    if (trimmed.length === 0 || trimmed.length > 200) {
      setFeedback({
        ok: false,
        text: "O nome da corretora precisa ter entre 1 e 200 caracteres.",
      });
      return;
    }
    setBusy(true);
    setFeedback(null);
    try {
      const response = await fetch("/api/settings/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: trimmed }),
      });
      const data = (await response.json().catch(() => ({}))) as Partial<Tenant> & {
        error?: string;
      };
      if (!response.ok) {
        setFeedback({
          ok: false,
          text: data.error ?? "Não foi possível salvar o nome da corretora.",
        });
        return;
      }
      // Update local state instead of router.refresh(): a refresh could
      // remount this form and swallow the success feedback.
      const saved = typeof data.name === "string" ? data.name : trimmed;
      setName(saved);
      setSavedName(saved);
      setFeedback({ ok: true, text: "Nome da corretora salvo." });
    } catch {
      setFeedback({ ok: false, text: "Falha de conexão. Tente de novo." });
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <h2 className="section-title">Perfil da corretora</h2>
      <section className="detail-card" aria-label="Perfil da corretora">
        <form className="profile-form" onSubmit={saveProfile}>
          <label>
            Nome da corretora
            <input
              type="text"
              value={name}
              maxLength={200}
              onChange={(event) => setName(event.target.value)}
            />
          </label>
          <p className="queue-meta">
            Identificador (somente leitura): {settings.tenant.slug}
          </p>
          <div className="decide-actions">
            <button
              type="submit"
              className="btn-primary"
              disabled={busy || name.trim() === savedName}
            >
              {busy ? "Salvando…" : "Salvar nome"}
            </button>
          </div>
          {feedback && (
            <p className={feedback.ok ? "feedback-ok" : "feedback-error"} role="status">
              {feedback.text}
            </p>
          )}
        </form>
      </section>

      <h2 className="section-title">Integrações</h2>
      <ul className="queue-list">
        {settings.integrations.map((integration) => (
          <li key={integration.key} className="list-card">
            <p className="list-card-title">
              {integrationLabel(integration.key)}{" "}
              <span
                className={
                  integration.configured ? "badge badge-approved" : "badge badge-closed"
                }
              >
                {integration.configured ? "configurado" : "não configurado"}
              </span>
            </p>
            {integrationDetailLines(integration).map((line) => (
              <p key={line} className="queue-meta">
                {line}
              </p>
            ))}
            <p className="queue-meta">
              {integration.credentials_configured
                ? "Credenciais configuradas (valores nunca exibidos)."
                : "Credenciais não configuradas."}
            </p>
          </li>
        ))}
      </ul>

      <h2 className="section-title">Equipe</h2>
      {settings.team.length === 0 ? (
        <div className="state-box" role="status">
          <p>Nenhum usuário cadastrado na equipe.</p>
        </div>
      ) : (
        <ul className="queue-list">
          {settings.team.map((member) => (
            <li key={member.id} className="list-card">
              <p className="list-card-title">
                {member.email}{" "}
                <span
                  className={
                    member.is_active ? "badge badge-approved" : "badge badge-closed"
                  }
                >
                  {member.is_active ? "ativo" : "inativo"}
                </span>
              </p>
              <p className="queue-meta">desde {formatDateTime(member.created_at)}</p>
            </li>
          ))}
        </ul>
      )}

      <div className="notice" role="note">
        <p>
          Retenção de registros: {formatCount(settings.retention.years)}{" "}
          {settings.retention.years === 1 ? "ano" : "anos"}. {settings.retention.note}
        </p>
      </div>
    </>
  );
}
