import { redirect } from "next/navigation";
import { ApiError, type Claim, type ListEnvelope } from "@/lib/api";
import { apiFetch } from "@/lib/server-api";
import ClaimsView, { CLAIM_STAGE_FILTERS } from "@/components/ClaimsView";

export const dynamic = "force-dynamic";

export default async function ClaimsPage({
  searchParams,
}: {
  searchParams: Promise<{ estagio?: string; id?: string }>;
}) {
  const params = await searchParams;
  const stage = CLAIM_STAGE_FILTERS.some((filter) => filter.value === params.estagio)
    ? (params.estagio as string)
    : "active";
  let claims: Claim[] = [];
  let total = 0;
  let failed = false;
  try {
    const page = await apiFetch<ListEnvelope<Claim>>(
      `/dashboard/claims?stage=${stage}&limit=50`,
    );
    claims = page.items;
    total = page.total;
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) redirect("/login");
    failed = true;
  }
  const selected =
    claims.find((claim) => claim.id === params.id) ??
    (stage === "active"
      ? (claims.find((claim) => claim.stage === "escalated") ?? claims[0] ?? null)
      : (claims[0] ?? null));
  return (
    <>
      <h1>Sinistros</h1>
      <p className="muted">O que está ativo, o que escalou para você e o estado de cada um.</p>
      {failed ? (
        <div className="state-box" role="alert">
          <p>Não foi possível carregar os sinistros agora. Recarregue a página.</p>
        </div>
      ) : (
        <ClaimsView claims={claims} total={total} stage={stage} selected={selected} />
      )}
    </>
  );
}
