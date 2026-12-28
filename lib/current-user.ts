import { currentUser } from "@clerk/nextjs/server";
import { cache } from "react";

/**
 * Resolves the signed-in user's primary email address.
 *
 * `currentUser()` performs a Clerk Backend API request that can fail
 * independently of the session. That failure must not break a render, so it is
 * caught and surfaced as `undefined` — callers should treat a missing email as
 * "no shared projects" rather than an error. Memoized with `cache()` so the
 * request happens at most once per render.
 */
export const getCurrentUserEmail = cache(
  async (): Promise<string | undefined> => {
    try {
      const user = await currentUser();
      return user?.primaryEmailAddress?.emailAddress ?? undefined;
    } catch (error) {
      console.error(
        "Failed to load the Clerk user; shared projects are unavailable.",
        error,
      );
      return undefined;
    }
  },
);
