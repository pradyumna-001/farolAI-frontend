import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import CommissionsView from "./CommissionsView";
import type { Commissions } from "@/lib/api";

const data: Commissions = {
  competence: "2099-01",
  insurers: [
    {
      insurer: "Fixture Seguros",
      rows: 3,
      premium_cents: 349900,
      commission_cents: 53000,
      divergences: 2,
    },
  ],
  total_premium_cents: 349900,
  total_commission_cents: 53000,
  divergences: {
    items: [
      {
        commission_id: "c1",
        insurer: "Fixture Seguros",
        competence: "2099-01",
        policy_id: null,
        policy_number: "DASH-A-UNKNOWN",
        client_name: null,
        premium_cents: 10000,
        commission_cents: 0,
        reasons: ["unmatched_policy", "nonpositive_commission"],
      },
    ],
    total: 2,
    limit: 50,
    offset: 0,
  },
};

describe("CommissionsView", () => {
  it("shows totals, insurer row and divergence reasons in pt-BR", () => {
    render(<CommissionsView data={data} />);
    expect(screen.getAllByText(/R\$\s?530,00/).length).toBeGreaterThan(0);
    expect(screen.getAllByText("Fixture Seguros").length).toBeGreaterThan(0);
    expect(screen.getByText(/apólice não encontrada na carteira/)).toBeInTheDocument();
    expect(screen.getByText(/comissão zerada ou negativa/)).toBeInTheDocument();
    expect(screen.getByText(/Mostrando 1 de 2 divergências/)).toBeInTheDocument();
  });

  it("shows empty states when the period has no statements", () => {
    render(
      <CommissionsView
        data={{
          ...data,
          insurers: [],
          total_premium_cents: 0,
          total_commission_cents: 0,
          divergences: { items: [], total: 0, limit: 50, offset: 0 },
        }}
      />,
    );
    expect(screen.getByText(/Nenhum extrato de comissão/)).toBeInTheDocument();
    expect(screen.getByText(/Nada divergente neste período/)).toBeInTheDocument();
  });
});
