import { redirect } from "next/navigation";
import {
  ApiError,
  type Approval,
  type ListEnvelope,
} from "@/lib/api";
import { apiFetch } from "@/lib/server-api";
import ApprovalsQueue from "@/components/ApprovalsQueue";

export const dynamic = "force-dynamic";

export default async function ApprovalsPage() {
  let pending: Approval[] = [];
  let history: Approval[] = [];
  let failed = false;
  try {
    const [pendingPage, approvedPage, rejectedPage] = await Promise.all([
      apiFetch<ListEnvelope<Approval>>("/dashboard/approvals?status=pending&limit=50"),
      apiFetch<ListEnvelope<Approval>>("/dashboard/approvals?status=approved&limit=20"),
      apiFetch<ListEnvelope<Approval>>("/dashboard/approvals?status=rejected&limit=20"),
    ]);
    pending = pendingPage.items;
    history = [...approvedPage.items, ...rejectedPage.items].sort((a, b) =>
      (b.decided_at ?? b.updated_at).localeCompare(a.decided_at ?? a.updated_at),
    );
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) redirect("/login");
    failed = true;
  }
  return (
    <>
      <h1>Fila de aprovações</h1>
      <p className="muted">
        Ações propostas pelos agentes aguardando a sua decisão.
      </p>
      {failed ? (
        <div className="state-box" role="alert">
          <p>Não foi possível carregar a fila agora. Recarregue a página.</p>
        </div>
      ) : (
        <ApprovalsQueue initialPending={pending} initialHistory={history} />
      )}
    </>
  );
}
