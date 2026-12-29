// Session cookie helpers. The JWT itself is issued and verified by the
// backend; the frontend only reads the exp claim to decide redirects.

export const SESSION_COOKIE = "farol_session";

/** Decode the exp claim (seconds since epoch) without verifying the signature. */
export function tokenExpiry(token: string): number | null {
  const parts = token.split(".");
  if (parts.length !== 3) return null;
  try {
    const payload = JSON.parse(
      Buffer.from(parts[1].replace(/-/g, "+").replace(/_/g, "/"), "base64").toString("utf8"),
    ) as { exp?: unknown };
    return typeof payload.exp === "number" ? payload.exp : null;
  } catch {
    return null;
  }
}

export function isSessionValid(
  token: string | undefined | null,
  nowSeconds: number = Math.floor(Date.now() / 1000),
): boolean {
  if (!token || token.split(".").length !== 3) return false;
  const exp = tokenExpiry(token);
  // A token without a readable exp is left for the backend to judge;
  // a readable, past exp is definitively expired.
  return exp === null || exp > nowSeconds;
}
