export default function Loading() {
  return (
    <div aria-busy="true">
      <p className="sr-only" role="status">
        Cargando…
      </p>
      <div className="h-9 w-56 animate-pulse rounded bg-volar-line" />
      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }, (_, i) => (
          <div key={i} className="h-28 animate-pulse rounded-2xl bg-white shadow-card" />
        ))}
      </div>
      <div className="mt-6 h-80 animate-pulse rounded-2xl bg-white shadow-card" />
    </div>
  );
}
