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

/** The custom edge type shared by user-created and imported canvas content. */
export type CanvasEdge = Edge<Record<string, unknown>, "canvasEdge">
