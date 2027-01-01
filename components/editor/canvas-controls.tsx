"use client";

import { useCanRedo, useCanUndo, useRedo, useUndo } from "@liveblocks/react";
import { useReactFlow } from "@xyflow/react";
import {
  Maximize,
  Redo2,
  Undo2,
  ZoomIn,
  ZoomOut,
  type LucideIcon,
} from "lucide-react";

import { useKeyboardShortcuts } from "@/hooks/use-keyboard-shortcuts";

/** How long the zoom buttons animate, matched to the zoom shortcuts. */
const ZOOM_DURATION = 200;

/** Pinned to the bottom-left corner of the canvas. */
const BAR_POSITION = "absolute bottom-4 left-4 z-20";

const BUTTON_CLASS =
  "flex size-9 items-center justify-center rounded-full text-copy-muted transition-colors hover:bg-subtle hover:text-copy-primary disabled:pointer-events-none disabled:opacity-40";

interface ControlButtonProps {
  icon: LucideIcon;
  label: string;
  /** Shortcut hint shown in the tooltip, when the action has one. */
  shortcut?: string;
  onClick: () => void;
  disabled?: boolean;
}

function ControlButton({
  icon: Icon,
  label,
  shortcut,
  onClick,
  disabled = false,
}: ControlButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      title={shortcut ? `${label} (${shortcut})` : label}
      className={BUTTON_CLASS}
    >
      <Icon className="h-4 w-4" />
    </button>
  );
}

/**
 * Floating pill with the canvas view and history controls. The zoom group
 * drives the React Flow instance (animated so movement feels smooth) and the
 * history group drives Liveblocks undo/redo, with each history button dimmed
 * while its stack is empty. The same actions are bound to keyboard shortcuts
 * through `useKeyboardShortcuts`.
 */
export function CanvasControls() {
  const reactFlow = useReactFlow();
  const canUndo = useCanUndo();
  const canRedo = useCanRedo();
  const undo = useUndo();
  const redo = useRedo();

  useKeyboardShortcuts({ reactFlow, onUndo: undo, onRedo: redo });

  return (
    <div
      aria-label="Canvas controls"
      className={`${BAR_POSITION} flex items-center gap-1 rounded-full border border-surface-border bg-elevated/95 p-1.5 shadow-lg backdrop-blur`}
    >
      <ControlButton
        icon={ZoomOut}
        label="Zoom out"
        shortcut="-"
        onClick={() => reactFlow.zoomOut({ duration: ZOOM_DURATION })}
      />
      <ControlButton
        icon={Maximize}
        label="Fit view"
        onClick={() => reactFlow.fitView({ duration: ZOOM_DURATION })}
      />
      <ControlButton
        icon={ZoomIn}
        label="Zoom in"
        shortcut="+"
        onClick={() => reactFlow.zoomIn({ duration: ZOOM_DURATION })}
      />
      <span aria-hidden className="mx-1 h-5 w-px bg-surface-border" />
      <ControlButton
        icon={Undo2}
        label="Undo"
        shortcut="Ctrl/Cmd+Z"
        onClick={() => undo()}
        disabled={!canUndo}
      />
      <ControlButton
        icon={Redo2}
        label="Redo"
        shortcut="Ctrl/Cmd+Shift+Z"
        onClick={() => redo()}
        disabled={!canRedo}
      />
    </div>
  );
}
