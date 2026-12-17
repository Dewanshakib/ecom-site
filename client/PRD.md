# Client PRD — Mini E-Commerce Order Confirmation Demo

## 1. Overview
The frontend application (`client/`) is a modern, focused mini e-commerce order confirmation demo built with **Next.js 16**, **Tailwind CSS**, **shadcn/ui**, and **Zod**. It presents a clean checkout confirmation experience for **1 pair of shoes**, displays the active **demo user (including `userId`)**, and implements client-side **idempotency key management** (`crypto.randomUUID()` + `localStorage`) paired with a loading-disabled confirmation button.

## 2. Tech Stack
- **Package Manager**: `pnpm`
- **Framework**: Next.js 16 (latest, App Router, React 19, TypeScript)
- **Styling**: Tailwind CSS
- **Component Library**: shadcn/ui
- **Validation**: Zod (request payloads, API response validation, env config)
- **Visual Design**: Modern editorial footwear checkout UI guided by the `frontend-design` and `shadcn` skills

## 3. Scope & User Experience

### 3.1 Order Confirmation Page (`/`)
The primary view is a single-page Order Confirmation experience for **1 pair of shoes**:

1. **Product Summary (1 Pair of Shoes)**
   - Product title (e.g., *Aero Stride Runner — Limited Edition*), size/variant summary (e.g., *Size US 10 · Qty: 1 Pair*), and formatted price (e.g., `$149.00`, backed by `14900` cents).
   - **Empty Image Placeholder**: Reserve a clean, framed image container (e.g., `aspect-[4/3]` or `aspect-square`) intentionally left **empty** (no stock photo or external URL) with subtle styling so the user can drop in their own shoe image later without layout shift.
2. **Demo User Panel**
   - Fetches seeded demo users from `GET /api/users`.
   - Clearly displays the active demo user's **Name**, **Email**, and **`userId`** (in monospace with a subtle badge so it is immediately visible on the order page).
   - Provides a lightweight demo user switcher (from the 2–3 seeded users) when no order is currently submitting; switching users resets any uncommitted checkout key so keys never cross user boundaries.
3. **Order Summary & Confirm Action**
   - Displays item subtotal, shipping (`Free`), and total (`$149.00`).
   - **Confirm Order Button**:
     - Clicking **Confirm Order** immediately sets `isLoading = true`, disabling the button (`disabled={isLoading}`) and rendering a loading indicator (e.g., spinner + `"Confirming order..."`) until the request finishes.
     - Prevents accidental duplicate submissions in the UI while the backend idempotency layer protects against network retries or concurrent requests.
4. **Order Confirmed State (Receipt)**
   - Once `POST /api/orders/confirm` succeeds (`201` or `200`):
     - Displays a confirmation receipt card with `order.id`, `order.status` (`confirmed`), formatted `order.amount`, `userId`, and a subtle indicator if the response was an idempotent replay.
     - Offers a **"Place Another Demo Order"** button to reset the UI for another test run.
5. **Error & Retry States**
   - If the network request fails or returns an error (`400`, `404`, `409`, `500`), re-enable the button, show a clear inline alert, and **retain** the `localStorage` idempotency key (unless `409` conflict requires resetting) so retrying reuses the same key safely.

## 4. Client-Side Idempotency Key Lifecycle

- **Storage Key**: `ecom_order_idempotency_key` in `window.localStorage` (scoped strictly to the active order checkout).
- **Generation**: Generated lazily on checkout initialization (or before sending the confirm request if absent) using Web Crypto API: `crypto.randomUUID()`.
- **Persistence Scope**:
  - Stored in `localStorage` **only while the order checkout is active/unconfirmed**.
  - Survives page reloads or transient network failures prior to confirmation so retries send the exact same key.
  - **Deleted immediately** via `localStorage.removeItem("ecom_order_idempotency_key")` as soon as order confirmation succeeds (`200` or `201`).
  - Also cleared/regenerated if the user switches the active demo user before confirming.
- **HTTP Transport**:
  - Sent on `POST /api/orders/confirm` via the HTTP header:
    `Idempotent-Key: <uuid>`

## 5. Backend Integration & Validation (Zod)
- Base API URL configured via `NEXT_PUBLIC_API_URL` (default `http://localhost:4000`), validated with Zod.
- Define strict Zod schemas in `client/src/lib/schemas.ts` for:
  - `UserSchema` (`id`, `name`, `email`) and `UsersResponseSchema`
  - `ConfirmOrderRequestSchema` (`userId`, `amount`)
  - `OrderSchema` (`id`, `userId`, `amount`, `status: z.enum(["pending", "confirmed"])`, `createdAt`)
  - `ConfirmOrderResponseSchema` (`idempotentReplay`, `order`)
  - `ApiErrorSchema`
- Validate every API response with `.parse()` / `.safeParse()` before updating React state.

## 6. Design Direction
- Clean, modern footwear commerce aesthetic: strong typographic hierarchy, crisp contrast, generous whitespace, tactile card surfaces, subtle borders, and responsive two-column desktop / stacked mobile layout.
- All interactive controls (buttons, cards, badges, select/switcher, alerts, skeletons) built with **shadcn/ui** primitives.
- Keep the shoe image container intentionally empty (clean architectural frame / dashed or muted surface with no placeholder stock image) so the user can add their image effortlessly later.

## 7. Acceptance Criteria
- [ ] Order confirm page renders 1 pair of shoes with an intentionally empty image slot ready for a future image.
- [ ] Active demo user and their `userId` are visibly displayed on the order page (sourced from `GET /api/users`).
- [ ] Idempotency key is generated via `crypto.randomUUID()`, stored in `localStorage` during active checkout, sent in the `Idempotent-Key` HTTP header, and removed from `localStorage` immediately after order confirmation succeeds.
- [ ] Clicking **Confirm Order** disables the button via a loading state until the request completes.
- [ ] All API requests and responses are validated with Zod; `pnpm build` and TypeScript checks pass with zero errors.
