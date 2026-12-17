# T-02: Shoe Order Confirm Page, Demo User & Idempotency Key Flow

- **Scope**: `client/`
- **Depends On**: [T-01](./T-01-bootstrap-and-design-system.md) (and Server [T-03](../../server/tickets/T-03-idempotent-order-confirmation.md))
- **Reference**: [PRD.md](../PRD.md), [AGENTS.md](../AGENTS.md)

## Goal
Build the modern Order Confirmation page for **1 pair of shoes** (with an intentionally empty image slot), display the seeded **demo user and `userId`**, manage the **`crypto.randomUUID()` idempotency key in `localStorage`** strictly for active checkout, and disable the Confirm Order button via a loading state while submitting.

## Tasks
1. Load the `frontend-design` skill before composing the page layout and visual polish.
2. Create `client/src/lib/idempotency.ts` (client-only helper):
   - Storage key: `ecom_order_idempotency_key`
   - `getOrCreateCheckoutKey()`: reads from `localStorage`; if absent, generates via `crypto.randomUUID()`, saves to `localStorage`, and returns it.
   - `clearCheckoutKey()`: calls `localStorage.removeItem("ecom_order_idempotency_key")`.
3. Create the Order Confirmation UI components (e.g., `client/src/components/order-confirm-view.tsx`):
   - **Shoe Product Card (1 Pair of Shoes)**:
     - Clean, intentionally **empty** image placeholder frame (no stock image or external URL; crisp border/surface and fixed aspect ratio ready for the user to insert their shoe image later).
     - Shoe name, variant/size (`1 Pair`), and formatted price (`$149.00` / `14900` cents).
   - **Demo User Card**:
     - Fetches seeded users from `GET /api/users` (loading skeleton while fetching, inline retry if server unreachable).
     - Clearly displays active user's Name, Email, and monospace **`userId`**.
     - Compact demo-user selector (disabled while submitting); changing the user clears the uncommitted `localStorage` key so keys never cross users.
   - **Order Summary & Confirm Button**:
     - Subtotal, shipping (`Free`), and total (`$149.00`).
     - **Confirm Order** button:
       - Uses React loading state (`isLoading`); sets `isLoading = true` on click, disables the button (`disabled={isLoading || !activeUser}`), and shows a spinner + `"Confirming order..."`.
       - Retrieves/creates the idempotency key via `getOrCreateCheckoutKey()` and sends `POST /api/orders/confirm` with header `Idempotent-Key`.
       - On success (`200` or `201`): immediately calls `clearCheckoutKey()` to delete the key from `localStorage` and transitions to the confirmed order receipt view.
       - On error: re-enables the button, displays an inline error alert, and retains the key in `localStorage` for safe retry (except on `409` conflict where the user is offered a reset).
   - **Confirmed Order Receipt View**:
     - Displays `order.id`, `order.status` (`confirmed`), formatted `order.amount`, `userId`, and replay status badge if `idempotentReplay === true`.
     - Provides a **"Start New Demo Order"** button that resets the checkout view cleanly.
4. Wire `client/src/app/page.tsx` to render the Order Confirmation experience cleanly with responsive desktop/mobile layout.

## Acceptance Criteria
- [ ] Page renders 1 pair of shoes with an intentionally empty image slot (no placeholder stock photo).
- [ ] Demo user name, email, and `userId` are clearly shown on the order page.
- [ ] Before confirming, `localStorage.getItem("ecom_order_idempotency_key")` holds a UUID generated via `crypto.randomUUID()`.
- [ ] Clicking **Confirm Order** disables the button with a loading state until the API call completes.
- [ ] Request sends `Idempotent-Key` header to `POST /api/orders/confirm`.
- [ ] Immediately after confirmation succeeds, `localStorage.getItem("ecom_order_idempotency_key")` is `null`.
- [ ] `pnpm typecheck` and `pnpm build` pass with zero errors.
- [ ] Changes committed with a clear, atomic `git commit`.
