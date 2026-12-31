"use client";

import { useLiveblocksFlow } from "@liveblocks/react-flow";
import {
  Background,
  BackgroundVariant,
  ConnectionMode,
  MiniMap,
  ReactFlow,
} from "@xyflow/react";

import type { CanvasEdge, CanvasNode } from "@/types/canvas";

import "@xyflow/react/dist/style.css";

/**
 * The shared architecture canvas. React Flow is fully controlled by Liveblocks
 * Storage through `useLiveblocksFlow`, so every node and edge edit is
 * broadcast to the other members of the room. Nodes and edges intentionally
 * keep the React Flow defaults for now — custom renderers arrive in later
 * units.
 */
export function Canvas() {
  const { nodes, edges, onNodesChange, onEdgesChange, onConnect, onDelete } =
    useLiveblocksFlow<CanvasNode, CanvasEdge>({ suspense: true });

  return (
    <div className="h-full w-full">
      <ReactFlow<CanvasNode, CanvasEdge>
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        onDelete={onDelete}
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
    </div>
  );
}
