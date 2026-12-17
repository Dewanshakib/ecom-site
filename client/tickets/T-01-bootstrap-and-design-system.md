# T-01: Bootstrap Next.js 16, Tailwind, shadcn/ui & Zod Client Layer

- **Scope**: `client/`
- **Depends On**: None
- **Reference**: [PRD.md](../PRD.md), [AGENTS.md](../AGENTS.md)

## Goal
Scaffold the `client/` application with **Next.js 16 (latest)**, **pnpm**, **Tailwind CSS**, **shadcn/ui**, and **Zod**, establishing a modern footwear storefront design system and typed API client layer.

## Tasks
1. Load the `shadcn` and `frontend-design` skills before configuring the theme and components.
2. Scaffold Next.js 16 (App Router, TypeScript, Tailwind CSS, `src/` directory) in `client/` using `pnpm`.
3. Install `zod` and initialize `shadcn/ui` with `pnpm dlx shadcn@latest init`.
4. Add core shadcn/ui components needed for checkout:
   - `button`, `card`, `badge`, `separator`, `alert`, `select`, `skeleton`
5. Configure intentional typography, color tokens, and clean editorial spacing in `client/src/app/layout.tsx` and `client/src/app/globals.css`.
6. Create `client/.env.example` with `NEXT_PUBLIC_API_URL=http://localhost:4000`.
7. Create `client/src/lib/schemas.ts` defining Zod schemas for:
   - `UserSchema`, `UsersResponseSchema`
   - `ConfirmOrderRequestSchema`
   - `OrderSchema`, `ConfirmOrderResponseSchema`
   - `ApiErrorSchema`
8. Create `client/src/lib/api.ts` with typed `fetchUsers()` and `confirmOrder({ userId, amount, idempotentKey })` functions that pass the `Idempotent-Key` header and validate responses with Zod.

## Acceptance Criteria
- [ ] `client/` runs on Next.js 16 latest with `pnpm dev` on port `3000`.
- [ ] shadcn/ui components and Tailwind CSS compile cleanly.
- [ ] `src/lib/schemas.ts` and `src/lib/api.ts` pass strict TypeScript checks.
- [ ] `pnpm build` succeeds with zero errors.
- [ ] Changes committed with a clear, atomic `git commit`.
