"use client";

import { ClerkProvider, UserButton } from "@clerk/nextjs";
import { PanelLeftClose, PanelLeftOpen } from "lucide-react";
import { Suspense, type ReactNode } from "react";

import { Button } from "@/components/ui/button";

interface EditorNavbarProps {
  isSidebarOpen: boolean;
  onToggleSidebar: () => void;
  /** Content shown next to the sidebar toggle, e.g. the active project title. */
  leading?: ReactNode;
  /** Right-aligned actions rendered before the user menu. */
  actions?: ReactNode;
}

export function EditorNavbar({
  isSidebarOpen,
  onToggleSidebar,
  leading,
  actions,
}: EditorNavbarProps) {
  const SidebarIcon = isSidebarOpen ? PanelLeftClose : PanelLeftOpen;
  const label = isSidebarOpen ? "Close sidebar" : "Open sidebar";

  return (
    <header className="flex h-14 shrink-0 items-center gap-3 border-b border-surface-border px-3">
      <div className="flex min-w-0 items-center gap-2">
        <Button
          variant="ghost"
          size="icon"
          onClick={onToggleSidebar}
          aria-label={label}
          aria-expanded={isSidebarOpen}
          className="rounded-lg border border-surface-border bg-surface text-copy-muted hover:bg-subtle hover:text-copy-primary"
        >
          <SidebarIcon className="h-4 w-4" />
        </Button>
        {leading}
      </div>
      <div className="flex flex-1 items-center justify-end gap-1">
        {actions}
        <Suspense fallback={<div className="size-8" />}>
          {/* `dynamic` keeps Clerk's auth-aware components in sync under Cache
              Components, avoiding a hydration mismatch on first paint. */}
          <ClerkProvider dynamic>
            <UserButton />
          </ClerkProvider>
        </Suspense>
      </div>
    </header>
  );
}
