"use client";

import { Pencil, Plus, Trash2, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { ProjectSummary } from "@/types/project";
import { cn } from "@/lib/utils";

interface ProjectSidebarProps {
  isOpen: boolean;
  onClose: () => void;
  ownedProjects: ProjectSummary[];
  sharedProjects: ProjectSummary[];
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
  onRename: (project: ProjectSummary) => void;
  onDelete: (project: ProjectSummary) => void;
}

function ProjectList({
  projects,
  emptyMessage,
  canManage,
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
      <ul className="space-y-1 pt-2">
        {projects.map((project) => (
          <ProjectItem
            key={project.id}
            project={project}
            canManage={canManage}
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
  onRename: (project: ProjectSummary) => void;
  onDelete: (project: ProjectSummary) => void;
}

function ProjectItem({
  project,
  canManage,
  onRename,
  onDelete,
}: ProjectItemProps) {
  return (
    <li className="group flex items-center justify-between gap-2 rounded-xl px-3 py-2 hover:bg-subtle">
      <span className="truncate text-sm text-copy-primary">{project.name}</span>
      {canManage ? (
        <div className="flex shrink-0 items-center gap-1">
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
  isOpen,
  onClose,
  ownedProjects,
  sharedProjects,
  onCreate,
  onRename,
  onDelete,
}: ProjectSidebarProps) {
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
        <div className="flex h-14 shrink-0 items-center justify-between border-b border-surface-border px-4">
          <h2 className="text-sm font-semibold text-copy-primary">Projects</h2>
          <Button
            variant="ghost"
            size="icon"
            onClick={onClose}
            aria-label="Close sidebar"
            className="text-copy-muted hover:bg-subtle hover:text-copy-primary"
          >
            <X className="h-5 w-5" />
          </Button>
        </div>

        <Tabs
          defaultValue="my-projects"
          className="min-h-0 flex-1 flex-col gap-0 px-3 pt-3"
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
              onRename={onRename}
              onDelete={onDelete}
            />
          </TabsContent>
        </Tabs>

        <div className="shrink-0 border-t border-surface-border p-4">
          <Button className="w-full" onClick={onCreate}>
            <Plus className="h-4 w-4" />
            New Project
          </Button>
        </div>
      </aside>
    </>
  );
}
