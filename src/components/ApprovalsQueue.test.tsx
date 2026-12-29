import { afterEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import ApprovalsQueue from "./ApprovalsQueue";
import type { Approval } from "@/lib/api";

// Synthetic fixture approvals; not real tenant data.
function fixtureApproval(id: string, kind: Approval["kind"]): Approval {
  return {
    id,
    tenant_id: "fixture-tenant",
    kind,
    payload: { insurer: "Fixture Seguros", competence: "2099-01", commission_cents: 53000 },
    status: "pending",
    requested_by: "agent",
    decided_by: null,
    decided_at: null,
    decision_note: null,
    expires_at: null,
    execution_status: "not_executed",
    executed_at: null,
    execution_result: null,
    execution_error: null,
    notified_at: null,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };
}

function mockApi(decided: Record<string, Partial<Approval>>) {
  const calls: string[] = [];
  vi.stubGlobal(
    "fetch",
    vi.fn(async (url: string, init?: RequestInit) => {
      calls.push(`${init?.method ?? "GET"} ${url}`);
      const decideMatch = /\/api\/approvals\/([^/]+)\/(approve|reject)/.exec(url);
      if (decideMatch) {
        const [, id, action] = decideMatch;
        return Response.json({
          ...fixtureApproval(id, "invoice_issue"),
          status: action === "approve" ? "approved" : "rejected",
          execution_status: action === "approve" ? "executed" : "discarded",
          decided_at: new Date().toISOString(),
          ...decided[id],
        });
      }
      const detailMatch = /\/api\/approvals\/([^/]+)$/.exec(url);
      if (detailMatch) {
        return Response.json({
          ...fixtureApproval(detailMatch[1], "invoice_issue"),
          audit: [],
        });
      }
      return Response.json({ error: "unexpected" }, { status: 500 });
    }),
  );
  return calls;
}

afterEach(() => vi.restoreAllMocks());

describe("ApprovalsQueue", () => {
  it("approves an item: calls the API, leaves pending, enters history", async () => {
    const calls = mockApi({});
    render(
      <ApprovalsQueue
        initialPending={[fixtureApproval("a1", "invoice_issue")]}
        initialHistory={[]}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: /Emissão de nota fiscal/ }));
    fireEvent.click(await screen.findByRole("button", { name: "Aprovar" }));
    fireEvent.click(screen.getByRole("button", { name: "Confirmar" }));
    await waitFor(() =>
      expect(screen.getByText(/aprovada e executada/)).toBeInTheDocument(),
    );
    expect(calls).toContain("POST /api/approvals/a1/approve");
    expect(screen.getByText(/Nenhuma solicitação aguardando/)).toBeInTheDocument();
    expect(screen.getByText("Aprovada")).toBeInTheDocument();
  });

  it("rejects an item: calls the API and records the rejection", async () => {
    const calls = mockApi({});
    render(
      <ApprovalsQueue
        initialPending={[fixtureApproval("a2", "claim_escalation")]}
        initialHistory={[]}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: /Escalação de sinistro/ }));
    fireEvent.click(await screen.findByRole("button", { name: "Rejeitar" }));
    fireEvent.click(screen.getByRole("button", { name: "Confirmar" }));
    await waitFor(() =>
      expect(screen.getByText(/rejeitada e descartada/)).toBeInTheDocument(),
    );
    expect(calls).toContain("POST /api/approvals/a2/reject");
    expect(screen.getByText("Rejeitada")).toBeInTheDocument();
  });

  it("surfaces a 409 when the item was already decided", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async (url: string) => {
        if (url.endsWith("/approve")) {
          return Response.json(
            { error: "Esta solicitação já foi decidida ou expirou." },
            { status: 409 },
          );
        }
        return Response.json({ ...fixtureApproval("a3", "daily_report"), audit: [] });
      }),
    );
    render(
      <ApprovalsQueue
        initialPending={[fixtureApproval("a3", "daily_report")]}
        initialHistory={[]}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: /Relatório diário/ }));
    fireEvent.click(await screen.findByRole("button", { name: "Aprovar" }));
    fireEvent.click(screen.getByRole("button", { name: "Confirmar" }));
    await waitFor(() =>
      expect(screen.getByText(/já foi decidida ou expirou/)).toBeInTheDocument(),
    );
    expect(screen.getByText(/Nenhuma solicitação aguardando/)).toBeInTheDocument();
  });
});
