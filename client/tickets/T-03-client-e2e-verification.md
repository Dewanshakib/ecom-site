# T-03: Client Checkout Flow, `localStorage` & Build Verification

- **Scope**: `client/`
- **Depends On**: [T-02](./T-02-order-confirm-page-and-idempotency.md)
- **Reference**: [PRD.md](../PRD.md), [AGENTS.md](../AGENTS.md)

## Goal
Verify the frontend checkout flow end-to-end against the running Hono.js server, confirming visual polish, empty shoe image slot, `localStorage` idempotency key lifecycle, disabled loading button state, and production build health.

## Tasks
1. **Visual & Layout Check**:
   - Open `http://localhost:3000` on desktop and mobile viewports.
   - Confirm the shoe image area is intentionally empty with a clean frame and zero broken image icons.
   - Confirm the active demo user and `userId` are clearly visible.
2. **Idempotency & Loading State Check**:
   - Inspect `localStorage` before clicking confirm → verify `ecom_order_idempotency_key` exists and is a valid UUID.
   - Click **Confirm Order** → verify button enters disabled loading state, network request sends `Idempotent-Key`, response returns `201`, receipt renders `confirmed`, and `ecom_order_idempotency_key` is removed from `localStorage`.
3. **Retry & Demo User Switch Check**:
   - Verify switching demo users before confirming clears any uncommitted `localStorage` key.
   - Verify clicking **"Start New Demo Order"** resets the flow cleanly for a fresh order.
4. **Static Checks & Production Build**:
   - Run `pnpm typecheck` and `pnpm build` with zero errors.

## Acceptance Criteria
- [ ] Zero browser console errors, hydration warnings, or TypeScript errors.
- [ ] `localStorage` is clean after every successful order confirmation.
- [ ] `pnpm build` succeeds cleanly.
- [ ] Any verification fixes are committed with a clear, atomic `git commit`.
