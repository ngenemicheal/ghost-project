"use client";

import {
  ClientSideSuspense,
  LiveblocksProvider,
  RoomProvider,
} from "@liveblocks/react";
import { Component, type ReactNode } from "react";

import { Canvas } from "@/components/editor/canvas";
import { Button } from "@/components/ui/button";

interface CanvasErrorBoundaryState {
  error: Error | null;
}

/**
 * Catches errors thrown while the room is connecting or its storage is
 * resolving, and offers a retry instead of surfacing a raw failure. Liveblocks
 * reports connection and authentication failures by throwing, so a boundary is
 * required around the suspense boundary.
 */
class CanvasErrorBoundary extends Component<
  { children: ReactNode },
  CanvasErrorBoundaryState
> {
  state: CanvasErrorBoundaryState = { error: null };

  static getDerivedStateFromError(error: Error): CanvasErrorBoundaryState {
    return { error };
  }

  handleRetry = () => this.setState({ error: null });

  render() {
    if (this.state.error) {
      return (
        <div className="flex h-full flex-col items-center justify-center gap-4 p-6 text-center">
          <p className="text-sm font-medium text-copy-primary">
            Couldn&apos;t connect to the canvas room
          </p>
          <p className="max-w-xs text-xs text-copy-muted">
            Liveblocks may be unreachable. Check your connection and try again.
          </p>
          <Button variant="outline" size="sm" onClick={this.handleRetry}>
            Retry
          </Button>
        </div>
      );
    }

    return this.props.children;
  }
}

interface CanvasRoomProps {
  roomId: string;
  /** Whether the starter templates dialog is open. */
  isStarterTemplatesOpen: boolean;
  onStarterTemplatesOpenChange: (open: boolean) => void;
}

/**
 * Sets up the Liveblocks room for the shared canvas:
 *
 * `LiveblocksProvider` (auth) → `RoomProvider` (room) → error boundary →
 * `ClientSideSuspense` (loading) → `Canvas` (React Flow).
 *
 * The room id is the project id, so every member of the project joins the same
 * room and shares one canvas.
 */
export function CanvasRoom({
  roomId,
  isStarterTemplatesOpen,
  onStarterTemplatesOpenChange,
}: CanvasRoomProps) {
  return (
    <LiveblocksProvider authEndpoint="/api/liveblocks-auth">
      <RoomProvider
        id={roomId}
        initialPresence={{ cursor: null, isThinking: false }}
      >
        <CanvasErrorBoundary>
          <ClientSideSuspense
            fallback={
              <div className="flex h-full items-center justify-center">
                <p className="text-xs text-copy-muted">Connecting to room…</p>
              </div>
            }
          >
            <Canvas
              isStarterTemplatesOpen={isStarterTemplatesOpen}
              onStarterTemplatesOpenChange={onStarterTemplatesOpenChange}
            />
          </ClientSideSuspense>
        </CanvasErrorBoundary>
      </RoomProvider>
    </LiveblocksProvider>
  );
}
