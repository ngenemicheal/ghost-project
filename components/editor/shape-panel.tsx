"use client";

import {
  Circle,
  Cylinder,
  Diamond,
  Hexagon,
  Pill,
  RectangleHorizontal,
  type LucideIcon,
} from "lucide-react";
import type { DragEvent } from "react";

import {
  NODE_SHAPES,
  SHAPE_DRAG_MIME,
  createShapeDragPayload,
  type NodeShape,
} from "@/types/canvas";

/** Icon rendered on each shape button, keyed by the shape it creates. */
const SHAPE_ICONS: Record<NodeShape, LucideIcon> = {
  rectangle: RectangleHorizontal,
  diamond: Diamond,
  circle: Circle,
  pill: Pill,
  cylinder: Cylinder,
  hexagon: Hexagon,
};

function handleDragStart(event: DragEvent<HTMLButtonElement>, shape: NodeShape) {
  event.dataTransfer.setData(
    SHAPE_DRAG_MIME,
    JSON.stringify(createShapeDragPayload(shape)),
  );
  event.dataTransfer.effectAllowed = "copy";
}

/**
 * Floating pill toolbar pinned to the bottom-center of the canvas. Each button
 * is a drag source: dragging one onto the canvas carries the shape name and its
 * default size, which the canvas reads on drop to create a new node.
 */
export function ShapePanel() {
  return (
    <div
      aria-label="Shape panel"
      className="absolute bottom-4 left-1/2 z-10 flex -translate-x-1/2 items-center gap-1 rounded-full border border-surface-border bg-elevated/95 p-1.5 shadow-lg backdrop-blur"
    >
      {NODE_SHAPES.map((shape) => {
        const Icon = SHAPE_ICONS[shape];

        return (
          <button
            key={shape}
            type="button"
            draggable
            onDragStart={(event) => handleDragStart(event, shape)}
            aria-label={`Drag ${shape} onto the canvas`}
            title={shape}
            className="flex size-9 cursor-grab items-center justify-center rounded-full text-copy-muted transition-colors hover:bg-subtle hover:text-copy-primary active:cursor-grabbing"
          >
            <Icon className="h-4 w-4" />
          </button>
        );
      })}
    </div>
  );
}
