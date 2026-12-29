import { checkProjectAccess, getCurrentIdentity } from "@/lib/project-access";
import { removeProjectCollaborator } from "@/lib/projects";

type CollaboratorRouteContext = {
  params: Promise<{ projectId: string; collaboratorId: string }>;
};

/** Removes a collaborator from a project. Owner only. */
export async function DELETE(
  _request: Request,
  { params }: CollaboratorRouteContext,
) {
  const identity = await getCurrentIdentity();
  if (!identity) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { projectId, collaboratorId } = await params;
  const access = await checkProjectAccess(projectId, identity);
  if (access?.role !== "owner") {
    return Response.json({ error: "Forbidden" }, { status: 403 });
  }

  const removed = await removeProjectCollaborator(projectId, collaboratorId);
  if (!removed) {
    return Response.json({ error: "Not found" }, { status: 404 });
  }

  return Response.json({ success: true });
}
