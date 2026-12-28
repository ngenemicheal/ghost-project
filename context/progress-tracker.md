# Progress Tracker

Update this file whenever the current phase, active feature, or implementation state changes.

## Current Phase

- Project Dialogs (04 Project Dialogs)

## Current Goal

- 04 Project Dialogs (`context/feature-specs/04-project-dialogs.md`) — implemented; pending manual verification in browser. 03 Auth still pending manual sign-in verification.

## Completed

- 01 Design System: shadcn/ui (radix-nova, `components.json`) configured; added Button, Card, Dialog, Input, Tabs, Textarea, ScrollArea in `components/ui/` (unmodified); installed `lucide-react`; `lib/utils.ts` exports `cn()`; `globals.css` defines dark-only palette tokens from `ui-context.md` and maps shadcn semantic variables onto them. Typecheck, lint and build pass.
- Removed create-next-app boilerplate: `globals.css` reduced to `@import "tailwindcss";`, default SVGs removed from `public/`, `page.tsx` replaced with a centered "Ghost Project" placeholder.
- 02 Editor: `components/editor/editor-navbar.tsx` (fixed-height navbar, sidebar toggle with PanelLeftOpen/Close), `project-sidebar.tsx` (floating overlay, slide-in, My Projects/Shared tabs with empty states, New Project button), `editor-dialog.tsx` (token-styled dialog pattern with title/description/footer; no concrete dialogs). Not yet mounted in a page. Typecheck and lint pass.
- 03 Auth: installed `@clerk/ui`; `ClerkProvider` (Clerk `dark` theme + CSS-variable overrides in `lib/clerk-appearance.ts`) wraps root layout inside `<Suspense>` (Cache Components); `proxy.ts` protects all routes except sign-in/sign-up paths; `app/(auth)/` two-panel sign-in/sign-up pages; `/` redirects by auth state; `UserButton` in editor navbar; minimal `/editor` page (`editor-shell.tsx`) mounts navbar + sidebar. Typecheck, lint and build pass.
- 04 Project Dialogs: `/editor` home (`editor-home.tsx`: heading, description, New Project button, no cards); `hooks/use-project-dialogs.ts` owns mock project list, dialog/form/loading state; `project-dialogs.tsx` renders Create (live slug preview via `lib/slug.ts`), Rename (prefilled, autofocus, Enter submits) and Delete (destructive confirm) dialogs; sidebar lists mock projects (`lib/mock-projects.ts`) with rename/delete actions for owned projects only, wired to dialogs, plus mobile backdrop scrim that closes on tap. No API calls or persistence (in-memory state only). Typecheck and lint pass.
- Security/maintenance: upgraded Next.js `16.4.0` → `16.5.3` (and `eslint-config-next` to match) to resolve a published advisory; `npm audit --omit=dev` reports 0 vulnerabilities. Set `experimental.agentUpgrade: "security"` in `next.config.ts` (Next.js's default upgrade policy). Pinned `turbopack.root` to the project so a lockfile above the repository is no longer mistaken for the workspace root (removes the build warning). Committed the Next.js-managed blocks in `AGENTS.md` (`agentRules`, `agentUpgrade`, `agentFeedback`). Lint and build pass.

## In Progress

- None.

## Next Up

- Add the next planned feature unit here.

## Open Questions

- `.env.local` has no `NEXT_PUBLIC_CLERK_SIGN_IN_URL` / `SIGN_UP_URL`; `proxy.ts` reads them with `/sign-in` and `/sign-up` fallbacks. Add them if custom paths are wanted.

## Architecture Decisions

- Generated shadcn components import `cn` from the `cn` npm package (shadcn's own, registry-declared); `lib/utils.ts` provides the project `cn()` (clsx + tailwind-merge) for app code.

## Session Notes

- Add context needed to resume work in the next session.
