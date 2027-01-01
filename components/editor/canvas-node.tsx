"use client";

import { Handle, NodeResizer, Position, type NodeProps } from "@xyflow/react";
import {
  createContext,
  memo,
  useContext,
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type CSSProperties,
  type KeyboardEvent,
  type MouseEvent,
} from "react";

import { NodeColorToolbar } from "@/components/editor/node-color-toolbar";
import { cn } from "@/lib/utils";
import {
  MIN_NODE_HEIGHT,
  MIN_NODE_WIDTH,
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
    <p className="w-full truncate px-4 text-center text-lg font-medium">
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

/**
 * Resize handles shown on a selected node: small accent dots with a dark ring,
 * matching the connection handles without covering the shape.
 */
const RESIZE_HANDLE_STYLE: CSSProperties = {
  width: 8,
  height: 8,
  borderRadius: 9999,
  border: "1px solid var(--bg-base)",
};

/** Thin accent guide lines drawn along the selected node's edges. */
const RESIZE_LINE_STYLE: CSSProperties = {
  borderWidth: 1,
};

/** Shown centered in a node whose label is empty. */
const EMPTY_LABEL_PLACEHOLDER = "Add label";

/** Canvas callbacks the node renderer needs, shared through context. */
interface CanvasNodeActions {
  updateNodeLabel: (nodeId: string, label: string) => void;
  updateNodeColor: (nodeId: string, color: NodeColor) => void;
}

const CanvasNodeActionsContext = createContext<CanvasNodeActions | null>(null);

/** Provides the canvas node actions to every rendered node. */
export const CanvasNodeActionsProvider = CanvasNodeActionsContext.Provider;

function useCanvasNodeActions(): CanvasNodeActions {
  const actions = useContext(CanvasNodeActionsContext);

  if (!actions) {
    throw new Error("CanvasNodeRenderer must render inside the canvas.");
  }

  return actions;
}

/** Renderer for the custom `canvasNode` type, sharing the shape visuals. */
export const CanvasNodeRenderer = memo(function CanvasNodeRenderer({
  id,
  data,
  selected,
}: NodeProps<CanvasNode>) {
  const { updateNodeLabel, updateNodeColor } = useCanvasNodeActions();
  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState(data.label);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const { text } = NODE_COLORS[data.color];

  useEffect(() => {
    if (!isEditing) {
      return;
    }

    textareaRef.current?.focus();
    textareaRef.current?.select();
  }, [isEditing]);

  function startEditing(event: MouseEvent<HTMLDivElement>) {
    // Ignore double-clicks on handles/controls so editing only starts on the
    // node body, and avoid re-seeding the draft while already editing.
    if (
      isEditing ||
      (event.target as HTMLElement).closest(
        ".react-flow__resize-control, .react-flow__handle",
      )
    ) {
      return;
    }

    setDraft(data.label);
    setIsEditing(true);
  }

  function stopEditing() {
    setIsEditing(false);
  }

  function handleChange(event: ChangeEvent<HTMLTextAreaElement>) {
    setDraft(event.target.value);
    // Push every keystroke through the shared node state so the label syncs
    // to other collaborators as it is typed.
    updateNodeLabel(id, event.target.value);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Escape") {
      event.stopPropagation();
      stopEditing();
    }
  }

  const isEmpty = data.label.trim().length === 0;

  return (
    <div className="group relative h-full w-full" onDoubleClick={startEditing}>
      <NodeResizer
        nodeId={id}
        isVisible={selected}
        minWidth={MIN_NODE_WIDTH}
        minHeight={MIN_NODE_HEIGHT}
        color="var(--accent-primary)"
        handleStyle={RESIZE_HANDLE_STYLE}
        lineStyle={RESIZE_LINE_STYLE}
      />
      {selected && (
        <NodeColorToolbar
          nodeId={id}
          activeColor={data.color}
          onSelectColor={(color) => updateNodeColor(id, color)}
        />
      )}
      <ShapeVisual
        shape={data.shape}
        color={data.color}
        label={isEditing ? "" : data.label}
        selected={selected}
      />
      {isEmpty && !isEditing && (
        <span
          aria-hidden
          className="pointer-events-none absolute inset-0 flex items-center justify-center px-4 text-lg font-medium opacity-60"
          style={{ color: text }}
        >
          <span className="w-full truncate text-center">
            {EMPTY_LABEL_PLACEHOLDER}
          </span>
        </span>
      )}
      {isEditing && (
        <div className="absolute inset-0 flex items-center justify-center px-4">
          <textarea
            ref={textareaRef}
            value={draft}
            rows={1}
            spellCheck={false}
            aria-label="Node label"
            onChange={handleChange}
            onBlur={stopEditing}
            onKeyDown={handleKeyDown}
            className="nodrag nopan h-auto w-full resize-none overflow-hidden border-none bg-transparent p-0 text-center text-lg font-medium outline-none"
            style={{ color: text }}
          />
        </div>
      )}
      {HANDLE_POSITIONS.map(({ id: handleId, position }) => (
        <Handle
          key={handleId}
          id={handleId}
          type="source"
          position={position}
          style={HANDLE_STYLE}
          className="opacity-0 transition-opacity group-hover:opacity-100"
        />
      ))}
    </div>
  );
});
