"use client";

import { useState } from "react";

import type { CollaboratorSummary } from "@/types/collaborator";

/**
 * Owns share-dialog state and collaborator mutations for a single project.
 * Collaborators load when the dialog is opened (an event, not an effect), and
 * transient input is cleared when it closes.
 */
export function useShareDialog(projectId: string) {
  const [isOpen, setIsOpen] = useState(false);
  const [collaborators, setCollaborators] = useState<CollaboratorSummary[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isInviting, setIsInviting] = useState(false);
  const [removingId, setRemovingId] = useState<string | null>(null);
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);

  async function load() {
    setIsLoading(true);
    setError(null);
    try {
      const response = await fetch(`/api/projects/${projectId}/collaborators`);
      if (!response.ok) {
        throw new Error();
      }
      const data = (await response.json()) as {
        collaborators: CollaboratorSummary[];
      };
      setCollaborators(data.collaborators);
    } catch {
      setError("Could not load collaborators.");
    } finally {
      setIsLoading(false);
    }
  }

  function open() {
    setIsOpen(true);
    void load();
  }

  function onOpenChange(next: boolean) {
    setIsOpen(next);
    if (!next) {
      setEmail("");
      setError(null);
    }
  }

  const trimmedEmail = email.trim();

  async function invite() {
    if (isInviting || !trimmedEmail) {
      return;
    }
    setIsInviting(true);
    setError(null);
    try {
      const response = await fetch(`/api/projects/${projectId}/collaborators`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: trimmedEmail }),
      });
      if (response.status === 409) {
        setError("That person is already a collaborator.");
        return;
      }
      if (!response.ok) {
        let message = "Could not invite that email.";
        try {
          const data = (await response.json()) as { error?: string };
          if (data.error) {
            message = data.error;
          }
        } catch {
          // No JSON body — keep the fallback message.
        }
        setError(message);
        return;
      }
      const { collaborator } = (await response.json()) as {
        collaborator: CollaboratorSummary;
      };
      setCollaborators((current) => [...current, collaborator]);
      setEmail("");
    } catch {
      setError("Could not invite that email.");
    } finally {
      setIsInviting(false);
    }
  }

  async function remove(collaboratorId: string) {
    if (removingId) {
      return;
    }
    setRemovingId(collaboratorId);
    setError(null);
    try {
      const response = await fetch(
        `/api/projects/${projectId}/collaborators/${collaboratorId}`,
        { method: "DELETE" },
      );
      if (!response.ok) {
        setError("Could not remove that collaborator.");
        return;
      }
      setCollaborators((current) =>
        current.filter((collaborator) => collaborator.id !== collaboratorId),
      );
    } catch {
      setError("Could not remove that collaborator.");
    } finally {
      setRemovingId(null);
    }
  }

  return {
    isOpen,
    open,
    onOpenChange,
    collaborators,
    isLoading,
    isInviting,
    removingId,
    email,
    setEmail,
    error,
    canInvite: trimmedEmail.length > 0 && !isInviting,
    invite,
    remove,
  };
}
