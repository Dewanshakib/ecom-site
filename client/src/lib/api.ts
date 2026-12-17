import {
  ApiErrorSchema,
  ConfirmOrderRequestSchema,
  ConfirmOrderResponseSchema,
  EnvSchema,
  type ConfirmOrderResponse,
} from "@/lib/schemas";

const parsedEnv = EnvSchema.safeParse({
  NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000",
});

export const API_BASE_URL = parsedEnv.success
  ? parsedEnv.data.NEXT_PUBLIC_API_URL.replace(/\/+$/, "")
  : "http://localhost:4000";

export class ApiRequestError extends Error {
  readonly status: number;
  readonly code: string;

  constructor(message: string, status: number, code = "REQUEST_FAILED") {
    super(message);
    this.name = "ApiRequestError";
    this.status = status;
    this.code = code;
  }
}

async function parseErrorResponse(response: Response): Promise<ApiRequestError> {
  try {
    const json: unknown = await response.json();
    const parsed = ApiErrorSchema.safeParse(json);
    if (parsed.success) {
      return new ApiRequestError(
        parsed.data.error.message,
        response.status,
        parsed.data.error.code
      );
    }
  } catch {
    // Fall through to generic HTTP error when response body is not JSON.
  }

  return new ApiRequestError(
    `Request failed with status ${response.status}`,
    response.status,
    "HTTP_ERROR"
  );
}

export interface ConfirmOrderParams {
  userId: string;
  amount: number;
  idempotentKey: string;
}

/**
 * Confirms an order idempotently using the provided Idempotent-Key header.
 */
export async function confirmOrder({
  userId,
  amount,
  idempotentKey,
}: ConfirmOrderParams): Promise<ConfirmOrderResponse> {
  const payload = ConfirmOrderRequestSchema.parse({ userId, amount });

  const response = await fetch(`${API_BASE_URL}/api/orders/confirm`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Idempotent-Key": idempotentKey,
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    throw await parseErrorResponse(response);
  }

  const data: unknown = await response.json();
  return ConfirmOrderResponseSchema.parse(data);
}
