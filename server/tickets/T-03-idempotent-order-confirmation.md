# T-03: Transactional Idempotent Order Confirmation API

- **Scope**: `server/`
- **Depends On**: [T-02](./T-02-users-and-swagger-setup.md)
- **Reference**: [PRD.md](../PRD.md), [AGENTS.md](../AGENTS.md)

## Goal
Implement `POST /api/orders/confirm` and `GET /api/orders` using Zod OpenAPI validation and a Prisma interactive transaction (`prisma.$transaction`) that validates `(user_id, key)`, rolls back on existing key, and returns the existing order data safely.

## Tasks
1. Create `server/src/lib/hash.ts` with a deterministic SHA-256 helper:
   - `computeOrderRequestHash({ userId, amount })` using `node:crypto` `createHash("sha256")`.
2. Create `server/src/routes/orders.ts` with Zod schemas registered on `OpenAPIHono`:
   - Header schema requiring `idempotent-key` (UUID string, documented as `Idempotent-Key` in OpenAPI).
   - Body schema `{ userId: z.string().uuid(), amount: z.number().int().positive() }`.
   - Response schemas for `201`, `200`, `400`, `404`, `409`.
3. Implement transactional idempotency service in `server/src/services/order.service.ts`:
   - Verify `User` exists (`404` if not found).
   - Execute `prisma.$transaction(async (tx) => { ... })`:
     - Look up `tx.idempotency.findUnique({ where: { user_id_key: { user_id: userId, key } }, include: { order: true } })`.
     - If found and `request_hash !== requestHash` → throw `IdempotencyConflictError` (rolls back transaction → `409`).
     - If found and `request_hash === requestHash` → throw `IdempotentReplaySignal(existing.order)` (rolls back transaction with zero writes → catch and return `200` with `{ idempotentReplay: true, order }`).
     - If not found → create `Order` (`status: "confirmed"`) and create `Idempotency` (`user_id`, `key`, `order_id`, `request_hash`), return `201` with `{ idempotentReplay: false, order }`.
   - Catch Prisma unique violation `P2002` (concurrent race on `(user_id, key)` where Prisma rolled back the losing transaction): query the committed `Idempotency` + `Order` record and return `200` on hash match or `409` on hash mismatch.
4. Add `GET /api/orders` (optional `?userId=` query param) to inspect confirmed orders during testing.
5. Mount order routes in `server/src/app.ts` so they appear in Swagger UI (`/ui`).

## Acceptance Criteria
- [ ] First `POST /api/orders/confirm` with a new `Idempotent-Key` returns `201` with `idempotentReplay: false` and creates 1 `Order` (`confirmed`) + 1 `Idempotency` row.
- [ ] Second `POST /api/orders/confirm` with the same `Idempotent-Key` and payload rolls back without writing and returns `200` with `idempotentReplay: true` and the identical `order.id`.
- [ ] Reusing the same `Idempotent-Key` with a different `amount` returns `409 Conflict` and creates no new order.
- [ ] Missing or invalid `Idempotent-Key` header returns `400 Bad Request`.
- [ ] Sending 2 concurrent requests with the same `Idempotent-Key` results in exactly 1 `Order` row in PostgreSQL.
- [ ] `POST /api/orders/confirm` and `GET /api/orders` are documented and executable in Swagger UI (`/ui`).
- [ ] Changes committed with a clear, atomic `git commit`.
