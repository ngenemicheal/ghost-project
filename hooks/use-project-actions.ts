"use client";

import { useParams, useRouter } from "next/navigation";
import { useState } from "react";

import { slugify } from "@/lib/slug";
import type { ProjectSummary } from "@/types/project";

type DialogState =
  | { type: "closed" }
  | { type: "create" }
  | { type: "rename"; project: ProjectSummary }
  | { type: "delete"; project: ProjectSummary };

const CLOSED: DialogState = { type: "closed" };

/** Short, human-readable suffix appended to the room-id preview. */
function createShortSuffix(): string {
  return Math.random().toString(36).slice(2, 7);
}

/**
 * Owns dialog state and project mutations for the editor sidebar and its
 * create / rename / delete dialogs. Talks to the project API and refreshes or
 * navigates the current route on success.
 */
export function useProjectActions() {
  const router = useRouter();
  const params = useParams<{ roomId?: string }>();
  const activeRoomId = params?.roomId;

  const [dialog, setDialog] = useState<DialogState>(CLOSED);
  const [name, setName] = useState("");
  const [suffix, setSuffix] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const slug = slugify(name);
  const roomIdPreview = slug && suffix ? `${slug}-${suffix}` : "";
  const trimmedName = name.trim();

  function openCreate() {
    setName("");
    setSuffix(createShortSuffix());
    setDialog({ type: "create" });
  }

  function openRename(project: ProjectSummary) {
    setName(project.name);
    setDialog({ type: "rename", project });
  }

  function openDelete(project: ProjectSummary) {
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
        const response = await fetch("/api/projects", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name: trimmedName }),
        });
        if (!response.ok) return;
        const { project } = (await response.json()) as {
          project: ProjectSummary;
        };
        setDialog(CLOSED);
        router.push(`/editor/${project.id}`);
        return;
      }

      if (dialog.type === "rename") {
        const response = await fetch(`/api/projects/${dialog.project.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name: trimmedName }),
        });
        if (!response.ok) return;
        setDialog(CLOSED);
        router.refresh();
        return;
      }

      const { project } = dialog;
      const response = await fetch(`/api/projects/${project.id}`, {
        method: "DELETE",
      });
      if (!response.ok) return;
      setDialog(CLOSED);
      if (activeRoomId === project.id) {
        router.push("/editor");
      } else {
        router.refresh();
      }
    } finally {
      setIsLoading(false);
    }
  }

  return {
    dialog,
    name,
    setName,
    roomIdPreview,
    isLoading,
    canSubmit: trimmedName.length > 0 && slug.length > 0,
    openCreate,
    openRename,
    openDelete,
    close,
    submit,
  };
}
