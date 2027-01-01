"use client";

import {
  BaseEdge,
  EdgeLabelRenderer,
  getSmoothStepPath,
  MarkerType,
  type DefaultEdgeOptions,
  type EdgeMarker,
  type EdgeProps,
} from "@xyflow/react";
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

import { CANVAS_EDGE_TYPE, type CanvasEdge } from "@/types/canvas";

/** Light stroke color for edges (see `ui-context.md`). */
export const EDGE_COLOR = "#f8fafc";

/** Visible stroke width. Edges stay thinner than node outlines by design. */
export const EDGE_STROKE_WIDTH = 1.5;

/**
 * Width of the invisible hit area React Flow draws along every edge. A wider
 * area makes an edge easy to hover and click without thickening the visible
 * line.
 */
const EDGE_INTERACTION_WIDTH = 24;

/** Edge opacity at rest. Hovering or selecting an edge brightens it to 1. */
export const EDGE_REST_OPACITY = 0.55;

/** Arrowhead drawn at the end of every edge. */
export const EDGE_MARKER: EdgeMarker = {
  type: MarkerType.ArrowClosed,
  width: 16,
  height: 16,
  color: EDGE_COLOR,
};

/** Right-angle routing: every corner of the path is a clean 90° turn. */
const EDGE_BORDER_RADIUS = 0;

/** Hint shown in place of a label while an edge without one is active. */
const EMPTY_LABEL_HINT = "Add label";

/** Look of edges drawn between nodes: thin, right-angled, with an arrow. */
export const DEFAULT_EDGE_OPTIONS: DefaultEdgeOptions = {
  type: CANVAS_EDGE_TYPE,
  style: {
    stroke: EDGE_COLOR,
    strokeWidth: EDGE_STROKE_WIDTH,
    strokeLinecap: "round",
  },
  markerEnd: EDGE_MARKER,
};

/** Edge callbacks the custom edge renderer needs, shared through context. */
interface CanvasEdgeActions {
  updateEdgeLabel: (edgeId: string, label: string) => void;
}

const CanvasEdgeActionsContext = createContext<CanvasEdgeActions | null>(null);

/** Provides the canvas edge actions to every rendered edge. */
export const CanvasEdgeActionsProvider = CanvasEdgeActionsContext.Provider;

function useCanvasEdgeActions(): CanvasEdgeActions {
  const actions = useContext(CanvasEdgeActionsContext);

  if (!actions) {
    throw new Error("CanvasEdgeRenderer must render inside the canvas.");
  }

  return actions;
}

/**
 * Renderer for the custom `canvasEdge` type. Edges rest slightly dimmed and
 * brighten while hovered or selected, and the label is rendered through React
 * Flow's `EdgeLabelRenderer` at the path midpoint so it always follows the
 * line. Double-clicking an edge edits its label; the label is saved through the
 * shared edge data, so it reaches collaborators like any other canvas edit.
 */
export const CanvasEdgeRenderer = memo(function CanvasEdgeRenderer({
  id,
  data,
  style,
  selected,
  markerEnd,
  sourceX,
  sourceY,
  sourcePosition,
  targetX,
  targetY,
  targetPosition,
}: EdgeProps<CanvasEdge>) {
  const { updateEdgeLabel } = useCanvasEdgeActions();
  const [isHovered, setIsHovered] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState("");
  const inputRef = useRef<HTMLTextAreaElement>(null);

  // The midpoint coordinates come from the path helper, so the label position
  // always matches the drawn line instead of being calculated by hand.
  const [edgePath, labelX, labelY] = getSmoothStepPath({
    sourceX,
    sourceY,
    sourcePosition,
    targetX,
    targetY,
    targetPosition,
    borderRadius: EDGE_BORDER_RADIUS,
  });

  const label = data?.label ?? "";
  const isActive = selected || isHovered;

  useEffect(() => {
    if (!isEditing) {
      return;
    }

    inputRef.current?.focus();
    inputRef.current?.select();
  }, [isEditing]);

  function startEditing(event: MouseEvent<SVGGElement>) {
    // Keep the double-click from reaching the pane, so editing never also
    // zooms or selects something else.
    event.stopPropagation();
    setDraft(label);
    setIsEditing(true);
  }

  function saveLabel() {
    setIsEditing(false);
    updateEdgeLabel(id, draft.trim());
  }

  function handleChange(event: ChangeEvent<HTMLTextAreaElement>) {
    setDraft(event.target.value);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    // Enter and Escape both commit the label; propagation is stopped so the
    // canvas never reacts to the key.
    if (event.key === "Enter" || event.key === "Escape") {
      event.preventDefault();
      event.stopPropagation();
      saveLabel();
    }
  }

  /** Places label content at the path midpoint, in flow coordinates. */
  const labelPosition: CSSProperties = {
    position: "absolute",
    transform: `translate(-50%, -50%) translate(${labelX}px, ${labelY}px)`,
  };

  return (
    <>
      <g
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        onDoubleClick={startEditing}
      >
        <BaseEdge
          path={edgePath}
          markerEnd={markerEnd}
          interactionWidth={EDGE_INTERACTION_WIDTH}
          style={{
            ...style,
            opacity: isActive ? 1 : EDGE_REST_OPACITY,
            transition: "opacity 150ms ease",
          }}
        />
      </g>
      {isEditing ? (
        <EdgeLabelRenderer>
          <textarea
            ref={inputRef}
            value={draft}
            rows={1}
            spellCheck={false}
            aria-label="Edge label"
            placeholder={EMPTY_LABEL_HINT}
            onChange={handleChange}
            onBlur={saveLabel}
            onKeyDown={handleKeyDown}
            // `nodrag`/`nopan` keep clicks and typing off the canvas drag and
            // pan handlers; the width grows with the label text.
            className="nodrag nopan resize-none overflow-hidden rounded-full border border-surface-border bg-surface py-0.5 text-center text-xs font-medium text-copy-primary outline-none"
            style={{
              ...labelPosition,
              pointerEvents: "all",
              // React Flow's label layer sets `user-select: none`, which the
              // input would inherit.
              userSelect: "text",
              width: `${Math.max(draft.length, EMPTY_LABEL_HINT.length) + 2}ch`,
            }}
          />
        </EdgeLabelRenderer>
      ) : label ? (
        <EdgeLabelRenderer>
          <span
            className="rounded-full border border-surface-border bg-surface px-2 py-0.5 text-xs font-medium text-copy-secondary"
            style={labelPosition}
          >
            {label}
          </span>
        </EdgeLabelRenderer>
      ) : isActive ? (
        <EdgeLabelRenderer>
          <span className="text-xs text-copy-faint" style={labelPosition}>
            {EMPTY_LABEL_HINT}
          </span>
        </EdgeLabelRenderer>
      ) : null}
    </>
  );
});
