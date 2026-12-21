// src/routes/design-system/ui.tsx

import { DsDocsPage } from "@/features/design-system-docs/components/ds-docs.page";
import type { DsDocsSearchParams } from "@/features/design-system-docs/types/ds-docs-navs.type";
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/design-system/ui")({
  validateSearch: (search: Record<string, unknown>): DsDocsSearchParams =>
    search as DsDocsSearchParams,
  component: RouteComponent,
});

function RouteComponent() {
  return <DsDocsPage />;
}
