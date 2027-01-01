"use client"

import { Download } from "lucide-react"
import { useEffect, useRef, useState } from "react"

import {
  EDGE_COLOR,
  EDGE_REST_OPACITY,
  EDGE_STROKE_WIDTH,
} from "@/components/editor/canvas-edge"
import { ShapeVisual } from "@/components/editor/canvas-node"
import {
  CANVAS_TEMPLATES,
  type CanvasTemplate,
} from "@/components/editor/starter-templates"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { ScrollArea } from "@/components/ui/scroll-area"
import { NODE_SHAPE_SIZES, type CanvasNode } from "@/types/canvas"

/** Fixed height of every preview; the width follows the card. */
const PREVIEW_HEIGHT = 150
const PREVIEW_PADDING = 12

/** Node size in template coordinates, falling back to the shape's default. */
function nodeSize(node: CanvasNode) {
  const fallback = NODE_SHAPE_SIZES[node.data.shape]
  return {
    width: node.width ?? fallback.width,
    height: node.height ?? fallback.height,
  }
}

interface PreviewBounds {
  minX: number
  minY: number
  width: number
  height: number
}

/** Bounding box of a template, derived from its node positions and sizes. */
function getBounds(nodes: CanvasNode[]): PreviewBounds {
  let minX = Infinity
  let minY = Infinity
  let maxX = -Infinity
  let maxY = -Infinity

  for (const node of nodes) {
    const { width, height } = nodeSize(node)
    minX = Math.min(minX, node.position.x)
    minY = Math.min(minY, node.position.y)
    maxX = Math.max(maxX, node.position.x + width)
    maxY = Math.max(maxY, node.position.y + height)
  }

  return {
    minX,
    minY,
    // Guard against a zero-extent diagram so the fit math stays finite.
    width: Math.max(maxX - minX, 1),
    height: Math.max(maxY - minY, 1),
  }
}

/** Tracks the rendered width of an element so the preview can fit inside it. */
function useMeasuredWidth() {
  const ref = useRef<HTMLDivElement>(null)
  const [width, setWidth] = useState(0)

  useEffect(() => {
    const element = ref.current
    if (!element) {
      return
    }

    const observer = new ResizeObserver(([entry]) => {
      setWidth(entry.contentRect.width)
    })
    observer.observe(element)

    return () => observer.disconnect()
  }, [])

  return [ref, width] as const
}

/**
 * A lightweight diagram preview. Node positions define the bounds, which are
 * scaled to fit the fixed-height viewport; edges are drawn as straight lines
 * between node centers and nodes reuse `ShapeVisual` for their shape and color.
 * No React Flow instance is involved.
 */
function TemplatePreview({ template }: { template: CanvasTemplate }) {
  const [ref, viewportWidth] = useMeasuredWidth()
  const bounds = getBounds(template.nodes)

  const scale =
    viewportWidth > 0
      ? Math.min(
          (viewportWidth - PREVIEW_PADDING * 2) / bounds.width,
          (PREVIEW_HEIGHT - PREVIEW_PADDING * 2) / bounds.height,
        )
      : 0

  const offsetX = (viewportWidth - bounds.width * scale) / 2
  const offsetY = (PREVIEW_HEIGHT - bounds.height * scale) / 2

  const nodesById = new Map(
    template.nodes.map((node) => [node.id, node] as const),
  )

  /** Screen-space center of a node, used to draw edges between nodes. */
  function center(node: CanvasNode) {
    const { width, height } = nodeSize(node)
    return {
      x: offsetX + (node.position.x - bounds.minX + width / 2) * scale,
      y: offsetY + (node.position.y - bounds.minY + height / 2) * scale,
    }
  }

  return (
    <div
      ref={ref}
      aria-hidden
      className="relative w-full overflow-hidden bg-base"
      style={{ height: PREVIEW_HEIGHT }}
    >
      <svg
        width="100%"
        height={PREVIEW_HEIGHT}
        className="absolute inset-0"
        aria-hidden
      >
        {template.edges.map((templateEdge) => {
          const source = nodesById.get(templateEdge.source)
          const target = nodesById.get(templateEdge.target)

          if (!source || !target) {
            return null
          }

          const from = center(source)
          const to = center(target)

          return (
            <line
              key={templateEdge.id}
              x1={from.x}
              y1={from.y}
              x2={to.x}
              y2={to.y}
              stroke={EDGE_COLOR}
              strokeWidth={EDGE_STROKE_WIDTH}
              strokeOpacity={EDGE_REST_OPACITY}
              strokeLinecap="round"
            />
          )
        })}
      </svg>
      {/* Scaled node layer: shapes keep their proportions (and hairline
          strokes) because the whole layer is transformed, not resized. */}
      <div
        className="absolute"
        style={{
          left: offsetX,
          top: offsetY,
          width: bounds.width,
          height: bounds.height,
          transform: `scale(${scale})`,
          transformOrigin: "top left",
        }}
      >
        {template.nodes.map((templateNode) => {
          const { width, height } = nodeSize(templateNode)

          return (
            <div
              key={templateNode.id}
              className="absolute"
              style={{
                left: templateNode.position.x - bounds.minX,
                top: templateNode.position.y - bounds.minY,
                width,
                height,
              }}
            >
              <ShapeVisual
                shape={templateNode.data.shape}
                color={templateNode.data.color}
                label=""
              />
            </div>
          )
        })}
      </div>
    </div>
  )
}

interface StarterTemplatesModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  /** Called with the chosen template; the modal closes itself afterwards. */
  onImport: (template: CanvasTemplate) => void
}

/**
 * Dialog listing the predefined starter templates as a scrollable grid of
 * cards. Each card shows a preview, the template name and description, and a
 * full-width import action that hands the template to the canvas and closes
 * the dialog.
 */
export function StarterTemplatesModal({
  open,
  onOpenChange,
  onImport,
}: StarterTemplatesModalProps) {
  function importTemplate(template: CanvasTemplate) {
    onImport(template)
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex flex-col gap-5 rounded-3xl border border-surface-border bg-surface p-6 text-copy-primary ring-0 sm:max-w-4xl">
        <DialogHeader>
          <DialogTitle className="text-2xl font-semibold text-copy-primary">
            Import Template
          </DialogTitle>
          <DialogDescription className="text-copy-muted">
            Choose a starter template to pre-populate your canvas. Any existing
            nodes will be replaced — use ⌘Z to undo.
          </DialogDescription>
        </DialogHeader>
        <ScrollArea className="-mr-3 max-h-[60vh] pr-3">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            {CANVAS_TEMPLATES.map((template) => (
              <article
                key={template.id}
                className="flex flex-col overflow-hidden rounded-2xl border border-surface-border bg-elevated"
              >
                <TemplatePreview template={template} />
                <div className="flex flex-1 flex-col gap-1 border-t border-surface-border p-4">
                  <h3 className="text-sm font-semibold text-copy-primary">
                    {template.name}
                  </h3>
                  <p className="text-xs leading-relaxed text-copy-muted">
                    {template.description}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => importTemplate(template)}
                  className="flex items-center justify-center gap-2 border-t border-surface-border px-4 py-3 text-sm font-medium text-copy-secondary transition-colors hover:bg-subtle hover:text-copy-primary"
                >
                  <Download className="h-4 w-4" />
                  Import
                </button>
              </article>
            ))}
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  )
}
