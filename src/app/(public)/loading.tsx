import { Container } from "@/components/ui/container";
import { CardGridSkeleton } from "@/components/ui/skeletons";

export default function Loading() {
  return (
    <Container className="py-12" aria-busy="true">
      <p className="sr-only" role="status">
        Cargando…
      </p>
      <div className="h-4 w-32 animate-pulse rounded bg-volar-line" />
      <div className="mt-3 h-9 w-2/3 max-w-md animate-pulse rounded bg-volar-line" />
      <CardGridSkeleton className="mt-10" />
    </Container>
  );
}
