// Define Liveblocks types for your application
// https://liveblocks.io/docs/api-reference/liveblocks-react#Typing-your-data
declare global {
  interface Liveblocks {
    // Each user's Presence, for useMyPresence, useOthers, etc.
    Presence: {
      // Live cursor position, or null when the user is not over the canvas.
      cursor: { x: number; y: number } | null;

      // Whether this user's AI agent is currently generating a design.
      isThinking: boolean;
    };

    // Custom user info set when authenticating with a secret key
    UserMeta: {
      id: string;
      info: {
        // Display name shown in presence, cursors, and avatars.
        name: string;

        // Avatar image URL.
        avatar: string;

        // Deterministic cursor color from a fixed palette.
        color: string;
      };
    };
  }
}

export {};
