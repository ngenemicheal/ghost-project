import type { Edge, Node } from "@xyflow/react";

/**
 * Node color pairs from `ui-context.md`. Each pair carries a dark node fill and
 * a vivid contrasting text color so labels stay readable on the dark canvas.
 * The key is the value stored on a node's data, so the pair can be resolved
 * again when the node is rendered.
 */
export const NODE_COLORS = {
  neutral: { fill: "#1F1F1F", text: "#EDEDED" },
  blue: { fill: "#10233D", text: "#52A8FF" },
  purple: { fill: "#2E1938", text: "#BF7AF0" },
  orange: { fill: "#331B00", text: "#FF990A" },
  red: { fill: "#3C1618", text: "#FF6166" },
  pink: { fill: "#3A1726", text: "#F75F8F" },
  green: { fill: "#0F2E18", text: "#62C073" },
  teal: { fill: "#062822", text: "#0AC7B4" },
} as const

export type NodeColor = keyof typeof NODE_COLORS

/** The color new nodes start with. */
export const DEFAULT_NODE_COLOR: NodeColor = "neutral"

/** The shapes a canvas node can take. */
export const NODE_SHAPES = [
  "rectangle",
  "diamond",
  "circle",
  "pill",
  "cylinder",
  "hexagon",
] as const

export type NodeShape = (typeof NODE_SHAPES)[number]

/**
 * Default node size for each shape, used when a shape is dropped onto the
 * canvas. Rectangles stay wider than tall, circles stay square, and diamonds
 * get extra room so centered labels are not clipped by the sloped edges.
 */
export const NODE_SHAPE_SIZES: Record<
  NodeShape,
  { width: number; height: number }
> = {
  rectangle: { width: 220, height: 100 },
  diamond: { width: 200, height: 160 },
  circle: { width: 120, height: 120 },
  pill: { width: 200, height: 80 },
  cylinder: { width: 160, height: 140 },
  hexagon: { width: 200, height: 150 },
}

/**
 * Smallest size a node can be resized to. Keeps a centered label readable and
 * stops the shape outline from collapsing while a node is being resized.
 */
export const MIN_NODE_WIDTH = 80
export const MIN_NODE_HEIGHT = 60

/** Drag data-transfer type used to move a shape from the panel to the canvas. */
export const SHAPE_DRAG_MIME = "application/x-ghost-shape"

/** Payload written by the shape panel and read back by the canvas on drop. */
export interface ShapeDragPayload {
  shape: NodeShape
  width: number
  height: number
}

/** Builds the drag payload for a shape using its default size. */
export function createShapeDragPayload(shape: NodeShape): ShapeDragPayload {
  return { shape, ...NODE_SHAPE_SIZES[shape] }
}

/** Parses and validates a shape drag payload read from the drag data transfer. */
export function parseShapeDragPayload(value: string): ShapeDragPayload | null {
  let parsed: unknown

  try {
    parsed = JSON.parse(value)
  } catch {
    return null
  }

  if (typeof parsed !== "object" || parsed === null) {
    return null
  }

  const { shape, width, height } = parsed as Record<string, unknown>

  if (
    typeof shape !== "string" ||
    !(NODE_SHAPES as readonly string[]).includes(shape) ||
    typeof width !== "number" ||
    typeof height !== "number"
  ) {
    return null
  }

  return { shape: shape as NodeShape, width, height }
}

/**
 * Payload stored on every canvas node. React Flow requires node data to be
 * assignable to `Record<string, unknown>`, so this stays a type alias (object
 * literal types get an implicit index signature, interfaces do not).
 */
export type CanvasNodeData = {
  label: string
  color: NodeColor
  shape: NodeShape
}

/** The custom node type shared by user-created and imported canvas content. */
export type CanvasNode = Node<CanvasNodeData, "canvasNode">

/** Type key of the custom edge renderer registered in the canvas `edgeTypes`. */
export const CANVAS_EDGE_TYPE = "canvasEdge"

/**
 * Payload stored on every canvas edge. The label is optional because edges are
 * created without one. React Flow requires edge data to be assignable to
 * `Record<string, unknown>`, so this stays a type alias.
 */
export type CanvasEdgeData = {
  label?: string
}

/**
 * The custom edge type shared by user-created and imported canvas content.
 * Edges stored before the custom renderer existed carry other types (for
 * example `default`); the canvas normalizes them at render time.
 */
export type CanvasEdge = Edge<CanvasEdgeData, typeof CANVAS_EDGE_TYPE>
