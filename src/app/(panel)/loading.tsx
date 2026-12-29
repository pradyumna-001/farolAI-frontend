export default function Loading() {
  return (
    <>
      <h1>Como está a corretora hoje</h1>
      <p className="muted">Carregando indicadores…</p>
      <div className="kpi-grid" aria-busy="true">
        {[0, 1, 2, 3, 4, 5].map((index) => (
          <div key={index} className="skeleton" />
        ))}
      </div>
    </>
  );
}
