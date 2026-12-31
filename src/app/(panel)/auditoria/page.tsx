import { redirect } from "next/navigation";
import { ApiError, type AuditPage } from "@/lib/api";
import { auditBackendQuery, sanitizeAuditFilters } from "@/lib/audit-filters";
import { apiFetch } from "@/lib/server-api";
import AuditView from "@/components/AuditView";

export const dynamic = "force-dynamic";

const PAGE_LIMIT = 50;

export default async function AuditPageRoute({
  searchParams,
}: {
  searchParams: Promise<{
    action?: string;
    entity_type?: string;
    actor_type?: string;
    date_from?: string;
    date_to?: string;
    offset?: string;
  }>;
}) {
  const params = await searchParams;
  const filters = sanitizeAuditFilters(params);
  const parsedOffset = Number.parseInt(params.offset ?? "0", 10);
  const offset = Number.isFinite(parsedOffset) && parsedOffset > 0 ? parsedOffset : 0;
  let page: AuditPage | null = null;
  let failed = false;
  try {
    const query = auditBackendQuery(filters, { limit: PAGE_LIMIT, offset });
    page = await apiFetch<AuditPage>(`/dashboard/audit?${query}`);
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) redirect("/login");
    failed = true;
  }
  return (
    <>
      <h1>Auditoria</h1>
      <p className="muted">
        Quem fez o quê e quando: decisões, execuções e exportações, com exportação em
        CSV para a fiscalização.
      </p>
      {failed || !page ? (
        <div className="state-box" role="alert">
          <p>Não foi possível carregar a auditoria agora. Recarregue a página.</p>
        </div>
      ) : (
        <AuditView page={page} filters={filters} />
      )}
    </>
  );
}
