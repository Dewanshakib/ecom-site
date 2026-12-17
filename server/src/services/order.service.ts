import { Prisma, type Order } from "../generated/prisma/client.js";
import { AppError } from "../lib/errors.js";
import { computeOrderRequestHash } from "../lib/hash.js";
import { prisma } from "../lib/prisma.js";

export interface SerializedOrder {
  id: string;
  userId: string;
  amount: number;
  status: "pending" | "confirmed";
  createdAt: string;
}

export interface ConfirmOrderResult {
  idempotentReplay: boolean;
  order: SerializedOrder;
}

class IdempotentReplaySignal extends Error {
  constructor(public readonly order: Order) {
    super("Idempotent replay");
    this.name = "IdempotentReplaySignal";
  }
}

function serializeOrder(order: Order): SerializedOrder {
  return {
    id: order.id,
    userId: order.user_id,
    amount: order.amount,
    status: order.status,
    createdAt: order.created_at.toISOString(),
  };
}

function isUniqueConstraintError(err: unknown): boolean {
  return (
    err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002"
  );
}

export async function confirmOrderIdempotently(input: {
  userId: string;
  amount: number;
  idempotentKey: string;
}): Promise<ConfirmOrderResult> {
  const { userId, amount, idempotentKey } = input;

  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { id: true },
  });

  if (!user) {
    throw new AppError(404, "USER_NOT_FOUND", `User ${userId} was not found.`);
  }

  const requestHash = computeOrderRequestHash({ userId, amount });

  try {
    const createdOrder = await prisma.$transaction(async (tx) => {
      const existing = await tx.idempotency.findUnique({
        where: {
          user_id_key: {
            user_id: userId,
            key: idempotentKey,
          },
        },
        include: { order: true },
      });

      if (existing) {
        if (existing.request_hash !== requestHash) {
          throw new AppError(
            409,
            "IDEMPOTENCY_KEY_REUSE_CONFLICT",
            "Idempotent-Key was already used with a different request payload."
          );
        }

        // Roll back the transaction with zero writes and return existing order data.
        throw new IdempotentReplaySignal(existing.order);
      }

      const order = await tx.order.create({
        data: {
          user_id: userId,
          amount,
          status: "confirmed",
        },
      });

      await tx.idempotency.create({
        data: {
          user_id: userId,
          key: idempotentKey,
          order_id: order.id,
          request_hash: requestHash,
        },
      });

      return order;
    });

    return {
      idempotentReplay: false,
      order: serializeOrder(createdOrder),
    };
  } catch (err) {
    if (err instanceof IdempotentReplaySignal) {
      return {
        idempotentReplay: true,
        order: serializeOrder(err.order),
      };
    }

    if (isUniqueConstraintError(err)) {
      const winning = await prisma.idempotency.findUnique({
        where: {
          user_id_key: {
            user_id: userId,
            key: idempotentKey,
          },
        },
        include: { order: true },
      });

      if (winning) {
        if (winning.request_hash !== requestHash) {
          throw new AppError(
            409,
            "IDEMPOTENCY_KEY_REUSE_CONFLICT",
            "Idempotent-Key was already used with a different request payload."
          );
        }

        return {
          idempotentReplay: true,
          order: serializeOrder(winning.order),
        };
      }
    }

    throw err;
  }
}

export async function listOrders(userId?: string): Promise<SerializedOrder[]> {
  const orders = await prisma.order.findMany({
    where: userId ? { user_id: userId } : undefined,
    orderBy: { created_at: "desc" },
  });
  return orders.map(serializeOrder);
}
