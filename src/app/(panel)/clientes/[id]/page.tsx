import Link from "next/link";
import { redirect } from "next/navigation";
import { ApiError, type ClientFile } from "@/lib/api";
import { apiFetch } from "@/lib/server-api";
import { ClientRecord } from "@/components/ClientsView";

export const dynamic = "force-dynamic";

export default async function ClientRecordPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  let file: ClientFile | null = null;
  let notFound = false;
  let failed = false;
  try {
    file = await apiFetch<ClientFile>(
      `/dashboard/clients/${encodeURIComponent(id)}?sublimit=50`,
    );
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) redirect("/login");
    if (error instanceof ApiError && error.status === 404) notFound = true;
    else failed = true;
  }
  if (notFound) {
    return (
      <>
        <h1>Cliente não encontrado</h1>
        <p className="muted">Este cliente não está na sua carteira.</p>
        <p>
          <Link href="/clientes">← Voltar para a carteira</Link>
        </p>
      </>
    );
  }
  if (failed || !file) {
    return (
      <div className="state-box" role="alert">
        <p>Não foi possível carregar a ficha agora. Recarregue a página.</p>
      </div>
    );
  }
  return <ClientRecord file={file} />;
}
