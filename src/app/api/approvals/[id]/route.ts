import { NextResponse } from "next/server";
import { ApiError, type ApprovalDetail } from "@/lib/api";
import { apiFetch } from "@/lib/server-api";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  try {
    const data = await apiFetch<ApprovalDetail>(
      `/dashboard/approvals/${encodeURIComponent(id)}`,
    );
    return NextResponse.json(data);
  } catch (error) {
    const status = error instanceof ApiError ? error.status : 502;
    return NextResponse.json({ error: "Aprovação não encontrada." }, { status });
  }
}
