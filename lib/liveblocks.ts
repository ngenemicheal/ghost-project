import { Liveblocks } from "@liveblocks/node";

function createClient() {
  const secret = process.env["LIVEBLOCKS_SECRET_KEY"];
  if (!secret) {
    throw new Error("LIVEBLOCKS_SECRET_KEY is not set");
  }
  return new Liveblocks({ secret });
}

type LiveblocksClient = ReturnType<typeof createClient>;

const globalForLiveblocks = globalThis as unknown as {
  liveblocks?: LiveblocksClient;
};

/**
 * Returns the cached Liveblocks node client.
 *
 * The client is created lazily on first use and cached on `globalThis` so dev
 * reloads reuse one instance. Reading the secret lazily also keeps the module
 * importable during a production build when the key is not present.
 */
export function getLiveblocks(): LiveblocksClient {
  const client = globalForLiveblocks.liveblocks ?? createClient();
  globalForLiveblocks.liveblocks = client;
  return client;
}
