import { redirect } from "next/navigation";
import { ApiError, type Commissions } from "@/lib/api";
import { apiFetch } from "@/lib/server-api";
import CommissionsView from "@/components/CommissionsView";

export const dynamic = "force-dynamic";

function validCompetence(value: string | undefined): string | null {
  if (!value) return null;
  return /^\d{4}-(0[1-9]|1[0-2])$/.test(value) ? value : null;
}

export default async function CommissionsPage({
  searchParams,
}: {
  searchParams: Promise<{ competencia?: string }>;
}) {
  const params = await searchParams;
  const competence = validCompetence(params.competencia);
  let data: Commissions | null = null;
  let failed = false;
  try {
    const query = competence ? `?competence=${competence}&limit=50` : "?limit=50";
    data = await apiFetch<Commissions>(`/dashboard/commissions${query}`);
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) redirect("/login");
    failed = true;
  }
  return (
    <>
      <h1>Comissões</h1>
      <p className="muted">Totais por seguradora e divergências do extrato no período.</p>
      <form className="filter-bar" method="get">
        <label>
          Período
          <input
            type="month"
            name="competencia"
            defaultValue={data?.competence ?? competence ?? ""}
          />
        </label>
        <button type="submit" className="btn-ghost">
          Filtrar
        </button>
      </form>
      {failed || !data ? (
        <div className="state-box" role="alert">
          <p>Não foi possível carregar as comissões agora. Recarregue a página.</p>
        </div>
      ) : (
        <CommissionsView data={data} />
      )}
    </>
  );
}
