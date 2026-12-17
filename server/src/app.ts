import { swaggerUI } from "@hono/swagger-ui";
import { createRoute, OpenAPIHono, z } from "@hono/zod-openapi";
import { cors } from "hono/cors";
import { AppError, formatErrorEnvelope } from "./lib/errors.js";
import { createOrdersRouter } from "./routes/orders.js";
import { createUsersRouter } from "./routes/users.js";

const healthRoute = createRoute({
  method: "get",
  path: "/health",
  tags: ["System"],
  summary: "Liveness check",
  responses: {
    200: {
      description: "Service is healthy",
      content: {
        "application/json": {
          schema: z.object({
            status: z.literal("ok"),
          }),
        },
      },
    },
  },
});

export function createApp() {
  const app = new OpenAPIHono({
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

  const clientOrigin = process.env.CLIENT_ORIGIN ?? "http://localhost:3000";

  app.use(
    "*",
    cors({
      origin: clientOrigin,
      allowMethods: ["GET", "POST", "OPTIONS"],
      allowHeaders: ["Content-Type", "Idempotent-Key"],
    })
  );

  app.onError((err, c) => {
    if (err instanceof AppError) {
      return c.json(formatErrorEnvelope(err.code, err.message), err.status);
    }

    console.error("Unhandled error:", err);
    return c.json(
      formatErrorEnvelope("INTERNAL_SERVER_ERROR", "An unexpected error occurred."),
      500
    );
  });

  app.openapi(healthRoute, (c) => c.json({ status: "ok" as const }, 200));

  app.route("/", createUsersRouter());
  app.route("/", createOrdersRouter());

  app.doc("/doc", {
    openapi: "3.1.0",
    info: {
      title: "Mini E-Commerce Order API",
      version: "1.0.0",
      description:
        "Hono.js + Prisma v7 API demonstrating transactional idempotent order confirmation.",
    },
  });

  app.get("/ui", swaggerUI({ url: "/doc" }));

  return app;
}
