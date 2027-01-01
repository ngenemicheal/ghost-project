"use client";

import { Sparkles } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface AiSidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

/**
 * Placeholder for the AI Copilot panel. It floats over the right edge of the
 * canvas as a rounded, translucent, shadowed card that slides fully off-screen
 * when closed. The toggle that reveals it is wired up; the actual chat surface
 * is built out in a later unit.
 */
export function AiSidebar({ isOpen, onClose }: AiSidebarProps) {
  return (
    <aside
      aria-label="AI Copilot"
      aria-hidden={!isOpen}
      inert={!isOpen}
      className={cn(
        "absolute inset-y-0 right-0 z-40 w-96 p-3 transition-transform duration-200 ease-out",
        isOpen ? "translate-x-0" : "translate-x-full",
      )}
    >
      <div className="flex h-full flex-col gap-3 overflow-hidden rounded-2xl border border-surface-border bg-surface/95 p-4 shadow-xl backdrop-blur-md">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h2 className="text-sm font-semibold text-copy-primary">
              AI Copilot
            </h2>
            <p className="text-xs text-copy-muted">Placeholder panel</p>
          </div>
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={onClose}
            aria-label="Hide AI Copilot"
            className="text-copy-muted hover:bg-subtle hover:text-copy-primary"
          >
            <Sparkles className="h-4 w-4" />
          </Button>
        </div>

        <div className="rounded-xl border border-surface-border bg-elevated p-4">
          <div className="flex gap-3">
            <div className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-surface-border bg-surface">
              <Sparkles className="h-4 w-4 text-ai-text" />
            </div>
            <div>
              <p className="text-sm font-medium text-copy-primary">
                Chat surface pending
              </p>
              <p className="mt-0.5 text-xs text-copy-muted">
                The toggle is wired. Messaging and generation are intentionally
                out of scope here.
              </p>
            </div>
          </div>
        </div>

        <div className="mt-auto rounded-xl border border-surface-border bg-elevated p-4">
          <p className="text-[0.7rem] font-semibold tracking-[0.15em] text-copy-faint">
            FUTURE HOOKS
          </p>
          <p className="mt-1.5 text-xs text-copy-muted">
            Prompt composer, run status, and architecture guidance will attach
            to this sidebar.
          </p>
        </div>
      </div>
    </aside>
  );
}
