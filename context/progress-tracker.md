# Progress Tracker

Update this file whenever the current phase, active feature, or implementation state changes.

## Current Phase

- Wire Editor Home (07 Wire Editor Home)

## Current Goal

- 07 Wire Editor Home (`context/feature-specs/07-wire-editor-home.md`) — implemented: `/editor` is a server component that fetches owned and shared projects server-side and passes both lists into the sidebar; a new project-actions hook (`hooks/use-project-actions.ts`) drives create / rename / delete against the project API with navigation and refresh. The room ID equals the project UUID (per decision); the create dialog shows a name-based room-ID preview. 04 Project Dialogs and 03 Auth still pending manual browser verification.

## Completed

- 01 Design System: shadcn/ui (radix-nova, `components.json`) configured; added Button, Card, Dialog, Input, Tabs, Textarea, ScrollArea in `components/ui/` (unmodified); installed `lucide-react`; `lib/utils.ts` exports `cn()`; `globals.css` defines dark-only palette tokens from `ui-context.md` and maps shadcn semantic variables onto them. Typecheck, lint and build pass.
- Removed create-next-app boilerplate: `globals.css` reduced to `@import "tailwindcss";`, default SVGs removed from `public/`, `page.tsx` replaced with a centered "Ghost Project" placeholder.
- 02 Editor: `components/editor/editor-navbar.tsx` (fixed-height navbar, sidebar toggle with PanelLeftOpen/Close), `project-sidebar.tsx` (floating overlay, slide-in, My Projects/Shared tabs with empty states, New Project button), `editor-dialog.tsx` (token-styled dialog pattern with title/description/footer; no concrete dialogs). Not yet mounted in a page. Typecheck and lint pass.
- 03 Auth: installed `@clerk/ui`; `ClerkProvider` (Clerk `dark` theme + CSS-variable overrides in `lib/clerk-appearance.ts`) wraps root layout inside `<Suspense>` (Cache Components); `proxy.ts` protects all routes except sign-in/sign-up paths; `app/(auth)/` two-panel sign-in/sign-up pages; `/` redirects by auth state; `UserButton` in editor navbar; minimal `/editor` page (`editor-shell.tsx`) mounts navbar + sidebar. Typecheck, lint and build pass.
- 04 Project Dialogs: `/editor` home (`editor-home.tsx`: heading, description, New Project button, no cards); `hooks/use-project-dialogs.ts` owns mock project list, dialog/form/loading state; `project-dialogs.tsx` renders Create (live slug preview via `lib/slug.ts`), Rename (prefilled, autofocus, Enter submits) and Delete (destructive confirm) dialogs; sidebar lists mock projects (`lib/mock-projects.ts`) with rename/delete actions for owned projects only, wired to dialogs, plus mobile backdrop scrim that closes on tap. No API calls or persistence (in-memory state only). Typecheck and lint pass.
- Security/maintenance: upgraded Next.js `16.4.0` → `16.5.3` (and `eslint-config-next` to match) to resolve a published advisory; `npm audit --omit=dev` reports 0 vulnerabilities. Set `experimental.agentUpgrade: "security"` in `next.config.ts` (Next.js's default upgrade policy). Pinned `turbopack.root` to the project so a lockfile above the repository is no longer mistaken for the workspace root (removes the build warning). Committed the Next.js-managed blocks in `AGENTS.md` (`agentRules`, `agentUpgrade`, `agentFeedback`). Lint and build pass.
- 05 Prisma: adapted the classic Prisma spec to the **Prisma 8** contract-first stack actually installed (`@prisma/orm-postgres`). Data contract at `app/generated/contract.prisma` (PSL, `// use prisma-8`) now defines `Project` (`ownerId` Clerk id, `name`, `description?`, `status` `ProjectStatus` `DRAFT`/`ARCHIVED` default `DRAFT`, `canvasJsonPath?`, `createdAt`/`updatedAt`; `@@index([ownerId])`, `@@index([createdAt])`) and `ProjectCollaborator` (`project` relation `onDelete: Cascade`, `email`, `createdAt`; `@@unique([projectId, email])`, `@@index([email])`, `@@index([projectId, createdAt])`), replacing the demo `User`/`Post`. Emitted `contract.json` + `contract.d.ts`; `lib/prisma.ts` is a `globalThis`-cached `postgres()` singleton; first migration `migrations/app/20261228T1032_init_project_models` applied (10 operations). ESLint now ignores generated contract types, migration packages, and synced agent-skill dirs. Typecheck, lint and build pass.
- 06 Project APIs: added `lib/projects.ts` (project data-access over the Prisma contract), `app/api/projects/route.ts` (`GET` lists the current user's projects newest-first, `POST` creates one — a missing/blank name defaults to `Untitled Project`) and `app/api/projects/[projectId]/route.ts` (`PATCH` rename, `DELETE`). Handlers use the Clerk `userId` as `ownerId`, return `401` when unauthenticated, `403` for non-owner mutations and `404` for unknown project ids; the schema's `uuid(7)` id strategy is reused (no sequential ids). Backend only — the UI is not wired yet. Typecheck, lint and build pass.
- 07 Wire Editor Home: `app/editor/page.tsx` is now a server component (session read behind `<Suspense>`) that resolves the Clerk `userId` + primary email, then fetches owned projects (`listProjects`) and shared projects (`listSharedProjects`, matched by collaborator email — new helper in `lib/projects.ts`) and passes both lists to `EditorShell` → `ProjectSidebar`. Replaced the mock hook with `hooks/use-project-actions.ts` (renamed "Use Project Actions"): create posts to `/api/projects` then navigates to `/editor/{id}`, rename patches and refreshes, delete removes and redirects to `/editor` for the active room or refreshes otherwise. Create dialog shows a name-based room-ID preview (slug + short suffix); room ID equals the project UUID. `types/project.ts` holds the shared `ProjectSummary`; mock data (`lib/mock-projects.ts`) removed. Bundled the `context/git-workflow.md` step-6 fix (`git merge --ff-only main`). Typecheck, lint and build pass.
- Fix (Editor): hardened the Clerk identity lookup. `currentUser()` makes a live Backend API call that can fail (observed `ClerkAPIResponseError` / `fetch failed`) and was crashing the `/editor` RSC render. New `lib/current-user.ts` exposes `getCurrentUserEmail()` — a `react` `cache()`-wrapped `currentUser()` call that catches failures and returns `undefined`; `app/editor/page.tsx` now uses it, so a failed lookup degrades to an empty shared-projects list instead of a 500. Typecheck, lint and build pass. (Superseded by the session-claim fix below.)
- Fix (Editor, session claim + hydration): replaced the failing `currentUser()` call entirely. `lib/current-user.ts` `getCurrentUserEmail()` now reads `(await auth()).sessionClaims?.primaryEmail`, so no Backend API request is made and the `fetch failed` error cannot occur; a missing claim resolves to `undefined` (empty shared-projects list). The email is exposed via a `primaryEmail` **session claim** (`{{user.primary_email_address}}`) configured in the Clerk Dashboard → Sessions → Customize session token (one-time, external; typed via `types/globals.d.ts` `CustomJwtSessionClaims`). Also fixed the `<UserButton />` hydration mismatch on `/editor`: removed the blanket `<Suspense>` around `<ClerkProvider>` in `app/layout.tsx` (Clerk: without the `dynamic` prop the provider needs no boundary and sits directly in `<body>`) and wrapped `<UserButton />` in its own `<Suspense>`; added `<Suspense>` around `<SignIn />` / `<SignUp />` on the catch-all routes (now required). Typecheck, lint and build pass.
- Fix (Editor, prerender crypto): the `/editor` shell prerender flagged Prisma's internal `crypto.randomUUID()` (`blocking-prerender-crypto`) — with `partialPrefetching` enabled, `auth()` (headers) resolves during runtime prerendering, so the following Prisma query ran inside the prerender. Added `await io()` (`next/cache`) at the top of `EditorHomeData` in `app/editor/page.tsx` so the per-user query runs only on a real request. Typecheck, lint and build pass.

## In Progress

- None.

## Next Up

- 08 Editor Workspace Shell (`context/feature-specs/08-editor-workspace-shell.md`) — build the `/editor/[roomId]` workspace shell with server-side access checks so created projects have a destination (the create flow already navigates to `/editor/{id}`).

## Open Questions

- `.env.local` has no `NEXT_PUBLIC_CLERK_SIGN_IN_URL` / `SIGN_UP_URL`; `proxy.ts` reads them with `/sign-in` and `/sign-up` fallbacks. Add them if custom paths are wanted.

## Architecture Decisions

- Generated shadcn components import `cn` from the `cn` npm package (shadcn's own, registry-declared); `lib/utils.ts` provides the project `cn()` (clsx + tailwind-merge) for app code.

## Session Notes

- Add context needed to resume work in the next session.
