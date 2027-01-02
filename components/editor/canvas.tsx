"use client";

import { useUpdateMyPresence } from "@liveblocks/react";
import { useLiveblocksFlow } from "@liveblocks/react-flow";
import {
  Background,
  BackgroundVariant,
  ConnectionMode,
  ReactFlow,
  ReactFlowProvider,
  useReactFlow,
  type EdgeTypes,
  type NodeTypes,
} from "@xyflow/react";
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  type CSSProperties,
  type DragEvent,
  type MouseEvent,
} from "react";

import { CanvasControls } from "@/components/editor/canvas-controls";
import { CanvasCursors } from "@/components/editor/canvas-cursors";
import {
  CanvasEdgeActionsProvider,
  CanvasEdgeRenderer,
  DEFAULT_EDGE_OPTIONS,
  EDGE_COLOR,
  EDGE_MARKER,
  EDGE_STROKE_WIDTH,
} from "@/components/editor/canvas-edge";
import {
  CanvasNodeActionsProvider,
  CanvasNodeRenderer,
} from "@/components/editor/canvas-node";
import { PresenceAvatars } from "@/components/editor/presence-avatars";
import { ShapePanel } from "@/components/editor/shape-panel";
import type { CanvasTemplate } from "@/components/editor/starter-templates";
import { StarterTemplatesModal } from "@/components/editor/starter-templates-modal";
import {
  CANVAS_EDGE_TYPE,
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

const edgeTypes: EdgeTypes = {
  canvasEdge: CanvasEdgeRenderer,
};

/** The preview line shown while dragging a new connection, matched to edges. */
const connectionLineStyle: CSSProperties = {
  stroke: EDGE_COLOR,
  strokeWidth: EDGE_STROKE_WIDTH,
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

/** Props shared by `Canvas` and its inner `CanvasFlow`. */
interface CanvasFlowProps {
  /** Whether the starter templates dialog is open. */
  isStarterTemplatesOpen: boolean;
  onStarterTemplatesOpenChange: (open: boolean) => void;
}

/**
 * The shared architecture canvas. React Flow is fully controlled by Liveblocks
 * Storage through `useLiveblocksFlow`, so every node and edge edit is
 * broadcast to the other members of the room. Dropping a shape from the shape
 * panel creates a new `canvasNode` at the drop position.
 */
function CanvasFlow({
  isStarterTemplatesOpen,
  onStarterTemplatesOpenChange,
}: CanvasFlowProps) {
  const { nodes, edges, onNodesChange, onEdgesChange, onConnect, onDelete } =
    useLiveblocksFlow<CanvasNode, CanvasEdge>({ suspense: true });
  const { screenToFlowPosition, fitView } = useReactFlow();
  const updateMyPresence = useUpdateMyPresence();

  // Broadcast the pointer position to the room as flow coordinates so other
  // members can draw this user's cursor, and clear it when the pointer leaves
  // the canvas so remote cursors disappear.
  const handleMouseMove = useCallback(
    (event: MouseEvent) => {
      updateMyPresence({
        cursor: screenToFlowPosition({ x: event.clientX, y: event.clientY }),
      });
    },
    [updateMyPresence, screenToFlowPosition],
  );

  const handleMouseLeave = useCallback(() => {
    updateMyPresence({ cursor: null });
  }, [updateMyPresence]);

  // Keep the latest nodes and edges in refs so the label handlers can stay
  // stable while still reading the freshest objects.
  const nodesRef = useRef(nodes);
  const edgesRef = useRef(edges);

  useEffect(() => {
    nodesRef.current = nodes;
  }, [nodes]);

  useEffect(() => {
    edgesRef.current = edges;
  }, [edges]);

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

  const updateEdgeLabel = useCallback(
    (edgeId: string, label: string) => {
      const edge = edgesRef.current.find((candidate) => candidate.id === edgeId);

      if (!edge) {
        return;
      }

      const item: CanvasEdge = { ...edge, data: { ...edge.data, label } };
      onEdgesChange([{ type: "replace", id: edgeId, item }]);
    },
    [onEdgesChange],
  );

  const nodeActions = useMemo(
    () => ({ updateNodeLabel, updateNodeColor }),
    [updateNodeLabel, updateNodeColor],
  );

  const edgeActions = useMemo(() => ({ updateEdgeLabel }), [updateEdgeLabel]);

  // React Flow renders an edge using the `type` and marker stored on it, so
  // edges created before the custom renderer existed keep their legacy shape
  // (e.g. "default" with no arrow). Normalize both at render time — without
  // touching the stored values — so old and new lines look the same.
  const renderedEdges = useMemo(
    () =>
      edges.map((edge): CanvasEdge =>
        edge.type === CANVAS_EDGE_TYPE && edge.markerEnd
          ? edge
          : {
              ...edge,
              type: CANVAS_EDGE_TYPE,
              markerEnd: edge.markerEnd ?? EDGE_MARKER,
            },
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

  // Replaces the whole canvas with a starter template: the current nodes and
  // edges are dropped from the shared room first, then the template's content
  // is added through the same change handlers as any other canvas edit.
  const importTemplate = useCallback(
    (template: CanvasTemplate) => {
      onDelete({ nodes: nodesRef.current, edges: edgesRef.current });
      onNodesChange(
        template.nodes.map((item) => ({ type: "add" as const, item })),
      );
      onEdgesChange(
        template.edges.map((item) => ({ type: "add" as const, item })),
      );

      // Wait a frame so React Flow mounts and measures the new nodes before
      // framing them.
      window.requestAnimationFrame(() => {
        fitView({ padding: 0.2, duration: 200 });
      });
    },
    [onDelete, onNodesChange, onEdgesChange, fitView],
  );

  return (
    <CanvasNodeActionsProvider value={nodeActions}>
      <CanvasEdgeActionsProvider value={edgeActions}>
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
            edgeTypes={edgeTypes}
            connectionMode={ConnectionMode.Loose}
            connectionRadius={connectionRadius}
            connectionLineStyle={connectionLineStyle}
            defaultEdgeOptions={DEFAULT_EDGE_OPTIONS}
            onMouseMove={handleMouseMove}
            onMouseLeave={handleMouseLeave}
            fitView
          >
            <Background
              variant={BackgroundVariant.Dots}
              color="var(--border-subtle)"
              gap={20}
              size={1}
            />
          </ReactFlow>
          <CanvasCursors />
          <div className="absolute right-4 top-4 z-20">
            <PresenceAvatars />
          </div>
          <CanvasControls />
          <ShapePanel />
          <StarterTemplatesModal
            open={isStarterTemplatesOpen}
            onOpenChange={onStarterTemplatesOpenChange}
            onImport={importTemplate}
          />
        </div>
      </CanvasEdgeActionsProvider>
    </CanvasNodeActionsProvider>
  );
}

/** Provides the React Flow context the drop handler needs to convert points. */
export function Canvas({
  isStarterTemplatesOpen,
  onStarterTemplatesOpenChange,
}: CanvasFlowProps) {
  return (
    <ReactFlowProvider>
      <CanvasFlow
        isStarterTemplatesOpen={isStarterTemplatesOpen}
        onStarterTemplatesOpenChange={onStarterTemplatesOpenChange}
      />
    </ReactFlowProvider>
  );
}
