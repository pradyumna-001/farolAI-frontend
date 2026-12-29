import { redirect } from "next/navigation";
import { ApiError, type DashboardClient, type ListEnvelope } from "@/lib/api";
import { apiFetch } from "@/lib/server-api";
import { ClientsList } from "@/components/ClientsView";

export const dynamic = "force-dynamic";

const LIMIT = 25;

export default async function ClientsPage({
  searchParams,
}: {
  searchParams: Promise<{ busca?: string; offset?: string }>;
}) {
  const params = await searchParams;
  const search = (params.busca ?? "").trim().slice(0, 120);
  const offset = Math.max(0, Number.parseInt(params.offset ?? "0", 10) || 0);
  let clients: DashboardClient[] = [];
  let total = 0;
  let failed = false;
  try {
    const query = new URLSearchParams({ limit: String(LIMIT), offset: String(offset) });
    if (search) query.set("search", search);
    const page = await apiFetch<ListEnvelope<DashboardClient>>(
      `/dashboard/clients?${query.toString()}`,
    );
    clients = page.items;
    total = page.total;
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) redirect("/login");
    failed = true;
  }
  return (
    <>
      <h1>Carteira</h1>
      <p className="muted">Quem você atende, com apólices, sinistros e última conversa.</p>
      {failed ? (
        <div className="state-box" role="alert">
          <p>Não foi possível carregar a carteira agora. Recarregue a página.</p>
        </div>
      ) : (
        <ClientsList
          clients={clients}
          total={total}
          search={search}
          offset={offset}
          limit={LIMIT}
        />
      )}
    </>
  );
}
