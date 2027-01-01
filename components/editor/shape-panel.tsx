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
import { useEffect, useState, type DragEvent as ReactDragEvent } from "react";
import { createPortal } from "react-dom";

import { ShapeVisual } from "@/components/editor/canvas-node";
import {
  DEFAULT_NODE_COLOR,
  NODE_SHAPES,
  NODE_SHAPE_SIZES,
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

/**
 * Replaces the browser's default drag image (a snapshot of the button) with a
 * transparent 1px canvas, so only the custom shape ghost is visible while
 * dragging.
 */
function hideNativeDragImage(event: ReactDragEvent<HTMLButtonElement>) {
  const canvas = document.createElement("canvas");
  canvas.width = 1;
  canvas.height = 1;
  event.dataTransfer.setDragImage(canvas, 0, 0);
}

/**
 * Floating pill toolbar pinned to the bottom-center of the canvas. Each button
 * is a drag source: dragging one onto the canvas carries the shape name and its
 * default size, which the canvas reads on drop to create a new node. While a
 * shape is dragged, a ghost preview of that shape follows the cursor.
 */
export function ShapePanel() {
  const [draggingShape, setDraggingShape] = useState<NodeShape | null>(null);
  const [pointer, setPointer] = useState<{ x: number; y: number } | null>(null);

  useEffect(() => {
    if (!draggingShape) {
      return;
    }

    // Native drag events carry the cursor position; track it so the ghost
    // stays attached to the pointer for the whole drag.
    const handleDragOver = (event: DragEvent) => {
      setPointer({ x: event.clientX, y: event.clientY });
    };
    const handleDragEnd = () => {
      setDraggingShape(null);
      setPointer(null);
    };

    window.addEventListener("dragover", handleDragOver);
    window.addEventListener("dragend", handleDragEnd);
    window.addEventListener("drop", handleDragEnd);

    return () => {
      window.removeEventListener("dragover", handleDragOver);
      window.removeEventListener("dragend", handleDragEnd);
      window.removeEventListener("drop", handleDragEnd);
    };
  }, [draggingShape]);

  function handleDragStart(
    event: ReactDragEvent<HTMLButtonElement>,
    shape: NodeShape,
  ) {
    event.dataTransfer.setData(
      SHAPE_DRAG_MIME,
      JSON.stringify(createShapeDragPayload(shape)),
    );
    event.dataTransfer.effectAllowed = "copy";
    hideNativeDragImage(event);
    setDraggingShape(shape);
    setPointer({ x: event.clientX, y: event.clientY });
  }

  const ghostSize = draggingShape ? NODE_SHAPE_SIZES[draggingShape] : null;

  return (
    <>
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
      {draggingShape &&
        pointer &&
        ghostSize &&
        createPortal(
          <div
            aria-hidden
            className="pointer-events-none fixed z-50 opacity-60"
            style={{
              left: pointer.x,
              top: pointer.y,
              width: ghostSize.width,
              height: ghostSize.height,
            }}
          >
            <ShapeVisual
              shape={draggingShape}
              color={DEFAULT_NODE_COLOR}
              label=""
              selected={false}
            />
          </div>,
          document.body,
        )}
    </>
  );
}
