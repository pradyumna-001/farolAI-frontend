import { NextResponse } from "next/server";
import { ApiError, type Approval } from "@/lib/api";
import { apiFetch } from "@/lib/server-api";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string; action: string }> },
) {
  const { id, action } = await params;
  if (action !== "approve" && action !== "reject") {
    return NextResponse.json({ error: "Ação inválida." }, { status: 404 });
  }
  const body = (await request.json().catch(() => ({}))) as { note?: unknown };
  const note = typeof body.note === "string" && body.note.trim() ? body.note.trim() : undefined;
  try {
    const data = await apiFetch<Approval>(
      `/dashboard/approvals/${encodeURIComponent(id)}/${action}`,
      { method: "POST", body: JSON.stringify(note ? { note } : {}) },
    );
    return NextResponse.json(data);
  } catch (error) {
    const status = error instanceof ApiError ? error.status : 502;
    const message =
      status === 409
        ? "Esta solicitação já foi decidida ou expirou."
        : "Não foi possível registrar a decisão.";
    return NextResponse.json({ error: message }, { status });
  }
}
