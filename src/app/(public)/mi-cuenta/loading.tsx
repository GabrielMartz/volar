export default function Loading() {
  return (
    <div className="flex flex-col gap-3" aria-busy="true">
      <p className="sr-only" role="status">
        Cargando…
      </p>
      <div className="h-8 w-48 animate-pulse rounded bg-volar-line" />
      {Array.from({ length: 3 }, (_, i) => (
        <div key={i} className="h-28 animate-pulse rounded-2xl bg-white shadow-card" />
      ))}
    </div>
  );
}
