import { lookupUsersByEmail } from "@/lib/collaborator-users";
import { checkProjectAccess, getCurrentIdentity } from "@/lib/project-access";
import {
  addProjectCollaborator,
  findProjectCollaborator,
  listProjectCollaborators,
} from "@/lib/projects";
import type { CollaboratorSummary } from "@/types/collaborator";

type CollaboratorsRouteContext = { params: Promise<{ projectId: string }> };

interface CollaboratorRecord {
  id: string;
  email: string;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function readEmail(value: unknown): string | null {
  if (typeof value !== "string") {
    return null;
  }
  const email = value.trim().toLowerCase();
  return EMAIL_PATTERN.test(email) ? email : null;
}

/** Merges stored collaborator rows with Clerk user data (name + avatar). */
async function enrichCollaborators(
  collaborators: CollaboratorRecord[],
): Promise<CollaboratorSummary[]> {
  const profiles = await lookupUsersByEmail(
    collaborators.map((collaborator) => collaborator.email),
  );

  return collaborators.map((collaborator) => {
    const profile = profiles.get(collaborator.email.toLowerCase());
    return {
      id: collaborator.id,
      email: collaborator.email,
      name: profile?.name ?? null,
      imageUrl: profile?.imageUrl ?? null,
    };
  });
}

/** Lists collaborators. Readable by the owner and by collaborators alike. */
export async function GET(
  _request: Request,
  { params }: CollaboratorsRouteContext,
) {
  const identity = await getCurrentIdentity();
  if (!identity) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { projectId } = await params;
  const access = await checkProjectAccess(projectId, identity);
  if (!access) {
    return Response.json({ error: "Forbidden" }, { status: 403 });
  }

  const collaborators = await listProjectCollaborators(projectId);
  return Response.json({
    collaborators: await enrichCollaborators(collaborators),
  });
}

/** Invites a collaborator by email. Owner only. */
export async function POST(
  request: Request,
  { params }: CollaboratorsRouteContext,
) {
  const identity = await getCurrentIdentity();
  if (!identity) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { projectId } = await params;
  const access = await checkProjectAccess(projectId, identity);
  if (access?.role !== "owner") {
    return Response.json({ error: "Forbidden" }, { status: 403 });
  }

  let body: unknown = null;
  try {
    body = await request.json();
  } catch {
    body = null;
  }

  const email = readEmail((body as { email?: unknown } | null)?.email);
  if (!email) {
    return Response.json(
      { error: "A valid email is required" },
      { status: 400 },
    );
  }

  if (identity.email && email === identity.email.trim().toLowerCase()) {
    return Response.json(
      { error: "You cannot invite yourself." },
      { status: 400 },
    );
  }

  if (await findProjectCollaborator(projectId, email)) {
    return Response.json(
      { error: "Already a collaborator" },
      { status: 409 },
    );
  }

  const created = await addProjectCollaborator(projectId, email);
  const [collaborator] = await enrichCollaborators([created]);
  return Response.json({ collaborator }, { status: 201 });
}
