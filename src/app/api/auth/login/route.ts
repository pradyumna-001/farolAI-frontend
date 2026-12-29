import { NextResponse } from "next/server";
import { apiBaseUrl } from "@/lib/api";
import { SESSION_COOKIE, tokenExpiry } from "@/lib/session";

interface LoginBody {
  email?: unknown;
  password?: unknown;
}

export async function POST(request: Request) {
  let body: LoginBody;
  try {
    body = (await request.json()) as LoginBody;
  } catch {
    return NextResponse.json({ error: "Requisição inválida." }, { status: 400 });
  }
  if (typeof body.email !== "string" || typeof body.password !== "string" ||
      !body.email.trim() || !body.password) {
    return NextResponse.json({ error: "Informe e-mail e senha." }, { status: 400 });
  }

  let backend: Response;
  try {
    backend = await fetch(`${apiBaseUrl()}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: body.email.trim(), password: body.password }),
      cache: "no-store",
    });
  } catch {
    return NextResponse.json(
      { error: "Não foi possível falar com o servidor. Tente novamente." },
      { status: 502 },
    );
  }

  if (backend.status === 401) {
    // Wrong password: error only, no cookie is set.
    return NextResponse.json({ error: "E-mail ou senha inválidos." }, { status: 401 });
  }
  if (!backend.ok) {
    return NextResponse.json(
      { error: "Não foi possível entrar agora. Tente novamente." },
      { status: 502 },
    );
  }

  const data = (await backend.json()) as { access_token?: unknown };
  if (typeof data.access_token !== "string" || !data.access_token) {
    return NextResponse.json(
      { error: "Resposta inesperada do servidor." },
      { status: 502 },
    );
  }

  const exp = tokenExpiry(data.access_token);
  const maxAge = exp ? Math.max(0, exp - Math.floor(Date.now() / 1000)) : 8 * 60 * 60;
  const response = NextResponse.json({ ok: true });
  response.cookies.set(SESSION_COOKIE, data.access_token, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    secure: process.env.NODE_ENV === "production",
    maxAge,
  });
  return response;
}
