import { describe, expect, it } from "vitest";
import { NextRequest } from "next/server";
import { isSessionValid, SESSION_COOKIE } from "./session";
import { middleware } from "../middleware";

// Fixture tokens are built at runtime; no credential literals in the repo.
function fixtureToken(expSeconds: number): string {
  const encode = (value: object) =>
    Buffer.from(JSON.stringify(value)).toString("base64url");
  return `${encode({ alg: "none" })}.${encode({ exp: expSeconds })}.fixture`;
}

describe("session validity", () => {
  const now = 1_800_000_000;
  it("accepts a token that has not expired", () => {
    expect(isSessionValid(fixtureToken(now + 3600), now)).toBe(true);
  });
  it("rejects expired, missing and malformed tokens", () => {
    expect(isSessionValid(fixtureToken(now - 1), now)).toBe(false);
    expect(isSessionValid(undefined, now)).toBe(false);
    expect(isSessionValid("", now)).toBe(false);
  });
});

describe("middleware redirect", () => {
  it("redirects to login without a session cookie", () => {
    const response = middleware(new NextRequest("http://localhost/"));
    expect(response.status).toBe(307);
    expect(response.headers.get("location")).toContain("/login");
  });

  it("redirects to login with an expired cookie and clears it", () => {
    const request = new NextRequest("http://localhost/aprovacoes", {
      headers: { cookie: `${SESSION_COOKIE}=${fixtureToken(1)}` },
    });
    const response = middleware(request);
    expect(response.status).toBe(307);
    expect(response.headers.get("location")).toContain("/login");
    expect(response.headers.get("set-cookie") ?? "").toContain(SESSION_COOKIE);
  });

  it("lets a valid session through", () => {
    const exp = Math.floor(Date.now() / 1000) + 3600;
    const request = new NextRequest("http://localhost/", {
      headers: { cookie: `${SESSION_COOKIE}=${fixtureToken(exp)}` },
    });
    const response = middleware(request);
    expect(response.headers.get("location")).toBeNull();
  });
});
