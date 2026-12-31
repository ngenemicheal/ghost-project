import { lookupUserById } from "@/lib/collaborator-users";
import { getLiveblocks } from "@/lib/liveblocks";
import { checkProjectAccess, getCurrentIdentity } from "@/lib/project-access";
import { colorForUserId } from "@/lib/user-color";

function readRoomId(value: unknown): string | null {
  return typeof value === "string" && value.length > 0 ? value : null;
}

/**
 * Issues a Liveblocks session token for the requested room (the project id).
 *
 * Access is verified against project membership before the room is touched, so
 * only owners and collaborators can obtain a token. The token carries the
 * user's name, avatar, and a deterministic cursor color.
 */
export async function POST(request: Request) {
  const identity = await getCurrentIdentity();
  if (!identity) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: unknown = null;
  try {
    body = await request.json();
  } catch {
    body = null;
  }

  const roomId = readRoomId((body as { room?: unknown } | null)?.room);
  if (!roomId) {
    return Response.json({ error: "A room is required" }, { status: 400 });
  }

  const access = await checkProjectAccess(roomId, identity);
  if (!access) {
    return Response.json({ error: "Forbidden" }, { status: 403 });
  }

  const liveblocks = getLiveblocks();

  // Create the room on the first join and reuse it afterwards. Joining requires
  // a form of access, so verified members are granted write access by default.
  await liveblocks.getOrCreateRoom(roomId, { defaultAccesses: ["room:write"] });

  const profile = await lookupUserById(identity.userId);
  const { status, body: token } = await liveblocks.identifyUser(
    identity.userId,
    {
      userInfo: {
        name: profile?.name ?? identity.email ?? identity.userId,
        avatar: profile?.imageUrl ?? "",
        color: colorForUserId(identity.userId),
      },
    },
  );

  return new Response(token, { status });
}
