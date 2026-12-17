import { createRoute, OpenAPIHono, z } from "@hono/zod-openapi";
import { ErrorResponseSchema, formatErrorEnvelope } from "../lib/errors.js";
import {
  confirmOrderIdempotently,
  listOrders,
} from "../services/order.service.js";

export const OrderSchema = z
  .object({
    id: z.string().uuid(),
    userId: z.string().uuid(),
    amount: z.number().int().positive(),
    status: z.enum(["pending", "confirmed"]),
    createdAt: z.string().datetime(),
  })
  .openapi("Order");

const ConfirmOrderBodySchema = z
  .object({
    userId: z.string().uuid(),
    amount: z.number().int().positive(),
  })
  .openapi("ConfirmOrderRequest");

const ConfirmOrderResponseSchema = z
  .object({
    idempotentReplay: z.boolean(),
    order: OrderSchema,
  })
  .openapi("ConfirmOrderResponse");

const confirmOrderRoute = createRoute({
  method: "post",
  path: "/api/orders/confirm",
  tags: ["Orders"],
  summary: "Idempotently create and confirm an order",
  request: {
    headers: z.object({
      "idempotent-key": z
        .string()
        .uuid("Idempotent-Key header must be a valid UUID")
        .openapi({
          description: "Client-generated UUID v4 idempotency key",
          example: "550e8400-e29b-41d4-a716-446655440000",
        }),
    }),
    body: {
      required: true,
      content: {
        "application/json": {
          schema: ConfirmOrderBodySchema,
        },
      },
    },
  },
  responses: {
    201: {
      description: "Order created and confirmed",
      content: {
        "application/json": {
          schema: ConfirmOrderResponseSchema,
        },
      },
    },
    200: {
      description: "Idempotent replay — returned existing order without creating a duplicate",
      content: {
        "application/json": {
          schema: ConfirmOrderResponseSchema,
        },
      },
    },
    400: {
      description: "Invalid header or request body",
      content: {
        "application/json": {
          schema: ErrorResponseSchema,
        },
      },
    },
    404: {
      description: "Demo user not found",
      content: {
        "application/json": {
          schema: ErrorResponseSchema,
        },
      },
    },
    409: {
      description: "Idempotent-Key reused with a different request payload",
      content: {
        "application/json": {
          schema: ErrorResponseSchema,
        },
      },
    },
  },
});

const listOrdersRoute = createRoute({
  method: "get",
  path: "/api/orders",
  tags: ["Orders"],
  summary: "List confirmed orders (optionally filtered by userId)",
  request: {
    query: z.object({
      userId: z.string().uuid().optional(),
    }),
  },
  responses: {
    200: {
      description: "List of orders",
      content: {
        "application/json": {
          schema: z.object({
            orders: z.array(OrderSchema),
          }),
        },
      },
    },
  },
});

export function createOrdersRouter() {
  const router = new OpenAPIHono({
    defaultHook: (result, c) => {
      if (!result.success) {
        return c.json(
          formatErrorEnvelope(
            "VALIDATION_ERROR",
            result.error.issues.map((i) => i.message).join("; ")
          ),
          400
        );
      }
    },
  });

  router.openapi(confirmOrderRoute, async (c) => {
    const headers = c.req.valid("header");
    const body = c.req.valid("json");

    const result = await confirmOrderIdempotently({
      userId: body.userId,
      amount: body.amount,
      idempotentKey: headers["idempotent-key"],
    });

    return c.json(result, result.idempotentReplay ? 200 : 201);
  });

  router.openapi(listOrdersRoute, async (c) => {
    const { userId } = c.req.valid("query");
    const orders = await listOrders(userId);
    return c.json({ orders }, 200);
  });

  return router;
}
