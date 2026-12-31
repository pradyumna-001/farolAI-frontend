import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import AuditView from "./AuditView";
import type { AuditPage } from "@/lib/api";

// Synthetic fixture audit page; not real tenant data.
const page: AuditPage = {
  items: [
    {
      id: "audit-3",
      at: "2026-12-31T13:00:00Z",
      actor_type: "human",
      actor_id: "user-1",
      actor_email: "corretora@fixture.invalid",
      action: "approved",
      entity_type: "approval",
      entity_id: "approval-1",
      entity_label: "invoice_issue",
      detail: null,
    },
    {
      id: "audit-2",
      at: "2026-12-31T12:00:00Z",
      actor_type: "agent",
      actor_id: null,
      actor_email: null,
      action: "created",
      entity_type: "approval",
      entity_id: "approval-1",
      entity_label: "daily_report",
      detail: null,
    },
    {
      id: "audit-1",
      at: "2026-12-31T11:00:00Z",
      actor_type: "system",
      actor_id: null,
      actor_email: null,
      action: "audit_exported",
      entity_type: "audit_export",
      entity_id: null,
      entity_label: null,
      detail: null,
    },
  ],
  total: 53,
  limit: 50,
  offset: 0,
  retention: { years: 5, note: "Fixture retention note." },
};

describe("AuditView", () => {
  it("lists entries with pt-BR labels, actor and retention note", () => {
    render(<AuditView page={page} filters={{}} />);
    expect(
      screen.getByText(/aprovada · solicitação de aprovação · emissão de nota fiscal/),
    ).toBeInTheDocument();
    expect(screen.getByText(/corretora@fixture\.invalid/)).toBeInTheDocument();
    expect(screen.getByText(/relatório diário/)).toBeInTheDocument();
    expect(screen.getByText(/· agente/)).toBeInTheDocument();
    expect(screen.getByText(/auditoria exportada · exportação de auditoria/)).toBeInTheDocument();
    expect(screen.getByText(/· sistema/)).toBeInTheDocument();
    expect(screen.getByText(/Mostrando 1–3 de 53 registros/)).toBeInTheDocument();
    expect(screen.getByText(/Retenção de registros: 5 anos/)).toBeInTheDocument();
  });

  it("keeps selected filters in the form, export link and pagination", () => {
    const filters = {
      action: "approved",
      entity_type: "approval",
      actor_type: "human",
      date_from: "2026-12-01",
      date_to: "2026-12-31",
    };
    render(<AuditView page={page} filters={filters} />);
    expect(screen.getByLabelText("Ação")).toHaveValue("approved");
    expect(screen.getByLabelText("Entidade")).toHaveValue("approval");
    expect(screen.getByLabelText("Quem")).toHaveValue("human");
    expect(screen.getByLabelText("De")).toHaveValue("2026-12-01");
    expect(screen.getByLabelText("Até")).toHaveValue("2026-12-31");
    const exportHref = screen
      .getByRole("link", { name: "Exportar CSV" })
      .getAttribute("href");
    expect(exportHref).toContain("/api/audit/export?");
    expect(exportHref).toContain("action=approved");
    expect(exportHref).toContain("entity_type=approval");
    expect(exportHref).toContain("actor_type=human");
    expect(exportHref).toContain("date_from=2026-12-01");
    expect(exportHref).toContain("date_to=2026-12-31");
    expect(exportHref).not.toContain("offset");
    const nextHref = screen.getByRole("link", { name: "Próxima" }).getAttribute("href");
    expect(nextHref).toContain("/auditoria?");
    expect(nextHref).toContain("action=approved");
    expect(nextHref).toContain("offset=50");
    expect(screen.queryByRole("link", { name: "Anterior" })).not.toBeInTheDocument();
  });

  it("shows an honest empty state and still offers the export", () => {
    render(
      <AuditView
        page={{ ...page, items: [], total: 0 }}
        filters={{ action: "rejected" }}
      />,
    );
    expect(
      screen.getByText("Nenhum registro de auditoria para esses filtros."),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Exportar CSV" })).toHaveAttribute(
      "href",
      "/api/audit/export?action=rejected",
    );
  });
});
