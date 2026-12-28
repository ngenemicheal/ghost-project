Prisma 8 is already installed. Add the project data models, the cached Prisma client, and the first migration.

> This project uses **Prisma 8** (`@prisma/orm-postgres`) — the contract-first ORM. There is no `schema.prisma` / `@prisma/client` / `@prisma/adapter-pg` / Accelerate stack. The data contract is authored in Prisma Schema Language and emitted to `contract.json` + `contract.d.ts`, and the runtime client is created with `postgres()` from `@prisma/orm-postgres/runtime`.

## Models

Edit the data contract at `app/generated/contract.prisma`.

Add `Project`:

- `id` — `Uuid`, generated with `uuid(7)`
- `ownerId` — Clerk user ID (`String`)
- `name` — `String`
- `description` — optional `String`
- `status` — `ProjectStatus` enum: `DRAFT`, `ARCHIVED`, default `DRAFT`
- `canvasJsonPath` — optional `String` for future canvas blob storage
- `createdAt` / `updatedAt` — timestamps
- indexes on owner ID and creation date

Add `ProjectCollaborator`:

- `id` — `Uuid`, generated with `uuid(7)`
- `project` relation with cascade delete
- `email` — `String`
- `createdAt` — timestamp
- unique constraint on project/email
- indexes on email and project/date

Do not add extra fields unless required by Prisma.

## Contract emit

Regenerate the contract artefacts after every contract edit:

```bash
npm run contract:emit   # prisma contract emit
```

This writes `app/generated/contract.json` (runtime IR) and `app/generated/contract.d.ts` (types). Commit both.

## Prisma Client

Create `lib/prisma.ts` as a cached singleton.

- Validate the emitted JSON once: `contractFromJson<Contract>(contractJson)` (the JSON is imported with `with { type: 'json' }`).
- Construct one client: `postgres({ contract, url: process.env['DATABASE_URL']! })`. The factory connects lazily, so it is safe at module load.
- Cache the client on `globalThis` in development so Next.js hot reloads reuse it.

## Migration

Author and apply the first migration:

```bash
npx prisma migration plan --name init_project_models
npx prisma db migrate
```

## Dependencies

Already installed (Prisma 8):

- `prisma` (CLI)
- `@prisma/orm-postgres` (plus `@prisma/orm-family-sql`, `@prisma/orm-target-postgres`, `@prisma/orm-framework`, `@prisma/orm-toolchain`)
- `pg`, `@types/pg`, `dotenv`, `temporal-polyfill`

## Check When Done

- contract has both models with correct relations and indexes
- `lib/prisma.ts` exports one cached Prisma instance
- migration runs successfully
- `npm run build` passes
