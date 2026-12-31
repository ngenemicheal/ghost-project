"use client";

import { Share2, Sparkles } from "lucide-react";
import { useState } from "react";

import { AiSidebar } from "@/components/editor/ai-sidebar";
import { CanvasRoom } from "@/components/editor/canvas-wrapper";
import { EditorNavbar } from "@/components/editor/editor-navbar";
import { ProjectDialogs } from "@/components/editor/project-dialogs";
import { ProjectSidebar } from "@/components/editor/project-sidebar";
import { ShareDialog } from "@/components/editor/share-dialog";
import { Button } from "@/components/ui/button";
import { useProjectActions } from "@/hooks/use-project-actions";
import { useShareDialog } from "@/hooks/use-share-dialog";
import type { ProjectRole } from "@/lib/project-access";
import type { ProjectSummary } from "@/types/project";

interface WorkspaceShellProps {
  project: ProjectSummary;
  activeRoomId: string;
  role: ProjectRole;
  ownedProjects: ProjectSummary[];
  sharedProjects: ProjectSummary[];
}

/**
 * Full-viewport editor workspace laid out as a padded "bento" grid: a top
 * navbar, a docked Projects panel on the left, the shared canvas surface in the
 * center, and a docked AI Copilot panel on the right. Both side panels are
 * collapsible from the navbar.
 */
export function WorkspaceShell({
  project,
  activeRoomId,
  role,
  ownedProjects,
  sharedProjects,
}: WorkspaceShellProps) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isAiSidebarOpen, setIsAiSidebarOpen] = useState(true);
  const projectActions = useProjectActions();
  const share = useShareDialog(project.id);

  return (
    <div className="flex h-screen flex-col bg-base">
      <EditorNavbar
        isSidebarOpen={isSidebarOpen}
        onToggleSidebar={() => setIsSidebarOpen((open) => !open)}
        leading={
          <div className="min-w-0">
            <p className="truncate text-sm font-medium text-copy-primary">
              {project.name}
            </p>
            <p className="text-xs text-copy-muted">Workspace</p>
          </div>
        }
        actions={
          <>
            <Button
              variant="ghost"
              size="sm"
              onClick={share.open}
              aria-label="Share project"
              className="gap-1.5 text-copy-muted hover:bg-subtle hover:text-copy-primary"
            >
              <Share2 className="h-4 w-4" />
              Share
            </Button>
            <Button
              variant={isAiSidebarOpen ? "default" : "outline"}
              size="sm"
              onClick={() => setIsAiSidebarOpen((open) => !open)}
              aria-expanded={isAiSidebarOpen}
              aria-label={
                isAiSidebarOpen ? "Hide AI Copilot" : "Show AI Copilot"
              }
              className="gap-1.5 rounded-full"
            >
              <Sparkles className="h-3.5 w-3.5" />
              AI
            </Button>
          </>
        }
      />

      <div className="flex min-h-0 flex-1 gap-3 px-3 pb-3">
        {isSidebarOpen ? (
          <ProjectSidebar
            variant="panel"
            isOpen
            onClose={() => setIsSidebarOpen(false)}
            activeRoomId={activeRoomId}
            ownedProjects={ownedProjects}
            sharedProjects={sharedProjects}
            onCreate={projectActions.openCreate}
            onRename={projectActions.openRename}
            onDelete={projectActions.openDelete}
          />
        ) : null}

        <main className="relative min-w-0 flex-1 overflow-hidden rounded-2xl border border-surface-border bg-surface">
          <CanvasRoom roomId={activeRoomId} />
        </main>

        {isAiSidebarOpen ? (
          <AiSidebar onClose={() => setIsAiSidebarOpen(false)} />
        ) : null}
      </div>

      <ProjectDialogs state={projectActions} />
      <ShareDialog state={share} projectId={project.id} role={role} />
    </div>
  );
}
