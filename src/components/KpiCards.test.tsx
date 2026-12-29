import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import KpiCards from "./KpiCards";
import type { Overview } from "@/lib/api";

// Synthetic fixture payload mirroring the backend contract example;
// these numbers are fixture data, not measurements.
const fixtureOverview: Overview = {
  competence: "2099-01",
  clients_total: 12,
  policies_by_status: { active: 9 },
  claims_by_stage: { escalated: 1 },
  claims_active: 3,
  claims_escalated: 1,
  conversations_by_status: { bot: 4, human: 1 },
  commission_rows: 3,
  premium_cents: 349900,
  commission_cents: 53000,
  divergences: 2,
  invoices_by_status: {},
  pending_approvals: 2,
  llm_calls_30d: 40,
  llm_cost_cents_30d: "125.0000",
};

describe("KpiCards", () => {
  it("renders every KPI from the payload, formatted pt-BR", () => {
    render(<KpiCards overview={fixtureOverview} />);
    expect(screen.getByText("12")).toBeInTheDocument();
    expect(screen.getByText(/9 apólices ativas/)).toBeInTheDocument();
    expect(screen.getByText(/1 escalado/)).toBeInTheDocument();
    expect(screen.getByText(/530,00/)).toBeInTheDocument();
    expect(screen.getByText(/3\.499,00/)).toBeInTheDocument();
    expect(screen.getByText(/2 divergência/)).toBeInTheDocument();
    expect(screen.getByText("40")).toBeInTheDocument();
    expect(screen.getByText(/janeiro de 2099/)).toBeInTheDocument();
  });

  it("renders the empty-tenant state without errors", () => {
    const empty: Overview = {
      ...fixtureOverview,
      clients_total: 0,
      policies_by_status: {},
      claims_by_stage: {},
      claims_active: 0,
      claims_escalated: 0,
      conversations_by_status: {},
      commission_rows: 0,
      premium_cents: 0,
      commission_cents: 0,
      divergences: 0,
      pending_approvals: 0,
      llm_calls_30d: 0,
      llm_cost_cents_30d: "0",
    };
    render(<KpiCards overview={empty} />);
    expect(screen.getByText(/carteira ainda está vazia/)).toBeInTheDocument();
    expect(screen.getByText(/fila limpa/)).toBeInTheDocument();
  });
});
