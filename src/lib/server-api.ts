import { cookies } from "next/headers";
import { ApiError, apiBaseUrl } from "./api";
import { SESSION_COOKIE } from "./session";

/** Server-side API call carrying the session JWT as a Bearer token. */
export async function apiFetch<T>(path: string, init: RequestInit = {}): Promise<T> {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) throw new ApiError(401, "missing session");
  const response = await fetch(`${apiBaseUrl()}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
      ...(init.headers ?? {}),
    },
    cache: "no-store",
  });
  if (!response.ok) {
    throw new ApiError(response.status, `backend answered ${response.status}`);
  }
  return (await response.json()) as T;
}
