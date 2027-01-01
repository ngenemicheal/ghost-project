import type { NodeProps } from "@xyflow/react";
import { memo } from "react";

import { NODE_COLORS, type CanvasNode } from "@/types/canvas";

/**
 * Basic renderer for the custom `canvasNode` type. Every shape is drawn as the
 * same bordered rectangle with a centered label for now; shape-specific
 * rendering arrives in a later unit.
 */
export const CanvasNodeRenderer = memo(function CanvasNodeRenderer({
  data,
}: NodeProps<CanvasNode>) {
  const color = NODE_COLORS[data.color];

  return (
    <div
      className="flex h-full w-full items-center justify-center rounded-xl border border-surface-border px-4 text-center"
      style={{ backgroundColor: color.fill, color: color.text }}
    >
      <p className="w-full truncate text-sm font-medium">{data.label}</p>
    </div>
  );
});
