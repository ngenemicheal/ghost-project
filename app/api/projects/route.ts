import { auth } from "@clerk/nextjs/server";
import {
  createProject,
  DEFAULT_PROJECT_NAME,
  listProjects,
} from "@/lib/projects";

function readProjectName(value: unknown): string | null {
  return typeof value === "string" && value.trim().length > 0 ? value : null;
}

export async function GET() {
  const { userId } = await auth();
  if (!userId) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const projects = await listProjects(userId);
  return Response.json({ projects });
}

export async function POST(request: Request) {
  const { userId } = await auth();
  if (!userId) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: unknown = null;
  try {
    body = await request.json();
  } catch {
    body = null;
  }

  const name =
    readProjectName((body as { name?: unknown } | null)?.name) ??
    DEFAULT_PROJECT_NAME;

  const project = await createProject(userId, name);
  return Response.json({ project }, { status: 201 });
}
