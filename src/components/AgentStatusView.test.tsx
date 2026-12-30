import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import AgentStatusView from "./AgentStatusView";
import type { AgentStatus } from "@/lib/api";

const status: AgentStatus = {
  channels: [
    {
      id: "channel-1",
      provider: "evolution",
      instance_name: "fixture-instance",
      phone_number: "5511999990000",
      is_active: true,
    },
  ],
  conversations_by_status: { bot: 3, human: 1 },
  pending_approvals: 2,
  llm_calls_24h: 5,
  llm_cost_cents_24h: "12.5000",
  llm_calls_30d: 40,
  llm_cost_cents_30d: "123.4500",
  last_message_at: "2026-12-29T10:00:00Z",
  last_llm_call_at: "2026-12-29T10:01:00Z",
  recent_logs: [
    {
      at: "2026-12-29T10:02:00Z",
      source: "failed_message",
      kind: "whatsapp_send",
      detail: "fixture detail",
    },
  ],
};

describe("AgentStatusView", () => {
  it("shows handoff state, LLM cost, channel and log labels", () => {
    render(<AgentStatusView status={status} />);
    expect(screen.getByText(/3 com o agente · 1 com humano/)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /fila de aprovações/ })).toHaveAttribute(
      "href",
      "/aprovacoes",
    );
    expect(screen.getByText(/custo de R\$\s?0,13/)).toBeInTheDocument();
    expect(screen.getByText(/custo de R\$\s?1,23/)).toBeInTheDocument();
    expect(screen.getByText("fixture-instance")).toBeInTheDocument();
    expect(screen.getByText(/mensagem que falhou · whatsapp_send/)).toBeInTheDocument();
  });

  it("shows empty states without channels or logs", () => {
    render(
      <AgentStatusView
        status={{ ...status, channels: [], recent_logs: [], pending_approvals: 0 }}
      />,
    );
    expect(screen.getByText(/Nenhum canal de WhatsApp conectado/)).toBeInTheDocument();
    expect(screen.getByText(/Nenhum evento recente/)).toBeInTheDocument();
    expect(screen.getByText("fila limpa")).toBeInTheDocument();
  });
});
