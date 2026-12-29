"use client";

import { Check, Copy, Mail, Trash2 } from "lucide-react";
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
 * Project share dialog. Owners get a workspace link card, an email invite row,
 * and a removable "People with access" list; collaborators see the list
 * read-only. Display names and avatars come from Clerk, falling back to email.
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
          ? "Invite collaborators, copy the workspace link, and manage access."
          : "People with access to this project."
      }
    >
      <div className="space-y-4">
        {isOwner ? (
          <div className="flex items-center justify-between gap-3 rounded-2xl border border-surface-border bg-elevated p-4">
            <div className="min-w-0">
              <p className="text-sm font-medium text-copy-primary">
                Workspace link
              </p>
              <p className="mt-0.5 text-xs text-copy-muted">
                Share a direct link with teammates after you grant them access.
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
              {copied ? "Copied!" : "Copy link"}
            </Button>
          </div>
        ) : null}

        {isOwner ? (
          <form onSubmit={handleInvite} className="relative">
            <Mail className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-copy-faint" />
            <Input
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="teammate@company.com"
              aria-label="Collaborator email"
              disabled={isInviting}
              className="h-10 rounded-xl border-surface-border bg-base pr-20 pl-9 text-sm text-copy-primary"
            />
            <Button
              type="submit"
              size="sm"
              disabled={!canInvite}
              className="absolute top-1/2 right-1.5 -translate-y-1/2 rounded-lg"
            >
              {isInviting ? "Inviting…" : "Invite"}
            </Button>
          </form>
        ) : null}

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-copy-primary">
              People with access
            </p>
            <p className="text-xs text-copy-muted">
              {collaborators.length} total
            </p>
          </div>
          <CollaboratorList
            collaborators={collaborators}
            isLoading={isLoading}
            isOwner={isOwner}
            removingId={removingId}
            onRemove={remove}
          />
        </div>

        {error ? <p className="text-xs text-state-error">{error}</p> : null}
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
    return <p className="py-2 text-sm text-copy-muted">Loading people…</p>;
  }

  if (collaborators.length === 0) {
    return (
      <p className="py-2 text-sm text-copy-muted">No one else has access yet.</p>
    );
  }

  return (
    <ul className="max-h-56 space-y-1.5 overflow-y-auto">
      {collaborators.map((collaborator) => {
        const label = (collaborator.name ?? collaborator.email) || "Unknown";
        const canRemove = isOwner && collaborator.role === "collaborator";

        return (
          <li
            key={collaborator.id}
            className="flex items-center gap-3 rounded-xl border border-surface-border bg-elevated px-3 py-2"
          >
            <CollaboratorAvatar collaborator={collaborator} />
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <p className="truncate text-sm text-copy-primary">{label}</p>
                <RoleBadge role={collaborator.role} />
              </div>
              {collaborator.name && collaborator.email ? (
                <p className="truncate text-xs text-copy-muted">
                  {collaborator.email}
                </p>
              ) : null}
            </div>
            {canRemove ? (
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
        );
      })}
    </ul>
  );
}

/** Role pill: cyan outline for the owner, muted outline for collaborators. */
function RoleBadge({ role }: { role: CollaboratorSummary["role"] }) {
  const isOwner = role === "owner";

  return (
    <span
      className={
        isOwner
          ? "shrink-0 rounded-full border border-brand/40 px-2 py-0.5 text-[0.6rem] font-semibold tracking-wider text-brand uppercase"
          : "shrink-0 rounded-full border border-surface-border-subtle px-2 py-0.5 text-[0.6rem] font-semibold tracking-wider text-copy-muted uppercase"
      }
    >
      {isOwner ? "Owner" : "Collaborator"}
    </span>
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
