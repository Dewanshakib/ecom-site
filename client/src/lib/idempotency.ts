export const ORDER_IDEMPOTENCY_STORAGE_KEY = "ecom_order_idempotency_key";

/**
 * Reads the active checkout idempotency key from localStorage, or returns null
 * when running on the server or when no key is currently stored.
 */
export function getCheckoutKey(): string | null {
  if (typeof window === "undefined") {
    return null;
  }

  try {
    const existing = window.localStorage.getItem(ORDER_IDEMPOTENCY_STORAGE_KEY);
    return existing && existing.trim().length > 0 ? existing : null;
  } catch {
    return null;
  }
}

/**
 * Returns the existing checkout idempotency key from localStorage, or generates
 * a new UUID v4 via crypto.randomUUID(), persists it, and returns it.
 */
export function getOrCreateCheckoutKey(): string {
  const existing = getCheckoutKey();
  if (existing) {
    return existing;
  }

  const nextKey = crypto.randomUUID();
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(ORDER_IDEMPOTENCY_STORAGE_KEY, nextKey);
    } catch {
      // Ignore storage quota / privacy mode errors and still return the generated key.
    }
  }
  return nextKey;
}

/**
 * Removes the active checkout idempotency key from localStorage immediately
 * after order confirmation succeeds or when switching demo users.
 */
export function clearCheckoutKey(): void {
  if (typeof window === "undefined") {
    return;
  }

  try {
    window.localStorage.removeItem(ORDER_IDEMPOTENCY_STORAGE_KEY);
  } catch {
    // Ignore storage access errors.
  }
}
