"use client";

import { Pencil, Plus, Trash2, X } from "lucide-react";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { ProjectSummary } from "@/types/project";
import { cn } from "@/lib/utils";

interface ProjectSidebarProps {
  /**
   * `panel` floats the sidebar over the workspace canvas as a translucent
   * overlay that slides off-screen when closed; `overlay` keeps the legacy
   * slide-in drawer used on the editor home.
   */
  variant?: "panel" | "overlay";
  isOpen: boolean;
  onClose: () => void;
  ownedProjects: ProjectSummary[];
  sharedProjects: ProjectSummary[];
  activeRoomId?: string;
  onCreate: () => void;
  onRename: (project: ProjectSummary) => void;
  onDelete: (project: ProjectSummary) => void;
}

interface EmptyStateProps {
  message: string;
}

function EmptyState({ message }: EmptyStateProps) {
  return <p className="text-sm text-copy-muted">{message}</p>;
}

interface ProjectListProps {
  projects: ProjectSummary[];
  emptyMessage: string;
  canManage: boolean;
  activeRoomId?: string;
  onRename: (project: ProjectSummary) => void;
  onDelete: (project: ProjectSummary) => void;
}

function ProjectList({
  projects,
  emptyMessage,
  canManage,
  activeRoomId,
  onRename,
  onDelete,
}: ProjectListProps) {
  if (projects.length === 0) {
    return (
      <div className="flex flex-1 items-center justify-center">
        <EmptyState message={emptyMessage} />
      </div>
    );
  }
  return (
    <ScrollArea className="min-h-0 flex-1">
      <ul className="space-y-0.5 py-2">
        {projects.map((project) => (
          <ProjectItem
            key={project.id}
            project={project}
            canManage={canManage}
            isActive={project.id === activeRoomId}
            onRename={onRename}
            onDelete={onDelete}
          />
        ))}
      </ul>
    </ScrollArea>
  );
}

interface ProjectItemProps {
  project: ProjectSummary;
  canManage: boolean;
  isActive: boolean;
  onRename: (project: ProjectSummary) => void;
  onDelete: (project: ProjectSummary) => void;
}

function ProjectItem({
  project,
  canManage,
  isActive,
  onRename,
  onDelete,
}: ProjectItemProps) {
  return (
    <li className="group flex items-center gap-1">
      <Link
        href={`/editor/${project.id}`}
        aria-current={isActive ? "page" : undefined}
        className={cn(
          "flex min-w-0 flex-1 items-center gap-2.5 rounded-xl px-3 py-2 text-sm transition-colors",
          isActive
            ? "bg-accent-dim text-brand"
            : "text-copy-primary hover:bg-subtle",
        )}
      >
        <span
          aria-hidden
          className={cn(
            "size-1.5 shrink-0 rounded-full",
            isActive ? "bg-brand" : "bg-copy-faint",
          )}
        />
        <span className="truncate">{project.name}</span>
      </Link>
      {canManage ? (
        <div className="flex shrink-0 items-center gap-0.5 pr-1 opacity-0 transition-opacity group-hover:opacity-100 group-focus-within:opacity-100">
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={() => onRename(project)}
            aria-label={`Rename ${project.name}`}
            className="text-copy-muted hover:bg-elevated hover:text-copy-primary"
          >
            <Pencil className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={() => onDelete(project)}
            aria-label={`Delete ${project.name}`}
            className="text-copy-muted hover:bg-elevated hover:text-state-error"
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      ) : null}
    </li>
  );
}

export function ProjectSidebar({
  variant = "overlay",
  isOpen,
  onClose,
  ownedProjects,
  sharedProjects,
  activeRoomId,
  onCreate,
  onRename,
  onDelete,
}: ProjectSidebarProps) {
  // Open the tab that matches where the active project came from, so a shared
  // project lands on "Shared" and an owned one on "My Projects". Keying the
  // tabs by the active room re-applies this on every project navigation.
  const defaultTab =
    activeRoomId && sharedProjects.some((project) => project.id === activeRoomId)
      ? "shared"
      : "my-projects";

  const content = (
    <>
      <div className="flex h-12 shrink-0 items-center justify-between px-4">
        <h2 className="text-sm font-semibold text-copy-primary">Projects</h2>
        <Button
          variant="ghost"
          size="icon-sm"
          onClick={onClose}
          aria-label="Close sidebar"
          className="text-copy-muted hover:bg-subtle hover:text-copy-primary"
        >
          <X className="h-4 w-4" />
        </Button>
      </div>

      <Tabs
        key={activeRoomId ?? "no-active-project"}
        defaultValue={defaultTab}
        className="min-h-0 flex-1 flex-col gap-0 px-3"
      >
        <TabsList className="h-9 w-full rounded-xl bg-base p-1">
          <TabsTrigger
            value="my-projects"
            className="rounded-lg text-copy-muted data-[state=active]:bg-subtle data-[state=active]:text-copy-primary"
          >
            My Projects
          </TabsTrigger>
          <TabsTrigger
            value="shared"
            className="rounded-lg text-copy-muted data-[state=active]:bg-subtle data-[state=active]:text-copy-primary"
          >
            Shared
          </TabsTrigger>
        </TabsList>
        <TabsContent
          value="my-projects"
          className="data-[state=active]:flex data-[state=active]:flex-col"
        >
          <ProjectList
            projects={ownedProjects}
            emptyMessage="No projects yet."
            canManage
            activeRoomId={activeRoomId}
            onRename={onRename}
            onDelete={onDelete}
          />
        </TabsContent>
        <TabsContent
          value="shared"
          className="data-[state=active]:flex data-[state=active]:flex-col"
        >
          <ProjectList
            projects={sharedProjects}
            emptyMessage="No shared projects yet."
            canManage={false}
            activeRoomId={activeRoomId}
            onRename={onRename}
            onDelete={onDelete}
          />
        </TabsContent>
      </Tabs>

      <div className="shrink-0 p-3">
        <Button className="w-full" onClick={onCreate}>
          <Plus className="h-4 w-4" />
          New Project
        </Button>
      </div>
    </>
  );

  if (variant === "panel") {
    return (
      <aside
        aria-label="Projects"
        aria-hidden={!isOpen}
        inert={!isOpen}
        className={cn(
          "absolute inset-y-0 left-0 z-40 w-80 p-3 transition-transform duration-200 ease-out",
          isOpen ? "translate-x-0" : "-translate-x-full",
        )}
      >
        <div className="flex h-full flex-col overflow-hidden rounded-2xl border border-surface-border bg-surface/95 shadow-xl backdrop-blur-md">
          {content}
        </div>
      </aside>
    );
  }

  return (
    <>
      {isOpen ? (
        <div
          aria-hidden
          onClick={onClose}
          className="absolute inset-0 z-30 bg-base/70 md:hidden"
        />
      ) : null}
      <aside
        aria-label="Projects"
        aria-hidden={!isOpen}
        inert={!isOpen}
        className={cn(
          "absolute inset-y-0 left-0 z-40 flex w-80 flex-col border-r border-surface-border bg-surface transition-transform duration-200 ease-out",
          isOpen ? "translate-x-0" : "-translate-x-full",
        )}
      >
        {content}
      </aside>
    </>
  );
}
