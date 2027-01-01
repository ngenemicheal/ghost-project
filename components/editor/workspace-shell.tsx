"use client";

import { LayoutTemplate, Share2, Sparkles } from "lucide-react";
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
 * Full-viewport editor workspace. The shared canvas fills the entire area below
 * the navbar edge-to-edge, and the Projects and AI Copilot panels float over it
 * as translucent, shadowed overlays that slide fully off-screen when collapsed.
 * Both panels are toggled from the navbar.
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
  const [isStarterTemplatesOpen, setIsStarterTemplatesOpen] = useState(false);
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
              variant="outline"
              size="sm"
              onClick={() => setIsStarterTemplatesOpen(true)}
              aria-label="Starter templates"
              className="gap-1.5 rounded-full bg-transparent text-copy-muted hover:text-copy-primary"
            >
              <LayoutTemplate className="h-4 w-4" />
              Templates
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={share.open}
              aria-label="Share project"
              className="gap-1.5 rounded-full bg-transparent text-copy-muted hover:text-copy-primary"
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

      <div className="relative min-h-0 flex-1 overflow-hidden">
        <main className="absolute inset-0">
          <CanvasRoom
            roomId={activeRoomId}
            isStarterTemplatesOpen={isStarterTemplatesOpen}
            onStarterTemplatesOpenChange={setIsStarterTemplatesOpen}
          />
        </main>

        <ProjectSidebar
          variant="panel"
          isOpen={isSidebarOpen}
          onClose={() => setIsSidebarOpen(false)}
          activeRoomId={activeRoomId}
          ownedProjects={ownedProjects}
          sharedProjects={sharedProjects}
          onCreate={projectActions.openCreate}
          onRename={projectActions.openRename}
          onDelete={projectActions.openDelete}
        />

        <AiSidebar
          isOpen={isAiSidebarOpen}
          onClose={() => setIsAiSidebarOpen(false)}
        />
      </div>

      <ProjectDialogs state={projectActions} />
      <ShareDialog state={share} projectId={project.id} role={role} />
    </div>
  );
}
