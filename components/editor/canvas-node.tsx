import { Handle, Position, type NodeProps } from "@xyflow/react";
import { memo, type CSSProperties } from "react";

import { cn } from "@/lib/utils";
import {
  NODE_COLORS,
  type CanvasNode,
  type NodeColor,
  type NodeShape,
} from "@/types/canvas";

/**
 * Shapes drawn with a CSS border and background. The mapped value is the
 * border-radius class that turns the node box into that shape; shapes without
 * an entry are drawn with SVG geometry instead.
 */
const CSS_SHAPE_RADIUS: Partial<Record<NodeShape, string>> = {
  rectangle: "rounded-xl",
  circle: "rounded-full",
  pill: "rounded-full",
};

interface ShapeSvgProps {
  shape: NodeShape;
  fill: string;
  stroke: string;
}

/** SVG geometry for the shapes that cannot be expressed with CSS borders. */
function ShapeSvg({ shape, fill, stroke }: ShapeSvgProps) {
  const outline = {
    fill,
    stroke,
    strokeWidth: 1.5,
    strokeLinejoin: "round",
    vectorEffect: "non-scaling-stroke",
  } as const;

  switch (shape) {
    case "diamond":
      return <path d="M50 3 L97 50 L50 97 L3 50 Z" {...outline} />;
    case "hexagon":
      return <path d="M25 4 L75 4 L97 50 L75 96 L25 96 L3 50 Z" {...outline} />;
    case "cylinder":
      return (
        <>
          <path
            d="M4 18 A46 16 0 0 1 96 18 L96 82 A46 16 0 0 1 4 82 Z"
            {...outline}
          />
          <path d="M4 18 A46 16 0 0 0 96 18" {...outline} fill="none" />
        </>
      );
    default:
      return null;
  }
}

interface ShapeVisualProps {
  shape: NodeShape;
  color: NodeColor;
  label: string;
  selected?: boolean;
}

/**
 * Renders a single canvas shape at its container's full size. Rectangle, pill
 * and circle use CSS borders; diamond, hexagon and cylinder use an SVG that
 * stretches with the node's size. Borders stay subtle (a low-alpha tint of the
 * node color) at rest and switch to the brand accent when the node is
 * selected. Shared by the node renderer and the shape drag preview.
 */
export function ShapeVisual({
  shape,
  color,
  label,
  selected = false,
}: ShapeVisualProps) {
  const { fill, text } = NODE_COLORS[color];
  const stroke = selected ? "var(--accent-primary)" : `${text}59`;

  const labelElement = (
    <p className="w-full truncate px-4 text-center text-sm font-medium">
      {label}
    </p>
  );

  const radius = CSS_SHAPE_RADIUS[shape];

  if (radius) {
    return (
      <div
        className={cn(
          "flex h-full w-full items-center justify-center border",
          radius,
        )}
        style={{ backgroundColor: fill, color: text, borderColor: stroke }}
      >
        {labelElement}
      </div>
    );
  }

  return (
    <div className="relative h-full w-full">
      <svg
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        className="absolute inset-0 h-full w-full"
        aria-hidden
      >
        <ShapeSvg shape={shape} fill={fill} stroke={stroke} />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">
        {labelElement}
      </div>
    </div>
  );
}

/** Connection points placed on the four sides of every node. */
const HANDLE_POSITIONS = [
  { id: "top", position: Position.Top },
  { id: "right", position: Position.Right },
  { id: "bottom", position: Position.Bottom },
  { id: "left", position: Position.Left },
] as const;

/**
 * Small white handles with a dark outline. Inline styles beat the React Flow
 * handle defaults (`6px`, dark dot with a white border) without fighting class
 * specificity; `opacity` stays a class so it can respond to node hover.
 */
const HANDLE_STYLE: CSSProperties = {
  width: 10,
  height: 10,
  backgroundColor: "var(--text-primary)",
  borderColor: "var(--bg-base)",
};

/** Renderer for the custom `canvasNode` type, sharing the shape visuals. */
export const CanvasNodeRenderer = memo(function CanvasNodeRenderer({
  data,
  selected,
}: NodeProps<CanvasNode>) {
  return (
    <div className="group relative h-full w-full">
      <ShapeVisual
        shape={data.shape}
        color={data.color}
        label={data.label}
        selected={selected}
      />
      {HANDLE_POSITIONS.map(({ id, position }) => (
        <Handle
          key={id}
          id={id}
          type="source"
          position={position}
          style={HANDLE_STYLE}
          className="opacity-0 transition-opacity group-hover:opacity-100"
        />
      ))}
    </div>
  );
});
