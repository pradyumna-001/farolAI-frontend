import { redirect } from "next/navigation";
import { ApiError, type Settings } from "@/lib/api";
import { apiFetch } from "@/lib/server-api";
import SettingsView from "@/components/SettingsView";

export const dynamic = "force-dynamic";

export default async function SettingsPage() {
  let settings: Settings | null = null;
  let failed = false;
  try {
    settings = await apiFetch<Settings>("/dashboard/settings");
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) redirect("/login");
    failed = true;
  }
  return (
    <>
      <h1>Configurações</h1>
      <p className="muted">
        Perfil da corretora, estado das integrações e equipe. Credenciais nunca são
        exibidas aqui.
      </p>
      {failed || !settings ? (
        <div className="state-box" role="alert">
          <p>Não foi possível carregar as configurações agora. Recarregue a página.</p>
        </div>
      ) : (
        <SettingsView settings={settings} />
      )}
    </>
  );
}
