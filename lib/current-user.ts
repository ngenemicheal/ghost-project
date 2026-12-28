import { auth } from "@clerk/nextjs/server";

/**
 * Resolves the signed-in user's primary email address from the session token.
 *
 * The email is exposed as a custom `primaryEmail` session claim (Clerk
 * Dashboard → Sessions → Customize session token), so this reads the locally
 * verified token instead of making a Backend API request. That keeps the render
 * working even when the Backend API is unreachable or rate-limited. A missing
 * claim resolves to `undefined` — callers should treat that as "no shared
 * projects" rather than an error.
 */
export async function getCurrentUserEmail(): Promise<string | undefined> {
  const { sessionClaims } = await auth();
  return sessionClaims?.primaryEmail ?? undefined;
}
