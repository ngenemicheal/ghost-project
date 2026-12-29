export interface CollaboratorSummary {
  id: string;
  email: string;
  /** Display name from Clerk; `null` when no Clerk user matches the email. */
  name: string | null;
  /** Avatar URL from Clerk; `null` when no Clerk user matches the email. */
  imageUrl: string | null;
}
