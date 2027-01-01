"use client";

import { useLiveblocksFlow } from "@liveblocks/react-flow";
import {
  Background,
  BackgroundVariant,
  ConnectionMode,
  MiniMap,
  ReactFlow,
  ReactFlowProvider,
  useReactFlow,
  type NodeTypes,
} from "@xyflow/react";
import { useCallback, type DragEvent } from "react";

import { CanvasNodeRenderer } from "@/components/editor/canvas-node";
import { ShapePanel } from "@/components/editor/shape-panel";
import {
  DEFAULT_NODE_COLOR,
  SHAPE_DRAG_MIME,
  parseShapeDragPayload,
  type CanvasEdge,
  type CanvasNode,
  type NodeShape,
} from "@/types/canvas";

import "@xyflow/react/dist/style.css";

const nodeTypes: NodeTypes = {
  canvasNode: CanvasNodeRenderer,
};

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
    <div
      className="relative isolate h-full w-full overflow-hidden bg-base"
      onDragOver={handleDragOver}
      onDrop={handleDrop}
    >
      <ReactFlow<CanvasNode, CanvasEdge>
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        onDelete={onDelete}
        nodeTypes={nodeTypes}
        connectionMode={ConnectionMode.Loose}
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
