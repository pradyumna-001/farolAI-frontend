import { NextResponse } from "next/server";
import { ApiError, type Approval, type ListEnvelope } from "@/lib/api";
import { apiFetch } from "@/lib/server-api";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const query = new URLSearchParams();
  for (const key of ["status", "kind", "limit", "offset"]) {
    const value = searchParams.get(key);
    if (value) query.set(key, value);
  }
  try {
    const data = await apiFetch<ListEnvelope<Approval>>(
      `/dashboard/approvals?${query.toString()}`,
    );
    return NextResponse.json(data);
  } catch (error) {
    const status = error instanceof ApiError ? error.status : 502;
    return NextResponse.json({ error: "Não foi possível carregar a fila." }, { status });
  }
}
