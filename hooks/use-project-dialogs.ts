"use client";

import { useState } from "react";

import { mockProjects, type Project } from "@/lib/mock-projects";
import { slugify } from "@/lib/slug";

type DialogState =
  | { type: "closed" }
  | { type: "create" }
  | { type: "rename"; project: Project }
  | { type: "delete"; project: Project };

const CLOSED: DialogState = { type: "closed" };

/**
 * Owns project list (mock data only), dialog state, form state and loading
 * state for the create / rename / delete project dialogs.
 */
export function useProjectDialogs() {
  const [projects, setProjects] = useState<Project[]>(mockProjects);
  const [dialog, setDialog] = useState<DialogState>(CLOSED);
  const [name, setName] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const slug = slugify(name);
  const trimmedName = name.trim();

  function openCreate() {
    setName("");
    setDialog({ type: "create" });
  }

  function openRename(project: Project) {
    setName(project.name);
    setDialog({ type: "rename", project });
  }

  function openDelete(project: Project) {
    setDialog({ type: "delete", project });
  }

  function close() {
    if (isLoading) return;
    setDialog(CLOSED);
  }

  async function submit() {
    if (isLoading) return;
    if (dialog.type === "closed") return;
    if (dialog.type !== "delete" && (!trimmedName || !slug)) return;

    setIsLoading(true);
    try {
      if (dialog.type === "create") {
        const project: Project = {
          id: crypto.randomUUID(),
          name: trimmedName,
          slug,
          isOwner: true,
        };
        setProjects((current) => [project, ...current]);
      } else if (dialog.type === "rename") {
        const { id } = dialog.project;
        setProjects((current) =>
          current.map((p) =>
            p.id === id ? { ...p, name: trimmedName, slug } : p,
          ),
        );
      } else {
        const { id } = dialog.project;
        setProjects((current) => current.filter((p) => p.id !== id));
      }
      setDialog(CLOSED);
    } finally {
      setIsLoading(false);
    }
  }

  return {
    projects,
    dialog,
    name,
    setName,
    slug,
    isLoading,
    canSubmit: trimmedName.length > 0 && slug.length > 0,
    openCreate,
    openRename,
    openDelete,
    close,
    submit,
  };
}
