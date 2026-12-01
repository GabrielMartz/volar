"use client";

import { Container } from "@/components/ui/container";
import { ErrorPanel } from "@/components/ui/error-panel";

export default function PublicError({ error, retry }: { error: unknown; retry: () => void }) {
  return (
    <Container>
      <ErrorPanel error={error} retry={retry} />
    </Container>
  );
}
