# Server Implementation Tickets

Execution roadmap for `server/` (Hono.js + Prisma v7 PostgreSQL + Zod OpenAPI + Swagger UI). Package manager: **`pnpm`**.

## Ticket Index

| ID | Title | Depends On | Status |
| --- | --- | --- | --- |
| [T-01](./T-01-bootstrap-and-prisma-schema.md) | Bootstrap Hono.js + Prisma v7 PostgreSQL Schema & Seed | — | Todo |
| [T-02](./T-02-users-and-swagger-setup.md) | CORS, Zod OpenAPI, Swagger UI & Demo Users API | T-01 | Todo |
| [T-03](./T-03-idempotent-order-confirmation.md) | Transactional Idempotent Order Confirmation API | T-02 | Todo |
| [T-04](./T-04-server-idempotency-verification.md) | Server Idempotency, Concurrency & Swagger Verification | T-03 | Todo |

## Git Best Practice
- Create an atomic `git commit` with a clear, scoped commit message (e.g., `feat(server): bootstrap hono and prisma v7 schema`) after completing and verifying each ticket's code changes.

## Reference Docs
- [PRD.md](../PRD.md)
- [AGENTS.md](../AGENTS.md)
