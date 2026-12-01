import { cn } from "@/lib/cn";

export function CardSkeleton() {
  return (
    <div className="overflow-hidden rounded-2xl bg-white shadow-card">
      <div className="aspect-[4/3] animate-pulse bg-volar-mist" />
      <div className="space-y-3 p-5">
        <div className="h-3 w-1/3 animate-pulse rounded bg-volar-line" />
        <div className="h-5 w-3/4 animate-pulse rounded bg-volar-line" />
        <div className="h-3 w-full animate-pulse rounded bg-volar-mist" />
        <div className="h-3 w-5/6 animate-pulse rounded bg-volar-mist" />
      </div>
    </div>
  );
}

export function CardGridSkeleton({ count = 6, className }: { count?: number; className?: string }) {
  return (
    <div className={cn("grid gap-6 sm:grid-cols-2 lg:grid-cols-3", className)}>
      {Array.from({ length: count }, (_, i) => (
        <CardSkeleton key={i} />
      ))}
    </div>
  );
}
