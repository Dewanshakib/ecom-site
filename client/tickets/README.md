# Client Implementation Tickets

Execution roadmap for `client/` (Next.js 16 + Tailwind CSS + shadcn/ui + Zod). Package manager: **`pnpm`**.

## Ticket Index

| ID | Title | Depends On | Status |
| --- | --- | --- | --- |
| [T-01](./T-01-bootstrap-and-design-system.md) | Bootstrap Next.js 16, Tailwind, shadcn/ui & Zod Client Layer | — | Todo |
| [T-02](./T-02-order-confirm-page-and-idempotency.md) | Shoe Order Confirm Page, Demo User & Idempotency Key Flow | T-01 (and Server T-03) | Todo |
| [T-03](./T-03-client-e2e-verification.md) | Client Checkout Flow, `localStorage` & Build Verification | T-02 | Todo |

## Git Best Practice
- Create an atomic `git commit` with a clear, scoped commit message (e.g., `feat(client): bootstrap nextjs 16 and shadcn ui`) after completing and verifying each ticket's code changes.

## Reference Docs
- [PRD.md](../PRD.md)
- [AGENTS.md](../AGENTS.md)
