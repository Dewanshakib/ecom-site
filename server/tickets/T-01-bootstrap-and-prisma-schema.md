# T-01: Bootstrap Hono.js + Prisma v7 PostgreSQL Schema & Seed

- **Scope**: `server/`
- **Depends On**: None
- **Reference**: [PRD.md](../PRD.md), [AGENTS.md](../AGENTS.md)

## Goal
Initialize the `server/` workspace with `pnpm`, Hono.js, TypeScript (ESM), and Prisma v7 configured for standard PostgreSQL (`@prisma/adapter-pg` + `pg`), define the 3 required tables (`User`, `Order`, `Idempotency`), and create an idempotent seed script for 3 demo users.

## Tasks
1. Initialize `server/package.json` with `"type": "module"` and `pnpm` scripts (`dev`, `build`, `start`, `typecheck`, `db:generate`, `db:migrate`, `db:seed`).
2. Install runtime dependencies with `pnpm`:
   - `hono`, `@hono/node-server`, `@hono/zod-openapi`, `@hono/swagger-ui`, `zod`, `@prisma/client@7`, `@prisma/adapter-pg`, `pg`, `dotenv`
3. Install dev dependencies with `pnpm`:
   - `prisma@7`, `typescript`, `tsx`, `@types/node`, `@types/pg`
4. Configure `server/tsconfig.json` (ESM with strict TypeScript).
5. Create `server/.env.example` documenting `DATABASE_URL`, `PORT=4000`, and `CLIENT_ORIGIN=http://localhost:3000`.
6. Create `server/prisma.config.ts` using `defineConfig` and `env("DATABASE_URL")` (standard Postgres, not Prisma Postgres) and wire the seed command.
7. Author `server/prisma/schema.prisma`:
   - `datasource db { provider = "postgresql" }` (no `url` field)
   - `generator client { provider = "prisma-client", output = "../src/generated/prisma" }`
   - `OrderStatus` enum (`pending`, `confirmed`)
   - `User` model (`id`, `name`, `email`, `created_at`, relations)
   - `Order` model (`id`, `user_id`, `amount`, `status`, `created_at`, `updated_at`, relations)
   - `Idempotency` model (`user_id`, `order_id` unique, `request_hash`, `key`, `created_at`, composite PK `@@id([user_id, key])`)
8. Create `server/src/lib/prisma.ts` instantiating `PrismaClient` with `PrismaPg({ connectionString: process.env.DATABASE_URL! })`.
9. Create `server/prisma/seed.ts` that upserts 3 demo users (e.g., Ava Chen, Marcus Reid, Priya Patel).

## Acceptance Criteria
- [ ] `pnpm db:generate` succeeds and outputs the Prisma client to `src/generated/prisma`.
- [ ] With a valid `DATABASE_URL` in `server/.env`, `pnpm db:migrate` creates `User`, `Order`, and `Idempotency` tables with composite PK `(user_id, key)`.
- [ ] `pnpm db:seed` seeds 3 users and is safe to re-run without creating duplicates.
- [ ] `pnpm typecheck` passes with zero errors.
- [ ] Changes committed with a clear, atomic `git commit`.
