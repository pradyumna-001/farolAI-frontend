import { afterEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import SettingsView from "./SettingsView";
import type { Settings } from "@/lib/api";

// Synthetic fixture settings; not real tenant data, and no credential values
// exist in the contract to begin with.
const settings: Settings = {
  tenant: {
    id: "fixture-tenant",
    name: "Fixture Corretora",
    slug: "fixture-corretora",
    created_at: "2026-01-01T12:00:00Z",
    updated_at: "2026-01-02T12:00:00Z",
  },
  integrations: [
    {
      key: "whatsapp",
      configured: true,
      credentials_configured: true,
      detail: {
        provider: "evolution",
        instance_name: "fixture-instance",
        phone_number: "5511999990000",
        is_active: true,
      },
    },
    {
      key: "invoice_provider",
      configured: false,
      credentials_configured: false,
      detail: {
        provider: "focus_nfe",
        environment: "sandbox",
        taker_document_configured: false,
      },
    },
    {
      key: "llm",
      configured: true,
      credentials_configured: true,
      detail: { model: "fixture-model" },
    },
    {
      key: "insurer_portals",
      configured: false,
      credentials_configured: false,
      detail: { stored_credentials: 0 },
    },
  ],
  team: [
    {
      id: "user-1",
      email: "ativa@fixture.invalid",
      is_active: true,
      created_at: "2026-01-01T12:00:00Z",
    },
    {
      id: "user-2",
      email: "inativo@fixture.invalid",
      is_active: false,
      created_at: "2026-02-01T12:00:00Z",
    },
  ],
  retention: { years: 5, note: "Fixture retention note." },
};

afterEach(() => vi.restoreAllMocks());

describe("SettingsView", () => {
  it("shows configured and not-configured integrations without secret values", () => {
    render(<SettingsView settings={settings} />);
    expect(screen.getAllByText("configurado")).toHaveLength(2);
    expect(screen.getAllByText("não configurado")).toHaveLength(2);
    expect(screen.getByText(/Instância fixture-instance/)).toBeInTheDocument();
    expect(screen.getByText(/Número 5511999990000/)).toBeInTheDocument();
    expect(screen.getByText(/Ambiente de testes \(sandbox\)/)).toBeInTheDocument();
    expect(screen.getByText(/Modelo fixture-model/)).toBeInTheDocument();
    expect(
      screen.getByText(/Nenhuma credencial de portal armazenada/),
    ).toBeInTheDocument();
    expect(screen.queryByText(/api[_-]?key|senha|token/i)).not.toBeInTheDocument();
  });

  it("shows the team read-only and the retention note from the API", () => {
    render(<SettingsView settings={settings} />);
    expect(screen.getByText("ativa@fixture.invalid")).toBeInTheDocument();
    expect(screen.getByText("ativo")).toBeInTheDocument();
    expect(screen.getByText("inativo@fixture.invalid")).toBeInTheDocument();
    expect(screen.getByText("inativo")).toBeInTheDocument();
    expect(screen.getByText(/Retenção de registros: 5 anos/)).toBeInTheDocument();
    expect(screen.getByText(/Fixture retention note\./)).toBeInTheDocument();
    expect(screen.getByText(/fixture-corretora/)).toBeInTheDocument();
  });

  it("saves the brokerage name through the proxy and keeps the feedback", async () => {
    const calls: Array<{ url: string; init?: RequestInit }> = [];
    vi.stubGlobal(
      "fetch",
      vi.fn(async (url: string, init?: RequestInit) => {
        calls.push({ url, init });
        return Response.json({ ...settings.tenant, name: "Nova Fixture" });
      }),
    );
    render(<SettingsView settings={settings} />);
    fireEvent.change(screen.getByLabelText(/Nome da corretora/), {
      target: { value: "Nova Fixture" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Salvar nome" }));
    await waitFor(() =>
      expect(screen.getByText("Nome da corretora salvo.")).toBeInTheDocument(),
    );
    expect(calls).toHaveLength(1);
    expect(calls[0].url).toBe("/api/settings/profile");
    expect(calls[0].init?.method).toBe("PATCH");
    expect(JSON.parse(String(calls[0].init?.body))).toEqual({ name: "Nova Fixture" });
    expect(screen.getByLabelText(/Nome da corretora/)).toHaveValue("Nova Fixture");
  });

  it("surfaces the proxy error when saving fails", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () =>
        Response.json(
          { error: "O nome da corretora precisa ter entre 1 e 200 caracteres." },
          { status: 422 },
        ),
      ),
    );
    render(<SettingsView settings={settings} />);
    fireEvent.change(screen.getByLabelText(/Nome da corretora/), {
      target: { value: "Nome Rejeitado" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Salvar nome" }));
    await waitFor(() =>
      expect(screen.getByText(/entre 1 e 200 caracteres/)).toBeInTheDocument(),
    );
    expect(screen.getByLabelText(/Nome da corretora/)).toHaveValue("Nome Rejeitado");
  });
});
