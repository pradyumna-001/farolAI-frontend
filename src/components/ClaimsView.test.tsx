import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import ClaimsView from "./ClaimsView";
import type { Claim } from "@/lib/api";

const routerPush = vi.fn();
vi.mock("next/navigation", () => ({
  useRouter: () => ({ refresh: vi.fn(), push: routerPush }),
}));

const escalated: Claim = {
  id: "claim-1",
  tenant_id: "t1",
  conversation_id: "conv-1",
  client_id: "client-1",
  policy_id: "policy-1",
  claim_type: "collision",
  severity: "severe",
  stage: "escalated",
  description: "fixture claim",
  location: "Saquarema",
  collected_info: { vehicle: "fixture car" },
  protocol: "DASH-A",
  summary: "Cliente aguardando retorno humano.",
  created_at: "2026-12-29T10:00:00Z",
  updated_at: "2026-12-29T11:00:00Z",
};

afterEach(() => {
  vi.restoreAllMocks();
});

describe("ClaimsView", () => {
  it("lists claims and shows the escalation summary in the detail", () => {
    render(
      <ClaimsView claims={[escalated]} total={1} stage="active" selected={escalated} />,
    );
    expect(screen.getAllByText(/DASH-A/).length).toBeGreaterThan(0);
    expect(screen.getByText(/Resumo da escalação/)).toBeInTheDocument();
    expect(screen.getByText(/Cliente aguardando retorno humano/)).toBeInTheDocument();
    expect(screen.getByText("fixture car")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /ficha do cliente/ })).toHaveAttribute(
      "href",
      "/clientes/client-1",
    );
  });

  it("relays an update through the proxy route", async () => {
    const fetchMock = vi.fn(async () => ({
      ok: true,
      json: async () => escalated,
    }));
    vi.stubGlobal("fetch", fetchMock);
    render(
      <ClaimsView claims={[escalated]} total={1} stage="active" selected={escalated} />,
    );
    fireEvent.change(screen.getByLabelText(/Atualização para o cliente/), {
      target: { value: "Vistoria amanhã às 10h." },
    });
    fireEvent.click(screen.getByRole("button", { name: /Enviar atualização/ }));
    expect(fetchMock).toHaveBeenCalledWith(
      "/api/claims/claim-1/relay",
      expect.objectContaining({ method: "POST" }),
    );
    expect(await screen.findByText(/Atualização enviada/)).toBeInTheDocument();
  });

  it("closes through the proxy and lands on the closed detail", async () => {
    const fetchMock = vi.fn(async () => ({
      ok: true,
      json: async () => ({ ...escalated, stage: "closed" }),
    }));
    vi.stubGlobal("fetch", fetchMock);
    render(
      <ClaimsView claims={[escalated]} total={1} stage="open" selected={escalated} />,
    );
    fireEvent.click(screen.getByRole("button", { name: /Encerrar sinistro/ }));
    fireEvent.click(screen.getByRole("button", { name: /Confirmar encerramento/ }));
    expect(fetchMock).toHaveBeenCalledWith(
      "/api/claims/claim-1/close",
      expect.objectContaining({ method: "POST" }),
    );
    await vi.waitFor(() =>
      expect(routerPush).toHaveBeenCalledWith(
        "/sinistros?estagio=closed&id=claim-1",
      ),
    );
  });

  it("shows the empty state and no actions for a closed claim", () => {
    const { rerender } = render(
      <ClaimsView claims={[]} total={0} stage="closed" selected={null} />,
    );
    expect(screen.getByText(/Nenhum sinistro neste estágio/)).toBeInTheDocument();
    const closed = { ...escalated, stage: "closed" };
    rerender(<ClaimsView claims={[closed]} total={1} stage="closed" selected={closed} />);
    expect(screen.getByText(/nenhuma ação disponível/)).toBeInTheDocument();
  });
});
