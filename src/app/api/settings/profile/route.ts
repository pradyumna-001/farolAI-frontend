import { NextResponse } from "next/server";
import { ApiError, type Tenant } from "@/lib/api";
import { apiFetch } from "@/lib/server-api";

// Brokerage profile rename; the JWT stays server-side.
export async function PATCH(request: Request) {
  const body = (await request.json().catch(() => ({}))) as { name?: unknown };
  const name = typeof body.name === "string" ? body.name.trim() : "";
  if (name.length === 0 || name.length > 200) {
    return NextResponse.json(
      { error: "O nome da corretora precisa ter entre 1 e 200 caracteres." },
      { status: 422 },
    );
  }
  try {
    const tenant = await apiFetch<Tenant>("/dashboard/settings/profile", {
      method: "PATCH",
      body: JSON.stringify({ name }),
    });
    return NextResponse.json(tenant);
  } catch (error) {
    const status = error instanceof ApiError ? error.status : 502;
    const text =
      status === 401
        ? "Sessão expirada. Entre de novo."
        : status === 422
          ? "O nome da corretora precisa ter entre 1 e 200 caracteres."
          : "Não foi possível salvar o nome da corretora.";
    return NextResponse.json({ error: text }, { status });
  }
}
