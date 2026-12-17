# T-04: Server Idempotency, Concurrency & Swagger Verification

- **Scope**: `server/`
- **Depends On**: [T-03](./T-03-idempotent-order-confirmation.md)
- **Reference**: [PRD.md](../PRD.md), [AGENTS.md](../AGENTS.md)

## Goal
Verify all server endpoints, PostgreSQL schema constraints, transactional idempotency rollback/replay behavior, concurrent duplicate handling, CORS headers, and Swagger UI.

## Tasks
1. **Database & Seed Check**:
   - Confirm `User` has 3 seeded rows and `Order` / `Idempotency` tables exist with `(user_id, key)` composite PK.
2. **Swagger UI & OpenAPI Check**:
   - Verify `GET /doc` returns valid OpenAPI 3.1 JSON and `GET /ui` renders Swagger UI with all routes.
3. **Sequential & Concurrent Idempotency Check**:
   - Send two sequential `POST /api/orders/confirm` requests with the same `Idempotent-Key` and payload → confirm `201` then `200` (`idempotentReplay: true`) with the same `order.id` and only 1 row in `Order`.
   - Send two concurrent `POST /api/orders/confirm` requests with the same `Idempotent-Key` → confirm only 1 `Order` row is created.
   - Reuse the same `Idempotent-Key` with a different `amount` → confirm `409 Conflict`.
4. **Static Checks**:
   - Run `pnpm typecheck` and `pnpm build` with zero errors.

## Acceptance Criteria
- [ ] Zero duplicate orders are created under sequential or concurrent retries.
- [ ] Swagger UI executes `GET /api/users` and `POST /api/orders/confirm` cleanly.
- [ ] `pnpm typecheck` passes with zero errors.
- [ ] Any verification scripts or fixes are committed with a clear, atomic `git commit`.
