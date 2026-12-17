import { createHash } from "node:crypto";

export function computeOrderRequestHash(payload: {
  userId: string;
  amount: number;
}): string {
  const canonical = JSON.stringify({
    userId: payload.userId,
    amount: payload.amount,
  });
  return createHash("sha256").update(canonical).digest("hex");
}
