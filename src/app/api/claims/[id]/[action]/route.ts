import { NextResponse } from "next/server";
import { ApiError, type Claim } from "@/lib/api";
import { apiFetch } from "@/lib/server-api";

// Relay/close live in the backend admin API; the JWT stays server-side.
export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string; action: string }> },
) {
  const { id, action } = await params;
  if (action !== "relay" && action !== "close") {
    return NextResponse.json({ error: "Ação inválida." }, { status: 404 });
  }
  const body = (await request.json().catch(() => ({}))) as { message?: unknown };
  const message =
    typeof body.message === "string" ? body.message.trim().slice(0, 2000) : "";
  if (action === "relay" && message.length === 0) {
    return NextResponse.json(
      { error: "Escreva a atualização antes de enviar." },
      { status: 422 },
    );
  }
  try {
    const data = await apiFetch<Claim>(
      `/admin/claims/${encodeURIComponent(id)}/${action}`,
      {
        method: "POST",
        body: JSON.stringify(action === "relay" ? { message } : {}),
      },
    );
    return NextResponse.json(data);
  } catch (error) {
    const status = error instanceof ApiError ? error.status : 502;
    const text =
      status === 409
        ? "Este sinistro já foi encerrado."
        : status === 404
          ? "Sinistro não encontrado."
          : "Não foi possível concluir a ação.";
    return NextResponse.json({ error: text }, { status });
  }
}
