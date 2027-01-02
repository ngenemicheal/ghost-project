"use client";

import { ClerkProvider, UserButton, useUser } from "@clerk/nextjs";
import { useOthers } from "@liveblocks/react";
import { Suspense } from "react";

/** Diameter shared by the collaborator avatars and the Clerk user menu, so the
 * presence group reads as one consistent row. */
const AVATAR_SIZE = 32;

/** Collaborators shown before the overflow chip takes over. */
const MAX_VISIBLE_COLLABORATORS = 5;

/** The subset of a Liveblocks participant the avatar stack needs. */
interface Collaborator {
  connectionId: number;
  name: string;
  avatar: string;
  color: string;
}

/** First letter of up to two name words, used when a user has no avatar. */
function initialsFor(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);

  if (parts.length === 0) {
    return "?";
  }

  return parts
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");
}

/**
 * One collaborator avatar: their profile photo when available, otherwise their
 * initials over their presence color. Display only — collaborators cannot be
 * clicked here. A near-black ring keeps avatars readable while they overlap on
 * the dark canvas.
 */
function CollaboratorAvatar({ collaborator }: { collaborator: Collaborator }) {
  return (
    <span
      title={collaborator.name}
      className="inline-flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-full text-xs font-medium text-white ring-2 ring-base"
      style={collaborator.avatar ? undefined : { backgroundColor: collaborator.color }}
    >
      {collaborator.avatar ? (
        // Clerk avatars are served from remote hosts, so `next/image` would
        // require per-host configuration for no rendering benefit.
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={collaborator.avatar}
          alt={collaborator.name}
          className="size-full object-cover"
        />
      ) : (
        initialsFor(collaborator.name)
      )}
    </span>
  );
}

/**
 * Live participant avatars for the editor canvas, pinned to the canvas corner
 * so the shared navbar stays unchanged. The active room is resolved from
 * Liveblocks presence, entries belonging to the current Clerk user are
 * filtered out, and that user is represented once by the Clerk `UserButton`.
 */
export function PresenceAvatars() {
  const { user } = useUser();
  const others = useOthers();
  const currentUserId = user?.id;

  const collaborators: Collaborator[] = others
    .filter((other) => other.id !== currentUserId)
    .map((other) => ({
      connectionId: other.connectionId,
      name: other.info.name,
      avatar: other.info.avatar,
      color: other.info.color,
    }));

  const visible = collaborators.slice(0, MAX_VISIBLE_COLLABORATORS);
  const overflow = collaborators.length - visible.length;

  return (
    <div className="flex items-center gap-2 rounded-full border border-surface-border bg-surface/95 py-1 pl-1.5 pr-1 backdrop-blur-md">
      {collaborators.length > 0 ? (
        <>
          <div className="flex items-center -space-x-2">
            {visible.map((collaborator) => (
              <CollaboratorAvatar
                key={collaborator.connectionId}
                collaborator={collaborator}
              />
            ))}
            {overflow > 0 ? (
              <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-full bg-subtle text-xs font-medium text-copy-secondary ring-2 ring-base">
                +{overflow}
              </span>
            ) : null}
          </div>
          <span className="h-6 w-px bg-surface-border" aria-hidden="true" />
        </>
      ) : null}

      <Suspense fallback={<div className="size-8" />}>
        {/* `dynamic` keeps Clerk's auth-aware components in sync under Cache
            Components, avoiding a hydration mismatch on first paint. */}
        <ClerkProvider dynamic>
          <UserButton
            appearance={{
              elements: {
                userButtonAvatarBox: {
                  width: `${AVATAR_SIZE}px`,
                  height: `${AVATAR_SIZE}px`,
                },
              },
            }}
          />
        </ClerkProvider>
      </Suspense>
    </div>
  );
}
