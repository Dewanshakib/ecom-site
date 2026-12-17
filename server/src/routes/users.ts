import { createRoute, OpenAPIHono, z } from "@hono/zod-openapi";
import { ErrorResponseSchema, formatErrorEnvelope } from "../lib/errors.js";
import { prisma } from "../lib/prisma.js";

export const UserSchema = z
  .object({
    id: z.string().uuid(),
    name: z.string(),
    email: z.string().email(),
  })
  .openapi("User");

const listUsersRoute = createRoute({
  method: "get",
  path: "/api/users",
  tags: ["Users"],
  summary: "List seeded demo users",
  responses: {
    200: {
      description: "List of demo users",
      content: {
        "application/json": {
          schema: z.object({
            users: z.array(UserSchema),
          }),
        },
      },
    },
  },
});

const getUserByIdRoute = createRoute({
  method: "get",
  path: "/api/users/{id}",
  tags: ["Users"],
  summary: "Get a demo user by ID",
  request: {
    params: z.object({
      id: z.string().uuid(),
    }),
  },
  responses: {
    200: {
      description: "Demo user found",
      content: {
        "application/json": {
          schema: z.object({
            user: UserSchema,
          }),
        },
      },
    },
    404: {
      description: "User not found",
      content: {
        "application/json": {
          schema: ErrorResponseSchema,
        },
      },
    },
  },
});

export function createUsersRouter() {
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

  router.openapi(listUsersRoute, async (c) => {
    const users = await prisma.user.findMany({
      select: { id: true, name: true, email: true },
      orderBy: { created_at: "asc" },
    });
    return c.json({ users }, 200);
  });

  router.openapi(getUserByIdRoute, async (c) => {
    const { id } = c.req.valid("param");
    const user = await prisma.user.findUnique({
      where: { id },
      select: { id: true, name: true, email: true },
    });

    if (!user) {
      return c.json(
        formatErrorEnvelope("USER_NOT_FOUND", `User ${id} was not found.`),
        404
      );
    }

    return c.json({ user }, 200);
  });

  return router;
}
