import { redirect } from "next/navigation";
import { ApiError, type Overview } from "@/lib/api";
import { apiFetch } from "@/lib/server-api";
import KpiCards from "@/components/KpiCards";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  let overview: Overview | null = null;
  let failed = false;
  try {
    overview = await apiFetch<Overview>("/dashboard/overview");
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) redirect("/login");
    failed = true;
  }
  return (
    <>
      <h1>Como está a corretora hoje</h1>
      <p className="muted">Carteira, sinistros, aprovações, comissões e o agente em um olhar.</p>
      {failed || !overview ? (
        <div className="state-box" role="alert">
          <p>Não foi possível carregar os indicadores agora.</p>
          <p>Verifique a conexão com o servidor e recarregue a página.</p>
        </div>
      ) : (
        <KpiCards overview={overview} />
      )}
    </>
  );
}
