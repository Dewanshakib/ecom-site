# T-02: CORS, Zod OpenAPI, Swagger UI & Demo Users API

- **Scope**: `server/`
- **Depends On**: [T-01](./T-01-bootstrap-and-prisma-schema.md)
- **Reference**: [PRD.md](../PRD.md), [AGENTS.md](../AGENTS.md)

## Goal
Set up the Hono `OpenAPIHono` application with CORS (allowing `Idempotent-Key`), Swagger UI documentation, a health endpoint, and demo user endpoints so the frontend can retrieve seeded users and their `userId`.

## Tasks
1. Create `server/src/app.ts` using `OpenAPIHono` from `@hono/zod-openapi` and `server/src/index.ts` using `@hono/node-server` (`serve`).
2. Configure `hono/cors` middleware:
   - `origin`: `process.env.CLIENT_ORIGIN ?? "http://localhost:3000"`
   - `allowMethods`: `["GET", "POST", "OPTIONS"]`
   - `allowHeaders`: `["Content-Type", "Idempotent-Key"]`
3. Register global error handler returning the standard `{ error: { code, message } }` JSON envelope.
4. Expose:
   - `GET /health` → `{ status: "ok" }`
   - `GET /doc` → OpenAPI 3.1 JSON document
   - `GET /ui` → Swagger UI (`swaggerUI({ url: "/doc" })`)
5. Define Zod schemas and OpenAPI routes in `server/src/routes/users.ts`:
   - `GET /api/users` → returns `{ users: Array<{ id, name, email }> }`
   - `GET /api/users/:id` → returns `{ user: { id, name, email } }` or `404`

## Acceptance Criteria
- [ ] `pnpm dev` starts the Hono server on port `4000`.
- [ ] `GET /ui` renders Swagger UI showing `/health`, `/api/users`, and `/api/users/{id}`.
- [ ] `GET /api/users` returns the 3 seeded demo users.
- [ ] `OPTIONS /api/orders/confirm` preflight from `http://localhost:3000` with `Access-Control-Request-Headers: Idempotent-Key, Content-Type` succeeds.
- [ ] `pnpm typecheck` passes with zero errors.
- [ ] Changes committed with a clear, atomic `git commit`.
