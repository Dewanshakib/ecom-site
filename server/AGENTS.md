# Server Agent Guide

Use `pnpm` for every install and script in `server/`.

## Context Pointers
- Read [PRD.md](./PRD.md) before designing endpoints, changing the database schema, modifying idempotency behavior, or updating Swagger docs.
- Read [tickets/README.md](./tickets/README.md) when picking up or verifying a server ticket (`T-01` through `T-04`).

## Stack & Architectural Invariants

### Prisma v7 + Standard PostgreSQL
- Target standard PostgreSQL with `@prisma/adapter-pg` and `pg`; use `DATABASE_URL` from `.env` (never configure Prisma Postgres or Accelerate).
- Keep `"type": "module"` in `package.json`.
- Put the datasource URL in `prisma.config.ts` via `defineConfig` and `env("DATABASE_URL")`; omit `url` from `datasource db` in `prisma/schema.prisma`.
- Use `provider = "prisma-client"` in `schema.prisma` with an explicit `output` (e.g., `../src/generated/prisma`) and instantiate `PrismaClient` with `new PrismaPg({ connectionString: process.env.DATABASE_URL! })`.
- Keep `prisma/seed.ts` idempotent via `upsert` with deterministic emails so re-seeding never duplicates the 3 demo users.

### Database & Idempotency Contract
- Enforce the composite primary key `@@id([user_id, key])` on `Idempotency` and a unique foreign key `order_id` → `Order.id`.
- Read the idempotency key from the `Idempotent-Key` HTTP header (validate with Zod).
- Run idempotency validation and order confirmation inside `prisma.$transaction`:
  - Existing `(user_id, key)` with matching `request_hash` → roll back without writing and return `200 OK` with the existing `order` and `idempotentReplay: true`.
  - Existing `(user_id, key)` with different `request_hash` → roll back and return `409 Conflict`.
  - Concurrent race hitting Prisma unique constraint `P2002` on `(user_id, key)` → transaction rolls back automatically; fetch the committed `(user_id, key)` row and return `200 OK` (hash match) or `409 Conflict` (hash mismatch).
- Compute `request_hash` with Node's built-in `crypto.createHash("sha256")` over canonical `{ userId, amount }`.

### Hono, OpenAPI & CORS
- Define routes with `@hono/zod-openapi` so Zod validation and the `/doc` OpenAPI spec stay in a single source of truth; mount Swagger UI at `/ui`.
- Configure `hono/cors` to explicitly allow the `Idempotent-Key` and `Content-Type` headers from `CLIENT_ORIGIN` (default `http://localhost:3000`).
- Store money in integer minor units (`amount` in cents) across DB, Zod schemas, and API responses.

## Verification & Git Workflow
- Run `pnpm typecheck` (or `pnpm exec tsc --noEmit`) and confirm zero TypeScript errors.
- Confirm `/doc` returns valid OpenAPI JSON and `/ui` renders Swagger UI.
- Verify sequential and concurrent duplicate `POST /api/orders/confirm` requests leave exactly one `Order` row.
- Commit your code changes with a clear, scoped git commit message after completing each task or ticket (keep commits atomic and verify before committing).
