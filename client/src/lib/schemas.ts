import { z } from "zod";

export const EnvSchema = z.object({
  NEXT_PUBLIC_API_URL: z.url().default("http://localhost:4000"),
});

export const ConfirmOrderRequestSchema = z.object({
  userId: z.string().uuid(),
  amount: z.number().int().positive(),
});

export type ConfirmOrderRequest = z.infer<typeof ConfirmOrderRequestSchema>;

export const OrderSchema = z.object({
  id: z.string().uuid(),
  userId: z.string().uuid(),
  amount: z.number().int().positive(),
  status: z.enum(["pending", "confirmed"]),
  createdAt: z.string(),
});

export type Order = z.infer<typeof OrderSchema>;

export const ConfirmOrderResponseSchema = z.object({
  idempotentReplay: z.boolean(),
  order: OrderSchema,
});

export type ConfirmOrderResponse = z.infer<typeof ConfirmOrderResponseSchema>;

export const ApiErrorSchema = z.object({
  error: z.object({
    code: z.string(),
    message: z.string(),
  }),
});

export type ApiError = z.infer<typeof ApiErrorSchema>;
