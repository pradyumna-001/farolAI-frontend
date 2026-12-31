import { afterEach, describe, expect, it, vi } from "vitest";
import { PATCH } from "./route";

afterEach(() => vi.restoreAllMocks());

describe("PATCH /api/settings/profile", () => {
  it("rejects an invalid name without calling the backend", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    for (const name of ["", "   ", "x".repeat(201), 42, null]) {
      const response = await PATCH(
        new Request("http://localhost/api/settings/profile", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name }),
        }),
      );
      expect(response.status).toBe(422);
      const body = (await response.json()) as { error: string };
      expect(body.error).toContain("entre 1 e 200 caracteres");
    }
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
