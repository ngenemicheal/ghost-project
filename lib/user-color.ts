// Fixed cursor palette. These are concrete color values handed to Liveblocks
// presence/cursor rendering (not Tailwind classes), so hex literals are
// intentional here.
const CURSOR_COLORS = [
  "#f97316", // orange
  "#22d3ee", // cyan
  "#a78bfa", // violet
  "#f472b6", // pink
  "#34d399", // emerald
  "#facc15", // yellow
  "#60a5fa", // blue
  "#fb7185", // rose
] as const;

/**
 * Deterministically maps a user id to a color from a fixed palette, so the
 * same user always gets the same cursor color across sessions and clients.
 */
export function colorForUserId(userId: string): string {
  let hash = 0;
  for (let index = 0; index < userId.length; index++) {
    hash = (hash * 31 + userId.charCodeAt(index)) | 0;
  }
  const paletteIndex = Math.abs(hash) % CURSOR_COLORS.length;
  return CURSOR_COLORS[paletteIndex];
}
