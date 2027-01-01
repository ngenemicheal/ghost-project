"use client";

import { NodeToolbar, Position } from "@xyflow/react";
import { memo, useState, type PointerEvent } from "react";

import { NODE_COLORS, type NodeColor } from "@/types/canvas";

/** The palette pairs in their defined order, typed for iteration. */
const COLOR_PAIRS = Object.entries(NODE_COLORS) as [
  NodeColor,
  (typeof NODE_COLORS)[NodeColor],
][];

interface NodeColorToolbarProps {
  nodeId: string;
  activeColor: NodeColor;
  onSelectColor: (color: NodeColor) => void;
}

/**
 * Floating palette shown just above a selected node. Each swatch is one of the
 * `NODE_COLORS` fill/text pairs from `ui-context.md`, so picking a swatch
 * recolors both the node background and its label. Rendered through React
 * Flow's `NodeToolbar`, which keeps the swatches at a constant size (no zoom
 * scaling) and stays slightly above the node without overlapping it.
 */
export const NodeColorToolbar = memo(function NodeColorToolbar({
  nodeId,
  activeColor,
  onSelectColor,
}: NodeColorToolbarProps) {
  const [hoveredColor, setHoveredColor] = useState<NodeColor | null>(null);

  // Keep pointer interactions inside the toolbar from reaching the canvas, so
  // clicking a swatch never starts a node drag or a canvas pan.
  function stopCanvasInteraction(event: PointerEvent<HTMLDivElement>) {
    event.stopPropagation();
  }

  return (
    <NodeToolbar
      nodeId={nodeId}
      position={Position.Top}
      offset={12}
      onPointerDown={stopCanvasInteraction}
      className="nodrag nopan flex items-center gap-1 rounded-full border border-surface-border bg-elevated/95 p-1 shadow-lg backdrop-blur"
    >
      {COLOR_PAIRS.map(([color, { fill, text }]) => {
        const isActive = color === activeColor;
        const isHovered = hoveredColor === color;

        return (
          <button
            key={color}
            type="button"
            aria-label={`${color} color`}
            aria-pressed={isActive}
            title={color}
            onClick={() => onSelectColor(color)}
            onMouseEnter={() => setHoveredColor(color)}
            onMouseLeave={() =>
              setHoveredColor((current) => (current === color ? null : current))
            }
            className="nodrag nopan size-5 cursor-pointer rounded-full transition-shadow"
            style={{
              backgroundColor: fill,
              // A faint resting ring keeps every swatch legible on the dark
              // toolbar; the active swatch gets a solid ring and a hovered one
              // a tight glow, both tinted with the pair's text color.
              boxShadow: [
                `inset 0 0 0 1px ${text}59`,
                isActive
                  ? `0 0 0 2px ${text}`
                  : isHovered
                    ? `0 0 5px ${text}99`
                    : null,
              ]
                .filter(Boolean)
                .join(", "),
            }}
          />
        );
      })}
    </NodeToolbar>
  );
});
