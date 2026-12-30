import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ClientRecord, ClientsList } from "./ClientsView";
import type { ClientFile, DashboardClient } from "@/lib/api";

const client: DashboardClient = {
  id: "client-1",
  tenant_id: "t1",
  name: "Dashboard Fixture A",
  document: "12345678901",
  email: "fixture-a@example.com",
  phone: "5511999990000",
  created_at: "2026-12-01T10:00:00Z",
  updated_at: "2026-12-01T10:00:00Z",
  policies_active: 1,
  claims_active: 1,
  last_conversation_at: "2026-12-29T10:00:00Z",
};

const file: ClientFile = {
  client,
  policies: [
    {
      id: "policy-1",
      tenant_id: "t1",
      client_id: "client-1",
      insurer: "Fixture Seguros",
      policy_number: "DASH-A-1",
      product: "auto",
      status: "active",
      starts_on: "2026-01-31",
      ends_on: "2027-01-31",
      premium_cents: 240000,
      created_at: "2026-12-01T10:00:00Z",
      updated_at: "2026-12-01T10:00:00Z",
    },
  ],
  claims: [
    {
      id: "claim-1",
      tenant_id: "t1",
      conversation_id: "conv-1",
      client_id: "client-1",
      policy_id: "policy-1",
      claim_type: "collision",
      severity: "severe",
      stage: "escalated",
      description: "fixture claim",
      location: null,
      collected_info: {},
      protocol: "DASH-A",
      summary: null,
      created_at: "2026-12-29T10:00:00Z",
      updated_at: "2026-12-29T11:00:00Z",
    },
  ],
  conversations: [
    {
      id: "conv-1",
      tenant_id: "t1",
      channel: "whatsapp",
      contact_id: "5511999990000",
      contact_name: null,
      client_id: "client-1",
      status: "human",
      intent: "claim",
      last_message_at: "2026-12-29T10:00:00Z",
      created_at: "2026-12-29T09:00:00Z",
      updated_at: "2026-12-29T10:00:00Z",
    },
  ],
  facts: [
    {
      id: "fact-1",
      tenant_id: "t1",
      client_id: "client-1",
      conversation_id: "conv-1",
      kind: "preference",
      fact: "Prefere contato de manhã.",
      source: "conversation",
      created_at: "2026-12-29T10:00:00Z",
      updated_at: "2026-12-29T10:00:00Z",
    },
  ],
};

describe("ClientsList", () => {
  it("renders rows with document formatting and pagination", () => {
    render(
      <ClientsList clients={[client]} total={30} search="" offset={0} limit={25} />,
    );
    expect(screen.getByRole("link", { name: "Dashboard Fixture A" })).toHaveAttribute(
      "href",
      "/clientes/client-1",
    );
    expect(screen.getByText("123.456.789-01")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Próxima/ })).toHaveAttribute(
      "href",
      "/clientes?offset=25",
    );
  });

  it("shows the search empty state", () => {
    render(<ClientsList clients={[]} total={0} search="zzz" offset={0} limit={25} />);
    expect(screen.getByText(/Nenhum cliente encontrado para "zzz"/)).toBeInTheDocument();
  });
});

describe("ClientRecord", () => {
  it("shows policy renewal, claim, conversation handoff and facts", () => {
    render(<ClientRecord file={file} />);
    expect(screen.getByText(/renovação em 31\/01\/2027/)).toBeInTheDocument();
    expect(screen.getByText(/R\$\s?2\.400,00/)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "DASH-A" })).toBeInTheDocument();
    expect(screen.getByText(/com humano/)).toBeInTheDocument();
    expect(screen.getByText("Prefere contato de manhã.")).toBeInTheDocument();
  });
});
