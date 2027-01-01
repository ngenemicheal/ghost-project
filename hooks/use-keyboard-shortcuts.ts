"use client";

import type { ReactFlowInstance } from "@xyflow/react";
import { useEffect } from "react";

/** How long the zoom shortcuts animate, matched to the control bar buttons. */
const ZOOM_DURATION = 200;

interface UseKeyboardShortcutsOptions {
  /** The canvas instance the zoom shortcuts drive. */
  reactFlow: ReactFlowInstance;
  onUndo: () => void;
  onRedo: () => void;
}

/** True while the event comes from a field the user could be typing in. */
function isTypingTarget(target: EventTarget | null) {
  if (!(target instanceof HTMLElement)) {
    return false;
  }

  return (
    target.isContentEditable ||
    target.tagName === "INPUT" ||
    target.tagName === "TEXTAREA"
  );
}

/**
 * Binds the canvas shortcuts on `window`: `+`/`=` zoom in, `-` zoom out,
 * `Cmd/Ctrl + Z` undo, and `Cmd/Ctrl + Shift + Z` or `Cmd/Ctrl + Y` redo.
 *
 * Shortcuts are ignored while the user is typing in a field, so node labels and
 * edge labels stay editable. The zoom keys are also skipped when a modifier is
 * held, which keeps the browser's own zoom working.
 */
export function useKeyboardShortcuts({
  reactFlow,
  onUndo,
  onRedo,
}: UseKeyboardShortcutsOptions) {
  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (isTypingTarget(event.target)) {
        return;
      }

      const key = event.key.toLowerCase();
      const withModifier = event.metaKey || event.ctrlKey;

      if (withModifier && key === "z") {
        event.preventDefault();
        if (event.shiftKey) {
          onRedo();
        } else {
          onUndo();
        }
        return;
      }

      if (withModifier && key === "y") {
        event.preventDefault();
        onRedo();
        return;
      }

      if (withModifier) {
        return;
      }

      if (event.key === "+" || event.key === "=") {
        event.preventDefault();
        reactFlow.zoomIn({ duration: ZOOM_DURATION });
        return;
      }

      if (event.key === "-") {
        event.preventDefault();
        reactFlow.zoomOut({ duration: ZOOM_DURATION });
      }
    }

    window.addEventListener("keydown", handleKeyDown);

    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [reactFlow, onUndo, onRedo]);
}
