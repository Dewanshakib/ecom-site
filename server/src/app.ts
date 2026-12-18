import { swaggerUI } from "@hono/swagger-ui";
import { createRoute, OpenAPIHono, z } from "@hono/zod-openapi";
import { cors } from "hono/cors";
import { AppError, formatErrorEnvelope } from "./lib/errors.js";
import { createOrdersRouter } from "./routes/orders.js";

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

  const envOrigins = (process.env.CLIENT_ORIGIN ?? process.env.CLIENT_URL ?? "")
    .split(",")
    .map((origin) => origin.trim().replace(/\/+$/, ""))
    .filter(Boolean);

  const allowedOrigins = new Set([
    "http://localhost:3000",
    "https://ecom-site-alpha-three.vercel.app",
    ...envOrigins,
  ]);

  app.use(
    "*",
    cors({
      origin: (origin) => (allowedOrigins.has(origin) ? origin : null),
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
      formatErrorEnvelope(
        "INTERNAL_SERVER_ERROR",
        "An unexpected error occurred."
      ),
      500
    );
  });

  app.get("/", (c) =>
    c.html(`<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Mini E-Commerce Order API</title>
    <style>
      :root { color-scheme: light dark; }
      body {
        font-family: system-ui, -apple-system, Segoe UI, Roboto, sans-serif;
        max-width: 680px;
        margin: 4rem auto;
        padding: 0 1.5rem;
        line-height: 1.6;
      }
      h1 { margin-bottom: 0.25rem; }
      .subtitle { opacity: 0.75; margin-top: 0; }
      ul { padding-left: 1.25rem; }
      li { margin: 0.5rem 0; }
      code {
        font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
        font-size: 0.9em;
      }
    </style>
  </head>
  <body>
    <h1>Mini E-Commerce Order API</h1>
    <p class="subtitle">Hono.js + Prisma v7 API demonstrating transactional idempotent order confirmation.</p>
    <ul>
      <li><a href="/ui">Swagger UI</a> (<code>GET /ui</code>)</li>
      <li><a href="/doc">OpenAPI 3.1 Spec</a> (<code>GET /doc</code>)</li>
      <li><a href="/health">Health Check</a> (<code>GET /health</code>)</li>
      <li><a href="/api/orders">Orders</a> (<code>GET /api/orders</code>)</li>
    </ul>
  </body>
</html>`)
  );

  app.openapi(healthRoute, (c) => c.json({ status: "ok" as const }, 200));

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
