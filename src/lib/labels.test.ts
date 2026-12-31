import { describe, expect, it } from "vitest";
import {
  approvalKindLabel,
  auditActionLabel,
  auditActorTypeLabel,
  auditEntityTypeLabel,
  integrationLabel,
} from "./labels";
import {
  auditBackendQuery,
  auditDateTime,
  sanitizeAuditFilters,
} from "./audit-filters";

describe("settings and audit labels", () => {
  it("labels integrations, audit actions, entities, actors and approval kinds", () => {
    expect(integrationLabel("whatsapp")).toBe("WhatsApp");
    expect(integrationLabel("invoice_provider")).toBe("Emissão de nota fiscal");
    expect(integrationLabel("llm")).toBe("Modelo de IA (LLM)");
    expect(integrationLabel("insurer_portals")).toBe("Portais das seguradoras");
    expect(auditActionLabel("execution_failed")).toBe("falha na execução");
    expect(auditActionLabel("tenant_profile_updated")).toBe(
      "perfil da corretora atualizado",
    );
    expect(auditActionLabel("audit_exported")).toBe("auditoria exportada");
    expect(auditEntityTypeLabel("approval")).toBe("solicitação de aprovação");
    expect(auditEntityTypeLabel("tenant")).toBe("corretora");
    expect(auditActorTypeLabel("human")).toBe("usuário");
    expect(auditActorTypeLabel("system")).toBe("sistema");
    expect(approvalKindLabel("claim_escalation")).toBe("escalação de sinistro");
  });

  it("passes unknown values through instead of hiding them", () => {
    expect(auditActionLabel("future_action")).toBe("future_action");
    expect(integrationLabel("future_key")).toBe("future_key");
  });
});

describe("audit filters", () => {
  it("drops unknown filter values and expands days to ISO datetimes", () => {
    const filters = sanitizeAuditFilters({
      action: "approved",
      entity_type: "not_a_type",
      actor_type: "human",
      date_from: "2026-12-01",
      date_to: "2026-12-31",
    });
    expect(filters.entity_type).toBeUndefined();
    const query = new URLSearchParams(
      auditBackendQuery(filters, { limit: 50, offset: 0 }),
    );
    expect(query.get("action")).toBe("approved");
    expect(query.get("actor_type")).toBe("human");
    expect(query.get("date_from")).toBe("2026-12-01T00:00:00-03:00");
    expect(query.get("date_to")).toBe("2026-12-31T23:59:59-03:00");
    expect(query.get("limit")).toBe("50");
  });

  it("rejects unparseable dates", () => {
    expect(auditDateTime("not-a-date", false)).toBeNull();
    expect(sanitizeAuditFilters({ date_from: "not-a-date" }).date_from).toBeUndefined();
  });
});
