import { auth } from "@clerk/nextjs/server";

import { getCurrentUserEmail } from "@/lib/current-user";
import {
  findProjectById,
  findProjectCollaborator,
  isUuid,
} from "@/lib/projects";

export type ProjectRole = "owner" | "collaborator";

export interface CurrentIdentity {
  userId: string;
  email?: string;
}

export interface ProjectAccess {
  role: ProjectRole;
  project: { id: string; name: string; ownerId: string };
}

/**
 * Resolves the signed-in Clerk identity (user id + primary email) from local
 * session data. Returns `null` when no user is signed in.
 */
export async function getCurrentIdentity(): Promise<CurrentIdentity | null> {
  const { userId } = await auth();
  if (!userId) {
    return null;
  }
  const email = await getCurrentUserEmail();
  return { userId, email };
}

/**
 * Resolves a project the identity may access — either as its owner or as a
 * collaborator. Returns `null` for unknown ids as well as projects the
 * identity cannot access, so callers render the same "denied" state for both.
 */
export async function checkProjectAccess(
  projectId: string,
  identity: CurrentIdentity,
): Promise<ProjectAccess | null> {
  if (!isUuid(projectId)) {
    return null;
  }

  const project = await findProjectById(projectId);
  if (!project) {
    return null;
  }

  const summary = {
    id: project.id,
    name: project.name,
    ownerId: project.ownerId,
  };

  if (project.ownerId === identity.userId) {
    return { role: "owner", project: summary };
  }

  if (
    identity.email &&
    (await findProjectCollaborator(projectId, identity.email))
  ) {
    return { role: "collaborator", project: summary };
  }

  return null;
}
