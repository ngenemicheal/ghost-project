import { io } from "next/cache";
import { redirect } from "next/navigation";
import { Suspense } from "react";

import { AccessDenied } from "@/components/editor/access-denied";
import { WorkspaceShell } from "@/components/editor/workspace-shell";
import { checkProjectAccess, getCurrentIdentity } from "@/lib/project-access";
import { listProjects, listSharedProjects } from "@/lib/projects";
import type { ProjectSummary } from "@/types/project";

interface WorkspacePageProps {
  params: Promise<{ roomId: string }>;
}

function toSummaries(
  projects: { id: string; name: string }[],
): ProjectSummary[] {
  return projects.map(({ id, name }) => ({ id, name }));
}

async function WorkspaceData({ params }: WorkspacePageProps) {
  // Resolve the runtime route param and per-user data only on a real request.
  // `io()` suspends runtime prerendering so the Prisma queries below (which call
  // into `crypto`) never run during the prerender pass.
  await io();
  const { roomId } = await params;

  const identity = await getCurrentIdentity();
  if (!identity) {
    redirect("/sign-in");
  }

  const access = await checkProjectAccess(roomId, identity);
  if (!access) {
    return <AccessDenied />;
  }

  const [owned, shared] = await Promise.all([
    listProjects(identity.userId),
    identity.email
      ? listSharedProjects(identity.email)
      : Promise.resolve([]),
  ]);

  return (
    <WorkspaceShell
      project={access.project}
      activeRoomId={roomId}
      role={access.role}
      ownedProjects={toSummaries(owned)}
      sharedProjects={toSummaries(shared)}
    />
  );
}

export default function WorkspacePage({ params }: WorkspacePageProps) {
  return (
    <Suspense>
      <WorkspaceData params={params} />
    </Suspense>
  );
}
