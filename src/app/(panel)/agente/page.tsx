import Link from "next/link";
import { redirect } from "next/navigation";
import { ApiError, type AgentStatus } from "@/lib/api";
import { apiFetch } from "@/lib/server-api";
import AgentStatusView from "@/components/AgentStatusView";

export const dynamic = "force-dynamic";

export default async function AgentPage() {
  let status: AgentStatus | null = null;
  let failed = false;
  try {
    status = await apiFetch<AgentStatus>("/dashboard/agent?limit=50");
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) redirect("/login");
    failed = true;
  }
  return (
    <>
      <h1>Agente</h1>
      <p className="muted">
        Canais, conversas, custo de IA e atividade recente.{" "}
        <Link href="/agente">Atualizar</Link>
      </p>
      {failed || !status ? (
        <div className="state-box" role="alert">
          <p>Não foi possível carregar o status do agente agora. Recarregue a página.</p>
        </div>
      ) : (
        <AgentStatusView status={status} />
      )}
    </>
  );
}
