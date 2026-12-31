import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { apiBaseUrl } from "@/lib/api";
import { auditBackendQuery, sanitizeAuditFilters } from "@/lib/audit-filters";
import { SESSION_COOKIE } from "@/lib/session";

// CSV export proxy: the backend generates the file, this handler only relays
// it with the session JWT attached server-side. apiFetch parses JSON, so the
// export uses a raw fetch and streams the body back untouched.
export async function GET(request: Request) {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) {
    return NextResponse.json(
      { error: "Sessão expirada. Entre de novo." },
      { status: 401 },
    );
  }
  const { searchParams } = new URL(request.url);
  const filters = sanitizeAuditFilters({
    action: searchParams.get("action") ?? undefined,
    entity_type: searchParams.get("entity_type") ?? undefined,
    actor_type: searchParams.get("actor_type") ?? undefined,
    date_from: searchParams.get("date_from") ?? undefined,
    date_to: searchParams.get("date_to") ?? undefined,
  });
  const query = auditBackendQuery(filters);
  let response: Response;
  try {
    response = await fetch(
      `${apiBaseUrl()}/dashboard/audit/export${query ? `?${query}` : ""}`,
      {
        headers: { Authorization: `Bearer ${token}` },
        cache: "no-store",
      },
    );
  } catch {
    return NextResponse.json(
      { error: "Não foi possível gerar a exportação agora." },
      { status: 502 },
    );
  }
  if (!response.ok) {
    const text =
      response.status === 401
        ? "Sessão expirada. Entre de novo."
        : "Não foi possível gerar a exportação agora.";
    return NextResponse.json({ error: text }, { status: response.status });
  }
  return new NextResponse(response.body, {
    status: 200,
    headers: {
      "Content-Type": response.headers.get("content-type") ?? "text/csv; charset=utf-8",
      "Content-Disposition":
        response.headers.get("content-disposition") ??
        'attachment; filename="auditoria.csv"',
      "X-Audit-Export-Truncated":
        response.headers.get("x-audit-export-truncated") ?? "false",
    },
  });
}
