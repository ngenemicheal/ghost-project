export type CollaboratorRole = "owner" | "collaborator";

/**
 * A person with access to a project, as rendered in the share dialog. The list
 * is the project owner (role `"owner"`, id = Clerk user id) followed by invited
 * collaborators (role `"collaborator"`, id = collaborator row id).
 */
export interface CollaboratorSummary {
  id: string;
  email: string;
  /** Display name from Clerk; `null` when no Clerk user matches the email. */
  name: string | null;
  /** Avatar URL from Clerk; `null` when no Clerk user matches the email. */
  imageUrl: string | null;
  role: CollaboratorRole;
}
