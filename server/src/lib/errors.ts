import { z } from "@hono/zod-openapi";

export const ErrorResponseSchema = z
  .object({
    error: z.object({
      code: z.string(),
      message: z.string(),
    }),
  })
  .openapi("ErrorResponse");

export class AppError extends Error {
  constructor(
    public readonly status: 400 | 404 | 409 | 500,
    public readonly code: string,
    message: string
  ) {
    super(message);
    this.name = "AppError";
  }
}

export function formatErrorEnvelope(code: string, message: string) {
  return {
    error: {
      code,
      message,
    },
  };
}
