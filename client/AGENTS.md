# Client Agent Guide

Use `pnpm` for every install and script in `client/`.

## Context Pointers
- Read [PRD.md](./PRD.md) before building pages, checkout logic, API clients, or Zod schemas.
- Read [tickets/README.md](./tickets/README.md) when picking up or verifying a client ticket (`T-01` through `T-03`).
- Load the `frontend-design` and `shadcn` skills before creating or styling UI components so the checkout page uses intentional visual design and idiomatic shadcn/ui primitives.

## Stack & Architectural Invariants

### Next.js 16, Tailwind & shadcn/ui
- Use Next.js 16 App Router with TypeScript and Tailwind CSS.
- Build UI controls with shadcn/ui components; keep interactive checkout state in focused Client Components (`"use client"`).
- Keep the shoe image area **intentionally empty** (a clean, sized placeholder container with no stock photo or external image URL) so the user can drop in their own image later.

### Demo User & Checkout Contract
- Load seeded demo users from `GET ${NEXT_PUBLIC_API_URL}/api/users` and display the active user's `userId` prominently on the order page.
- Validate all API payloads and responses through Zod schemas in `src/lib/schemas.ts`.
- Read the backend URL from `NEXT_PUBLIC_API_URL` (default `http://localhost:4000`).

### Idempotency Key & Loading State Invariants
- Generate the idempotency key with `crypto.randomUUID()`.
- Persist it in `localStorage` (`ecom_order_idempotency_key`) **only** for the active checkout session; call `localStorage.removeItem("ecom_order_idempotency_key")` immediately after a successful confirmation (`200` or `201`).
- Send the key in the `Idempotent-Key` HTTP header on `POST /api/orders/confirm`.
- Disable the Confirm Order button via a React loading state (`isLoading`) on click until the request settles.
- Guard all `localStorage` access inside client-only effects/handlers so SSR never throws `ReferenceError: localStorage is not defined`.

## Verification & Git Workflow
- Run `pnpm typecheck` (or `pnpm exec tsc --noEmit`) and `pnpm build` with zero errors.
- Confirm in the browser that `localStorage` holds `ecom_order_idempotency_key` before confirmation, sends it in the `Idempotent-Key` header, disables the button while in flight, and removes the key from `localStorage` upon confirmation.
- Commit your code changes with a clear, scoped git commit message after completing each task or ticket (keep commits atomic and verify before committing).
