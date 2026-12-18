# Mini E-Commerce — Idempotent Order Confirmation

A full-stack demo built to verify and guarantee **no duplicate orders** when confirming a purchase—even under accidental double-clicks, network retries, or concurrent `POST` requests.

## Live Deployment

- **Client (Vercel):** https://ecom-site-alpha-three.vercel.app/
- **Server (Render):** https://ecom-site-08wg.onrender.com
  - Index Page: https://ecom-site-08wg.onrender.com/
  - Swagger UI: https://ecom-site-08wg.onrender.com/ui
  - OpenAPI 3.1 Spec: https://ecom-site-08wg.onrender.com/doc
  - Health Check: https://ecom-site-08wg.onrender.com/health

## Demo User

The checkout flow uses a single seeded demo user passed implicitly by the client on order confirmation (no login or user-picker step required):

- **Name:** `Ava Chen`
- **Email:** `ava.chen@demo-shoes.local`
- **User ID:** `11111111-1111-4111-8111-111111111111`

## How Duplicate Orders Are Prevented

1. **Client-side Idempotency Key:** The Next.js checkout page generates a UUID v4 `Idempotent-Key` header for the purchase attempt and sends it with `POST /api/orders/confirm`.
2. **Canonical Request Hashing:** The server computes a SHA-256 `request_hash` over `{ userId, amount }` (with `amount` in integer cents).
3. **Database-enforced Transaction (`prisma.$transaction`):**
   - `Idempotency` uses a composite primary key `@@id([user_id, key])` and a unique foreign key `order_id` referencing `Order.id`.
   - **First request:** Creates the `Order` (`confirmed`) and `Idempotency` record atomically → `201 Created` (`idempotentReplay: false`).
   - **Retry / duplicate with same payload:** Finds the existing `(user_id, key)` with a matching `request_hash` → rolls back without writing and returns `200 OK` with the existing `order` (`idempotentReplay: true`).
   - **Same key with different payload:** Finds a mismatched `request_hash` → returns `409 Conflict`.
   - **Concurrent race condition:** If two requests race simultaneously, PostgreSQL's unique constraint (`P2002`) rolls back the losing transaction and returns the committed `order` (`200 OK`) or `409 Conflict`.

## Tech Stack

- **Client (`client/`):** Next.js 16, React 19, TypeScript, Tailwind CSS v4, shadcn/ui, Zod
- **Server (`server/`):** Hono.js (`@hono/node-server`), `@hono/zod-openapi`, `@hono/swagger-ui`, Prisma v7 (`@prisma/adapter-pg` + `pg`), PostgreSQL, Zod, TypeScript (ESM / `NodeNext`)

## API Endpoints

| Method | Path | Description | Status Codes |
| --- | --- | --- | --- |
| `GET` | `/` | HTML index page with links to API docs and endpoints | `200` |
| `GET` | `/health` | Liveness check (`{ "status": "ok" }`) | `200` |
| `GET` | `/doc` | OpenAPI 3.1 JSON specification | `200` |
| `GET` | `/ui` | Interactive Swagger UI | `200` |
| `POST` | `/api/orders/confirm` | Idempotently create and confirm an order (`Idempotent-Key` header required) | `201`, `200`, `400`, `404`, `409` |
| `GET` | `/api/orders` | List orders (optional `?userId=` filter) | `200` |

## Local Development

### 1. Server (`server/`)

```bash
cd server
pnpm install
cp .env.example .env   # set DATABASE_URL, PORT, and CLIENT_ORIGIN
pnpm db:migrate
pnpm db:seed
pnpm dev
```

For production builds:

```bash
pnpm build   # compiles TypeScript to dist/
pnpm start   # runs node dist/src/index.js
```

### 2. Client (`client/`)

```bash
cd client
pnpm install
cp .env.example .env   # set NEXT_PUBLIC_API_URL=http://localhost:4000
pnpm dev
```

## Summary of What Was Built

- **Idempotent Order Confirmation Backend (`server/`):** Implemented `POST /api/orders/confirm` and `GET /api/orders` with Zod + OpenAPI validation, Prisma v7 PostgreSQL transactions, SHA-256 request hashing, and `P2002` concurrency handling.
- **Demo Checkout Frontend (`client/`):** Built the single-product shoe checkout UI with product imagery (`shoe.jpg`), implicit demo user handling, `Idempotent-Key` management, and order confirmation/replay feedback.
- **API Docs & System Routes:** Added Swagger UI (`/ui`), OpenAPI spec (`/doc`), liveness check (`/health`), and an HTML landing page (`/`).
- **Production & Deployment Setup:** Configured `tsconfig.json` (`ES2023`, `NodeNext`, `noUncheckedIndexedAccess`), `dist/src/index.js` start script, Prisma production generation, and CORS allowlisting for `https://ecom-site-alpha-three.vercel.app` and `http://localhost:3000`.
