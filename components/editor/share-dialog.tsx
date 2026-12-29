"use client";

import { Check, Copy, Trash2, UserPlus } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent } from "react";

import { EditorDialog } from "@/components/editor/editor-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { useShareDialog } from "@/hooks/use-share-dialog";
import type { ProjectRole } from "@/lib/project-access";
import type { CollaboratorSummary } from "@/types/collaborator";

type ShareDialogState = ReturnType<typeof useShareDialog>;

interface ShareDialogProps {
  state: ShareDialogState;
  projectId: string;
  /** Owners can invite/remove and copy the link; collaborators are read-only. */
  role: ProjectRole;
}

const COPIED_FEEDBACK_MS = 2000;

/**
 * Project share dialog. Owners invite collaborators by email, remove them, and
 * copy the project link; collaborators only see the collaborator list. Email
 * display names and avatars come from Clerk when a user matches the address.
 */
export function ShareDialog({ state, projectId, role }: ShareDialogProps) {
  const {
    isOpen,
    onOpenChange,
    collaborators,
    isLoading,
    isInviting,
    removingId,
    email,
    setEmail,
    error,
    canInvite,
    invite,
    remove,
  } = state;

  const [copied, setCopied] = useState(false);
  const copyTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isOwner = role === "owner";

  useEffect(() => {
    return () => {
      if (copyTimeout.current) {
        clearTimeout(copyTimeout.current);
      }
    };
  }, []);

  function handleInvite(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void invite();
  }

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(
        `${window.location.origin}/editor/${projectId}`,
      );
      setCopied(true);
      if (copyTimeout.current) {
        clearTimeout(copyTimeout.current);
      }
      copyTimeout.current = setTimeout(
        () => setCopied(false),
        COPIED_FEEDBACK_MS,
      );
    } catch {
      // Clipboard permission denied — leave the button unchanged.
    }
  }

  return (
    <EditorDialog
      open={isOpen}
      onOpenChange={onOpenChange}
      title="Share project"
      description={
        isOwner
          ? "Invite people by email to collaborate on this project."
          : "People with access to this project."
      }
    >
      <div className="space-y-4">
        {isOwner ? (
          <form onSubmit={handleInvite} className="flex items-center gap-2">
            <Input
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="name@example.com"
              aria-label="Collaborator email"
              disabled={isInviting}
              className="rounded-xl border-surface-border bg-base text-copy-primary"
            />
            <Button
              type="submit"
              disabled={!canInvite}
              className="shrink-0 gap-1.5"
            >
              <UserPlus className="h-4 w-4" />
              {isInviting ? "Inviting..." : "Invite"}
            </Button>
          </form>
        ) : null}

        <div className="space-y-1.5">
          <p className="text-[0.7rem] font-semibold tracking-[0.15em] text-copy-faint">
            {isOwner ? "COLLABORATORS" : "PEOPLE WITH ACCESS"}
          </p>
          <CollaboratorList
            collaborators={collaborators}
            isLoading={isLoading}
            isOwner={isOwner}
            removingId={removingId}
            onRemove={remove}
          />
        </div>

        {error ? <p className="text-xs text-state-error">{error}</p> : null}

        {isOwner ? (
          <div className="flex items-center justify-between gap-3 rounded-xl border border-surface-border bg-elevated p-3">
            <div className="min-w-0">
              <p className="text-sm text-copy-primary">Project link</p>
              <p className="truncate font-mono text-xs text-copy-muted">
                /editor/{projectId}
              </p>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => void copyLink()}
              className="shrink-0 gap-1.5"
            >
              {copied ? (
                <Check className="h-4 w-4" />
              ) : (
                <Copy className="h-4 w-4" />
              )}
              {copied ? "Copied!" : "Copy"}
            </Button>
          </div>
        ) : null}
      </div>
    </EditorDialog>
  );
}

interface CollaboratorListProps {
  collaborators: CollaboratorSummary[];
  isLoading: boolean;
  isOwner: boolean;
  removingId: string | null;
  onRemove: (collaboratorId: string) => void;
}

function CollaboratorList({
  collaborators,
  isLoading,
  isOwner,
  removingId,
  onRemove,
}: CollaboratorListProps) {
  if (isLoading) {
    return (
      <p className="py-2 text-sm text-copy-muted">Loading collaborators…</p>
    );
  }

  if (collaborators.length === 0) {
    return <p className="py-2 text-sm text-copy-muted">No collaborators yet.</p>;
  }

  return (
    <ul className="max-h-56 space-y-1 overflow-y-auto">
      {collaborators.map((collaborator) => (
        <li
          key={collaborator.id}
          className="flex items-center gap-3 rounded-xl px-1 py-1.5"
        >
          <CollaboratorAvatar collaborator={collaborator} />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm text-copy-primary">
              {collaborator.name ?? collaborator.email}
            </p>
            {collaborator.name ? (
              <p className="truncate text-xs text-copy-muted">
                {collaborator.email}
              </p>
            ) : null}
          </div>
          {isOwner ? (
            <Button
              variant="ghost"
              size="icon-sm"
              onClick={() => onRemove(collaborator.id)}
              disabled={removingId === collaborator.id}
              aria-label={`Remove ${collaborator.email}`}
              className="shrink-0 text-copy-muted hover:bg-subtle hover:text-state-error"
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          ) : null}
        </li>
      ))}
    </ul>
  );
}

function CollaboratorAvatar({
  collaborator,
}: {
  collaborator: CollaboratorSummary;
}) {
  const initial = (collaborator.name ?? collaborator.email)
    .charAt(0)
    .toUpperCase();

  return (
    <div className="flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-full border border-surface-border bg-subtle text-xs font-medium text-copy-secondary">
      {collaborator.imageUrl ? (
        // Clerk avatar. A plain `img` avoids configuring remote image hosts.
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={collaborator.imageUrl}
          alt=""
          className="size-full object-cover"
        />
      ) : (
        initial
      )}
    </div>
  );
}
