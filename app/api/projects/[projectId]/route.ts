import { auth } from "@clerk/nextjs/server";
import {
  deleteProjectById,
  findProjectById,
  isUuid,
  updateProjectName,
} from "@/lib/projects";

type ProjectRouteContext = { params: Promise<{ projectId: string }> };

type OwnershipStatus = "ok" | "not_found" | "forbidden";

async function authorizeProject(
  projectId: string,
  userId: string,
): Promise<OwnershipStatus> {
  if (!isUuid(projectId)) {
    return "not_found";
  }

  const project = await findProjectById(projectId);
  if (!project) {
    return "not_found";
  }
  if (project.ownerId !== userId) {
    return "forbidden";
  }

  return "ok";
}

function readProjectName(value: unknown): string | null {
  return typeof value === "string" && value.trim().length > 0 ? value : null;
}

export async function PATCH(request: Request, { params }: ProjectRouteContext) {
  const { userId } = await auth();
  if (!userId) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { projectId } = await params;

  const ownership = await authorizeProject(projectId, userId);
  if (ownership === "not_found") {
    return Response.json({ error: "Not found" }, { status: 404 });
  }
  if (ownership === "forbidden") {
    return Response.json({ error: "Forbidden" }, { status: 403 });
  }

  let body: unknown = null;
  try {
    body = await request.json();
  } catch {
    body = null;
  }

  const name = readProjectName((body as { name?: unknown } | null)?.name);
  if (!name) {
    return Response.json(
      { error: "A project name is required" },
      { status: 400 },
    );
  }

  const project = await updateProjectName(projectId, name);
  return Response.json({ project });
}

export async function DELETE(
  _request: Request,
  { params }: ProjectRouteContext,
) {
  const { userId } = await auth();
  if (!userId) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { projectId } = await params;

  const ownership = await authorizeProject(projectId, userId);
  if (ownership === "not_found") {
    return Response.json({ error: "Not found" }, { status: 404 });
  }
  if (ownership === "forbidden") {
    return Response.json({ error: "Forbidden" }, { status: 403 });
  }

  await deleteProjectById(projectId);
  return Response.json({ success: true });
}
