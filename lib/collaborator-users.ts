import { clerkClient } from "@clerk/nextjs/server";

export interface ClerkUserProfile {
  name: string | null;
  imageUrl: string | null;
}

/**
 * Looks up Clerk users for a set of collaborator emails so their display name
 * and avatar can be shown in the share dialog.
 *
 * Collaborators are stored by email only, so this is the single source of user
 * profile data — there is no local user table. Emails with no matching Clerk
 * user are simply absent from the returned map; callers fall back to showing
 * the raw email. Any Backend API failure degrades to an empty map so listing
 * collaborators never breaks on an unreachable or rate-limited API.
 *
 * Keys are lowercased email addresses to keep matching case-insensitive.
 */
export async function lookupUsersByEmail(
  emails: string[],
): Promise<Map<string, ClerkUserProfile>> {
  const profiles = new Map<string, ClerkUserProfile>();
  if (emails.length === 0) {
    return profiles;
  }

  try {
    const client = await clerkClient();
    const { data } = await client.users.getUserList({
      emailAddress: emails,
      limit: emails.length,
    });

    for (const user of data) {
      const profile: ClerkUserProfile = {
        name: user.fullName ?? user.username ?? null,
        imageUrl: user.imageUrl ?? null,
      };
      for (const { emailAddress } of user.emailAddresses) {
        profiles.set(emailAddress.toLowerCase(), profile);
      }
    }
  } catch {
    // Backend API unavailable — fall back to email-only display.
  }

  return profiles;
}
