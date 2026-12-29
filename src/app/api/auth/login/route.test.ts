import { afterEach, describe, expect, it, vi } from "vitest";
import { randomBytes } from "crypto";
import { POST } from "./route";
import { SESSION_COOKIE } from "@/lib/session";

// Fixture credentials are generated at runtime, never literals.
const fixtureEmail = `fixture-${randomBytes(4).toString("hex")}@example.invalid`;
const fixturePassword = randomBytes(12).toString("hex");

function fixtureJwt(): string {
  const encode = (value: object) =>
    Buffer.from(JSON.stringify(value)).toString("base64url");
  const exp = Math.floor(Date.now() / 1000) + 3600;
  return `${encode({ alg: "none" })}.${encode({ exp })}.fixture`;
}

function loginRequest(password: string): Request {
  return new Request("http://localhost/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: fixtureEmail, password }),
  });
}

afterEach(() => vi.restoreAllMocks());

describe("POST /api/auth/login", () => {
  it("sets an httpOnly cookie on success", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () =>
        Response.json({ access_token: fixtureJwt(), token_type: "bearer" }),
      ),
    );
    const response = await POST(loginRequest(fixturePassword));
    expect(response.status).toBe(200);
    const cookie = response.headers.get("set-cookie") ?? "";
    expect(cookie).toContain(`${SESSION_COOKIE}=`);
    expect(cookie.toLowerCase()).toContain("httponly");
  });

  it("shows an error and sets no cookie on wrong password", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => Response.json({ detail: "invalid credentials" }, { status: 401 })),
    );
    const response = await POST(loginRequest(`${fixturePassword}-wrong`));
    expect(response.status).toBe(401);
    expect(response.headers.get("set-cookie")).toBeNull();
    const body = (await response.json()) as { error: string };
    expect(body.error).toContain("inválidos");
  });

  it("rejects an empty payload without calling the backend", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    const response = await POST(
      new Request("http://localhost/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: "", password: "" }),
      }),
    );
    expect(response.status).toBe(400);
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
