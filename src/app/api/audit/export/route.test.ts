import { afterEach, describe, expect, it, vi } from "vitest";
import { randomBytes } from "crypto";

// Fixture session token generated at runtime, never a literal.
const fixtureToken = randomBytes(16).toString("hex");

vi.mock("next/headers", () => ({
  cookies: async () => ({
    get: (name: string) =>
      name === "farol_session" ? { name, value: fixtureToken } : undefined,
  }),
}));

import { GET } from "./route";

afterEach(() => vi.restoreAllMocks());

describe("GET /api/audit/export", () => {
  it("relays the backend CSV with only allowed filters, token server-side", async () => {
    const calls: Array<{ url: string; init?: RequestInit }> = [];
    vi.stubGlobal(
      "fetch",
      vi.fn(async (url: string, init?: RequestInit) => {
        calls.push({ url, init });
        return new Response("id,action\nfixture-1,approved\n", {
          status: 200,
          headers: {
            "Content-Type": "text/csv; charset=utf-8",
            "Content-Disposition": 'attachment; filename="auditoria-fixture.csv"',
          },
        });
      }),
    );
    const response = await GET(
      new Request(
        "http://localhost/api/audit/export?action=approved&date_from=2026-12-01&bogus=1",
      ),
    );
    expect(response.status).toBe(200);
    expect(response.headers.get("content-type")).toContain("text/csv");
    expect(response.headers.get("content-disposition")).toContain(
      "auditoria-fixture.csv",
    );
    expect(await response.text()).toContain("fixture-1,approved");
    expect(calls).toHaveLength(1);
    expect(calls[0].url).toContain("/dashboard/audit/export?");
    expect(calls[0].url).toContain("action=approved");
    expect(calls[0].url).toContain(
      `date_from=${encodeURIComponent("2026-12-01T00:00:00-03:00")}`,
    );
    expect(calls[0].url).not.toContain("bogus");
    const headers = calls[0].init?.headers as Record<string, string>;
    expect(headers.Authorization).toBe(`Bearer ${fixtureToken}`);
  });

  it("answers JSON with the backend status on error", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new Response("nope", { status: 500 })),
    );
    const response = await GET(new Request("http://localhost/api/audit/export"));
    expect(response.status).toBe(500);
    const body = (await response.json()) as { error: string };
    expect(body.error).toContain("exportação");
  });
});
