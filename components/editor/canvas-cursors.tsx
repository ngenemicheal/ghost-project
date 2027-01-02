"use client";

import { useOthers } from "@liveblocks/react";
import { useViewport } from "@xyflow/react";

/** Cursor pointer box, in pixels. */
const POINTER_WIDTH = 16;
const POINTER_HEIGHT = 20;

interface CursorPointerProps {
  /** Position relative to the canvas surface, in screen pixels. */
  x: number;
  y: number;
  name: string;
  color: string;
}

/**
 * A single remote cursor: a small colored pointer with the participant's name
 * badge attached. Pointer and badge share the participant's presence color so
 * every collaborator is visually identifiable at a glance.
 */
function CursorPointer({ x, y, name, color }: CursorPointerProps) {
  return (
    <div
      className="pointer-events-none absolute left-0 top-0 z-20"
      style={{ transform: `translate(${x}px, ${y}px)` }}
    >
      <svg
        width={POINTER_WIDTH}
        height={POINTER_HEIGHT}
        viewBox="0 0 16 20"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M1 1L1 16.5L5.2 12.3L8.4 19L11.4 17.6L8.2 11L14 11L1 1Z"
          fill={color}
          stroke={color}
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
      </svg>
      <span
        className="absolute left-3 top-4 whitespace-nowrap rounded-full px-2 py-0.5 text-xs font-medium text-white shadow-md"
        style={{ backgroundColor: color }}
      >
        {name}
      </span>
    </div>
  );
}

/**
 * Renders the live cursors of every other participant in the room. Cursor
 * positions are stored in Presence as flow coordinates, so the viewport
 * transform (pan + zoom) is applied here — this keeps each cursor pinned to
 * the same spot on the canvas while staying a constant size on screen. The
 * current user's cursor is never drawn; `useOthers` excludes it.
 */
export function CanvasCursors() {
  const others = useOthers();
  const { x: panX, y: panY, zoom } = useViewport();

  return (
    <div className="pointer-events-none absolute inset-0 z-20 overflow-hidden">
      {others.map((other) => {
        const cursor = other.presence.cursor;

        if (!cursor) {
          return null;
        }

        return (
          <CursorPointer
            key={other.connectionId}
            x={cursor.x * zoom + panX}
            y={cursor.y * zoom + panY}
            name={other.info.name}
            color={other.info.color}
          />
        );
      })}
    </div>
  );
}
