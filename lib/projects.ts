import { db } from "@/lib/prisma";

export const DEFAULT_PROJECT_NAME = "Untitled Project";

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function isUuid(value: string): boolean {
  return UUID_PATTERN.test(value);
}

export function listProjects(ownerId: string) {
  return db.orm.public.Project.where({ ownerId })
    .orderBy((project) => project.createdAt.desc())
    .all();
}

export function listSharedProjects(email: string) {
  return db.orm.public.Project.where((project) =>
    project.collaborators.some((collaborator) => collaborator.email.eq(email)),
  )
    .orderBy((project) => project.createdAt.desc())
    .all();
}

export function createProject(ownerId: string, name: string) {
  return db.orm.public.Project.create({ ownerId, name });
}

export function findProjectById(id: string) {
  return db.orm.public.Project.first({ id });
}

export function findProjectCollaborator(projectId: string, email: string) {
  return db.orm.public.ProjectCollaborator.first({ projectId, email });
}

export function listProjectCollaborators(projectId: string) {
  return db.orm.public.ProjectCollaborator.where({ projectId })
    .orderBy((collaborator) => collaborator.createdAt.asc())
    .all();
}

export function addProjectCollaborator(projectId: string, email: string) {
  return db.orm.public.ProjectCollaborator.create({ projectId, email });
}

export function removeProjectCollaborator(
  projectId: string,
  collaboratorId: string,
) {
  return db.orm.public.ProjectCollaborator.where({
    id: collaboratorId,
    projectId,
  }).deleteFirst();
}

export function updateProjectName(id: string, name: string) {
  return db.orm.public.Project.where({ id }).updateFirst({ name });
}

export function deleteProjectById(id: string) {
  return db.orm.public.Project.where({ id }).deleteFirst();
}
