# UI Context

## Theme

Dark only. No light mode. The visual language is a dark technical workspace — near-black backgrounds, layered surfaces, and vivid accent colors for interactive elements.

All colors are defined as CSS custom properties in `globals.css` and mapped to Tailwind tokens via `@theme inline`. Components must use these tokens — no hardcoded hex values or raw Tailwind color classes like `zinc-*`.

| Role             | CSS Variable           | Hex / Value               |
| ---------------- | ---------------------- | ------------------------- |
| Page background  | `--bg-base`            | `#080809`                 |
| Surface          | `--bg-surface`         | `#111114`                 |
| Elevated surface | `--bg-elevated`        | `#18181c`                 |
| Subtle surface   | `--bg-subtle`          | `#1e1e23`                 |
| Default border   | `--border-default`     | `#2a2a30`                 |
| Subtle border    | `--border-subtle`      | `#3a3a42`                 |
| Primary text     | `--text-primary`       | `#f0f0f4`                 |
| Secondary text   | `--text-secondary`     | `#c0c0cc`                 |
| Muted text       | `--text-muted`         | `#808090`                 |
| Faint text       | `--text-faint`         | `#505060`                 |
| Brand accent     | `--accent-primary`     | `#00c8d4` (cyan)          |
| Brand dim        | `--accent-primary-dim` | `rgba(0, 200, 212, 0.12)` |
| AI accent        | `--accent-ai`          | `#6457f9` (indigo-purple) |
| AI text          | `--accent-ai-text`     | `#8b82ff`                 |
| Error            | `--state-error`        | `#ff4d4f`                 |
| Success          | `--state-success`      | `#34d399`                 |
| Warning          | `--state-warning`      | `#fbbf24`                 |

Tailwind utility names map to these variables. Use `bg-base`, `bg-surface`, `text-copy-primary`, `text-copy-muted`, `border-surface-border`, `text-brand`, `bg-accent-dim`, etc.

## Typography

| Role      | Font       | CSS Variable        |
| --------- | ---------- | ------------------- |
| UI text   | Geist Sans | `--font-geist-sans` |
| Code/mono | Geist Mono | `--font-geist-mono` |

Both fonts are loaded via `next/font/google` and applied as CSS variables on the `<html>` element. The base `body` uses Geist Sans with `antialiased`.

## Border Radius

Radius increases with surface depth — smaller for inner elements, larger for outer containers.

| Context           | Class         |
| ----------------- | ------------- |
| Inline / small UI | `rounded-xl`  |
| Cards / panels    | `rounded-2xl` |
| Modal / overlay   | `rounded-3xl` |

## Canvas

### Node Color Palette

8 defined color pairs. Each pair specifies a dark node fill and a vivid contrasting text color tuned for readability on the dark canvas. Defined in `types/canvas.ts` as `NODE_COLORS`.

| Node fill | Text color | Character              |
| --------- | ---------- | ---------------------- |
| `#1F1F1F` | `#EDEDED`  | Neutral dark (default) |
| `#10233D` | `#52A8FF`  | Blue                   |
| `#2E1938` | `#BF7AF0`  | Purple                 |
| `#331B00` | `#FF990A`  | Orange                 |
| `#3C1618` | `#FF6166`  | Red                    |
| `#3A1726` | `#F75F8F`  | Pink                   |
| `#0F2E18` | `#62C073`  | Green                  |
| `#062822` | `#0AC7B4`  | Teal                   |

Default node color: `#1F1F1F` with `#EDEDED` text.

### Node Color Toolbar

A small floating palette appears just above a selected node, showing one swatch per `NODE_COLORS` pair. Picking a swatch updates both the node background and its paired text color through the collaborative canvas state — no server call. The active swatch is ringed in its pair's text color; hovering a swatch shows a tight glow in the same color. The toolbar sits slightly above the node (offset ~12px) without overlapping it, stays a constant size regardless of zoom, and its interactions never drag the node or pan the canvas.

### Edge Style

Edges are drawn by a custom `canvasEdge` renderer using React Flow's smooth-step path with a border radius of `0`, so lines route in clean right angles. Default edge color: `#f8fafc`; stroke width is thin (1.5px) with rounded ends — edges are visually secondary to nodes. Every edge ends in a closed arrow marker. Edges rest slightly dimmed (55% opacity) and brighten to full opacity while hovered or selected. A wider invisible interaction path runs along each edge, so edges are easy to hover and click without thickening the visible line.

### Edge Labels

An edge label is optional text stored on the edge's own data. Double-clicking an edge opens an inline input at the path midpoint; the label is saved on blur, Enter, or Escape. Saved labels render as small pill badges on the line, and a faint `Add label` hint appears when a hovered or selected edge has no label. Label positioning comes from React Flow's `EdgeLabelRenderer` and the path's midpoint coordinates — never calculated by hand — and label interactions never drag the node or pan the canvas.

### Node Shapes

6 supported shapes, defined in `types/canvas.ts` as `NODE_SHAPES`. Complex shapes (diamond, hexagon, cylinder) are rendered as inline SVGs rather than CSS borders.

- `rectangle` — default general-purpose node
- `diamond` — decision / gateway
- `circle` — event / endpoint
- `pill` — service / process
- `cylinder` — database / storage
- `hexagon` — external system / boundary

### Connection Handles

Small white circular handles, hidden by default, revealed on node hover. Appear at all four sides of a node.

### Canvas Background

React Flow `<Background>` component, dots variant. The canvas fills its region edge-to-edge on the base background color — no border, rounding, or shadow. React Flow's dot layer uses `z-index: -1`, so the canvas wrapper applies `isolate` to contain it and keep the dots painting above the wrapper's background.

### Canvas Controls

A pill-shaped control bar floats at the bottom-left of the canvas (`bottom-4 left-4`), where the Projects panel may cover it while open. It holds two groups split by a thin divider: zoom out / fit view / zoom in, then undo / redo. Zoom actions run through the React Flow instance with a short animation (~200ms) so movement feels smooth; undo and redo run through Liveblocks history and each history button is dimmed (40% opacity, no pointer events) while its stack is empty. The same actions are bound to window shortcuts — `+`/`=`, `-`, `Cmd/Ctrl + Z`, `Cmd/Ctrl + Shift + Z` and `Cmd/Ctrl + Y` — which are ignored while a label input or textarea has focus, and the zoom keys are skipped when a modifier is held so browser zoom still works. No minimap is rendered.

### Starter Templates

A `Templates` navbar pill opens an "Import Template" dialog (wider than the standard modal, `sm:max-w-4xl`) listing the predefined diagrams from `CANVAS_TEMPLATES` in a scrollable three-column grid of cards. Each card stacks a full-bleed preview on a `bg-base` band, a divider, the template name and description, and a full-width Import footer. The preview is drawn without a React Flow instance: bounds come from the node positions and sizes, the diagram is fit into a fixed-height viewport, edges are straight lines between node centers, and nodes reuse `ShapeVisual` through a single scaled layer. Importing a template replaces the whole canvas: the current nodes and edges are cleared from the collaborative room first, then the template's content is added, and the view fits the new diagram.

### Presence Avatars

A display-only participant group floats in the canvas top-right corner (`absolute right-4 top-4`), kept off the shared navbar so only the canvas view shows it. It lists the room's other members — resolved from Liveblocks presence and filtered against the current Clerk user id — as an overlapping avatar stack (up to five, then a `+N` overflow chip). Each avatar uses the member's profile photo, falling back to initials over their presence color, and carries a near-black ring so it stays readable on the dark canvas. The current user is shown once, by the Clerk `UserButton`, sized to match the 32px avatars; a thin divider separates the collaborator stack from the `UserButton`, and appears only when at least one collaborator is present (otherwise just the `UserButton` is shown). Collaborator avatars are not interactive.

### Live Cursors

Other members' pointers appear on the canvas as a small colored arrow with the member's name in an attached badge, both tinted with that member's presence color. Cursor positions live in Presence as flow coordinates and are drawn through the viewport transform, so each cursor stays pinned to the same canvas point while remaining a constant size on screen. A user's own cursor is never drawn, and a pointer is broadcast only while it is over the canvas — leaving the canvas clears it. The editor home still has no presence UI.

## AI Workspace Sidebar

The right-hand panel (`w-[26rem]`) is an "AI Workspace" card (`bg-base/95`, `border-surface-border`, backdrop blur, the same `shadow-xl` as the Projects panel; header title `text-copy-primary`, subtitle `text-copy-muted`, a small bot icon, and a close button on the right). It uses the AI accent tokens (`bg-ai`, `text-ai-text`) throughout. Two tabs sit under the header:

- **AI Architect** — a scrollable chat area with an empty state (bot icon, short description, and soft pills for the starter prompts `Design an e-commerce backend`, `Create a chat app architecture`, `Build a CI/CD pipeline`, styled `bg-subtle` + `text-ai-text`). User messages are right-aligned (`bg-accent-dim`, `border-2 border-brand/50`, `text-copy-primary`); assistant messages are left-aligned (`bg-elevated`, `border-surface-border`, `text-ai-text`). The composer is an auto-resizing textarea (~72px min, ~160px max) where `Enter` submits and `Shift+Enter` inserts a newline, with a solid AI-accent send button (`bg-ai text-white`).
- **Specs** — a full-width `Generate Spec` button (`bg-ai text-white`) above a demo spec card (`bg-elevated`, `border-surface-border`) with a file icon, title, short snippet, and a disabled download action.

The panel is presentational only — no backend, Liveblocks, or AI generation is wired up (spec 20).

## Component Library

shadcn/ui on top of Tailwind. No custom design system. Components live in `components/ui/`. Use the `shadcn` CLI to add new components rather than writing them from scratch.

## Layout Patterns

- Editor workspace: full-viewport infinite canvas. A top navbar sits above a canvas that fills all remaining space edge-to-edge on the base background with no padding, border, rounding, or shadow. The Projects sidebar (left, `w-80`) and AI Copilot sidebar (right, `w-[26rem]`) float *over* the canvas as rounded, translucent, backdrop-blurred cards inset ~12px from the top/bottom/outer edges (`absolute` + `z-40` with an inner `rounded-2xl border shadow-xl` card) that slide fully off-screen when collapsed; the canvas is never pushed or shrunk and its dots show around the cards. The control bar floats at the bottom-left, and the shape panel floats at the bottom-center.
- Editor home (`/editor`): keeps the legacy slide-in drawer for the project list (overlay on small screens).
- Modals and dialogs: centered overlay, `rounded-3xl`, dark background with backdrop blur.
- Navbar: top bar with a subtle bottom border separating it from the canvas. The sidebar toggle is a bordered square icon button; Templates and Share are outline pills; the AI toggle is a cyan rounded-full pill.

## Icons

Lucide React. Stroke-based icons only — no filled variants. Icon sizes: `h-4 w-4` for inline, `h-5 w-5` for buttons, `h-8 w-8` for feature icons in empty states.
