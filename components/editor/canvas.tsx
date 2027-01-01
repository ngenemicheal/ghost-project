"use client";

import { useLiveblocksFlow } from "@liveblocks/react-flow";
import {
  Background,
  BackgroundVariant,
  ConnectionMode,
  MarkerType,
  MiniMap,
  ReactFlow,
  ReactFlowProvider,
  useReactFlow,
  type DefaultEdgeOptions,
  type NodeTypes,
} from "@xyflow/react";
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  type CSSProperties,
  type DragEvent,
} from "react";

import {
  CanvasNodeActionsProvider,
  CanvasNodeRenderer,
} from "@/components/editor/canvas-node";
import { ShapePanel } from "@/components/editor/shape-panel";
import {
  DEFAULT_NODE_COLOR,
  SHAPE_DRAG_MIME,
  parseShapeDragPayload,
  type CanvasEdge,
  type CanvasNode,
  type NodeColor,
  type NodeShape,
} from "@/types/canvas";

import "@xyflow/react/dist/style.css";

const nodeTypes: NodeTypes = {
  canvasNode: CanvasNodeRenderer,
};

/** Light stroke color for new edges (see `ui-context.md`). */
const EDGE_COLOR = "#f8fafc";

/** Default look for edges drawn between nodes: thin, curved, with an arrow. */
const defaultEdgeOptions: DefaultEdgeOptions = {
  type: "default",
  style: { stroke: EDGE_COLOR, strokeWidth: 1.5, strokeLinecap: "round" },
  markerEnd: {
    type: MarkerType.ArrowClosed,
    width: 16,
    height: 16,
    color: EDGE_COLOR,
  },
};

/** The preview line shown while dragging a new connection, matched to edges. */
const connectionLineStyle: CSSProperties = {
  stroke: EDGE_COLOR,
  strokeWidth: 1.5,
  strokeLinecap: "round",
};

/**
 * How far from a handle a dragged connection can be released, in flow units.
 * React Flow defaults to 20, which makes the 10px handles hard to hit; a wider
 * radius lets users drop anywhere near a handle without pixel-perfect aim.
 */
const connectionRadius = 40;

let nodeSequence = 0;

/** Builds a unique node id from the shape name, a timestamp, and a counter. */
function createCanvasNodeId(shape: NodeShape) {
  nodeSequence += 1;
  return `${shape}-${Date.now()}-${nodeSequence}`;
}

/**
 * The shared architecture canvas. React Flow is fully controlled by Liveblocks
 * Storage through `useLiveblocksFlow`, so every node and edge edit is
 * broadcast to the other members of the room. Dropping a shape from the shape
 * panel creates a new `canvasNode` at the drop position.
 */
function CanvasFlow() {
  const { nodes, edges, onNodesChange, onEdgesChange, onConnect, onDelete } =
    useLiveblocksFlow<CanvasNode, CanvasEdge>({ suspense: true });
  const { screenToFlowPosition } = useReactFlow();

  // Keep the latest nodes in a ref so the label handler can stay stable while
  // still reading the freshest node objects.
  const nodesRef = useRef(nodes);

  useEffect(() => {
    nodesRef.current = nodes;
  }, [nodes]);

  const updateNodeLabel = useCallback(
    (nodeId: string, label: string) => {
      const node = nodesRef.current.find((candidate) => candidate.id === nodeId);

      if (!node) {
        return;
      }

      const item: CanvasNode = { ...node, data: { ...node.data, label } };
      onNodesChange([{ type: "replace", id: nodeId, item }]);
    },
    [onNodesChange],
  );

  const updateNodeColor = useCallback(
    (nodeId: string, color: NodeColor) => {
      const node = nodesRef.current.find((candidate) => candidate.id === nodeId);

      if (!node) {
        return;
      }

      // Swap the whole color pair at once so the node background and its
      // paired text color stay in sync in the shared canvas state.
      const item: CanvasNode = { ...node, data: { ...node.data, color } };
      onNodesChange([{ type: "replace", id: nodeId, item }]);
    },
    [onNodesChange],
  );

  const nodeActions = useMemo(
    () => ({ updateNodeLabel, updateNodeColor }),
    [updateNodeLabel, updateNodeColor],
  );

  // React Flow renders an edge using the `type` stored on it, so edges created
  // before the curved default keep their legacy type (e.g. "smoothstep", which
  // draws rounded corners). Force every edge to the bezier "default" type at
  // render time so the whole canvas uses the same S-curved lines.
  const renderedEdges = useMemo(
    () =>
      edges.map((edge) =>
        edge.type === "default" ? edge : { ...edge, type: "default" },
      ),
    [edges],
  );

  const handleDragOver = useCallback((event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = "copy";
  }, []);

  const handleDrop = useCallback(
    (event: DragEvent<HTMLDivElement>) => {
      event.preventDefault();

      const payload = parseShapeDragPayload(
        event.dataTransfer.getData(SHAPE_DRAG_MIME),
      );

      if (!payload) {
        return;
      }

      const position = screenToFlowPosition({
        x: event.clientX,
        y: event.clientY,
      });

      const node: CanvasNode = {
        id: createCanvasNodeId(payload.shape),
        type: "canvasNode",
        position,
        width: payload.width,
        height: payload.height,
        data: {
          label: "",
          color: DEFAULT_NODE_COLOR,
          shape: payload.shape,
        },
      };

      onNodesChange([{ type: "add", item: node }]);
    },
    [onNodesChange, screenToFlowPosition],
  );

  return (
    <CanvasNodeActionsProvider value={nodeActions}>
      <div
        className="relative isolate h-full w-full overflow-hidden bg-base"
        onDragOver={handleDragOver}
        onDrop={handleDrop}
      >
        <ReactFlow<CanvasNode, CanvasEdge>
          nodes={nodes}
          edges={renderedEdges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onConnect={onConnect}
          onDelete={onDelete}
          nodeTypes={nodeTypes}
          connectionMode={ConnectionMode.Loose}
          connectionRadius={connectionRadius}
          connectionLineStyle={connectionLineStyle}
          defaultEdgeOptions={defaultEdgeOptions}
          fitView
        >
          <Background
            variant={BackgroundVariant.Dots}
            color="var(--border-subtle)"
            gap={20}
            size={1}
          />
          <MiniMap
            className="rounded-xl border border-surface-border"
            bgColor="var(--bg-surface)"
            maskColor="var(--bg-base)"
            nodeColor="var(--border-subtle)"
          />
        </ReactFlow>
        <ShapePanel />
      </div>
    </CanvasNodeActionsProvider>
  );
}

/** Provides the React Flow context the drop handler needs to convert points. */
export function Canvas() {
  return (
    <ReactFlowProvider>
      <CanvasFlow />
    </ReactFlowProvider>
  );
}
