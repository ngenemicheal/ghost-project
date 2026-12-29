import { Lock } from "lucide-react";
import Link from "next/link";

import { Button } from "@/components/ui/button";

/**
 * Shown when a project workspace cannot be opened — either because the project
 * does not exist or because the signed-in user is neither its owner nor a
 * collaborator. Rendered by the workspace route as a server component.
 */
export function AccessDenied() {
  return (
    <div className="flex h-screen flex-col items-center justify-center gap-5 bg-base px-6 text-center">
      <div className="flex size-12 items-center justify-center rounded-2xl border border-surface-border bg-surface">
        <Lock className="h-5 w-5 text-copy-muted" />
      </div>
      <div className="space-y-1">
        <h1 className="text-lg font-semibold text-copy-primary">
          You don&apos;t have access to this project
        </h1>
        <p className="max-w-sm text-sm text-copy-muted">
          It may not exist, or you may not be an owner or collaborator.
        </p>
      </div>
      <Button asChild>
        <Link href="/editor">Back to editor</Link>
      </Button>
    </div>
  );
}
