"use client";

import { useCallback, useEffect, useState } from "react";
import {
  AlertCircleIcon,
  CheckCircle2Icon,
  KeyRoundIcon,
  RefreshCwIcon,
  RotateCcwIcon,
  ShieldCheckIcon,
  UserIcon,
} from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import {
  API_BASE_URL,
  ApiRequestError,
  confirmOrder,
  fetchUsers,
} from "@/lib/api";
import { clearCheckoutKey, getOrCreateCheckoutKey } from "@/lib/idempotency";
import type { ConfirmOrderResponse, User } from "@/lib/schemas";

const SHOE_PRODUCT = {
  sku: "AS-RUN-010",
  name: "Aero Stride Runner",
  edition: "Limited Edition",
  size: "US 10",
  quantityLabel: "1 Pair",
  amountCents: 14900,
  colorway: "Obsidian / Chalk",
} as const;

function formatCurrency(cents: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(cents / 100);
}

interface CheckoutErrorState {
  message: string;
  code?: string;
  isConflict?: boolean;
}

export function OrderConfirmView() {
  const [users, setUsers] = useState<User[]>([]);
  const [selectedUserId, setSelectedUserId] = useState<string>("");
  const [isLoadingUsers, setIsLoadingUsers] = useState<boolean>(true);
  const [usersError, setUsersError] = useState<string | null>(null);

  const [checkoutKey, setCheckoutKey] = useState<string | null>(null);
  const [isConfirming, setIsConfirming] = useState<boolean>(false);
  const [confirmError, setConfirmError] = useState<CheckoutErrorState | null>(
    null
  );
  const [confirmation, setConfirmation] = useState<ConfirmOrderResponse | null>(
    null
  );

  const loadUsers = useCallback(async () => {
    setIsLoadingUsers(true);
    setUsersError(null);
    try {
      const fetched = await fetchUsers();
      setUsers(fetched);
      if (fetched.length > 0) {
        setSelectedUserId((prev) =>
          fetched.some((u) => u.id === prev) ? prev : fetched[0].id
        );
      }
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : `Unable to load demo users from ${API_BASE_URL}`;
      setUsersError(message);
    } finally {
      setIsLoadingUsers(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function initCheckout() {
      const initialKey = getOrCreateCheckoutKey();
      if (!cancelled) {
        setCheckoutKey(initialKey);
      }

      try {
        const fetched = await fetchUsers();
        if (cancelled) return;
        setUsers(fetched);
        if (fetched.length > 0) {
          setSelectedUserId((prev) =>
            fetched.some((u) => u.id === prev) ? prev : fetched[0].id
          );
        }
        setUsersError(null);
      } catch (err) {
        if (cancelled) return;
        const message =
          err instanceof Error
            ? err.message
            : `Unable to load demo users from ${API_BASE_URL}`;
        setUsersError(message);
      } finally {
        if (!cancelled) {
          setIsLoadingUsers(false);
        }
      }
    }

    void initCheckout();

    return () => {
      cancelled = true;
    };
  }, []);

  const activeUser = users.find((u) => u.id === selectedUserId) ?? null;

  const handleUserChange = (nextUserId: string | null) => {
    if (!nextUserId || isConfirming || nextUserId === selectedUserId) {
      return;
    }
    setSelectedUserId(nextUserId);
    setConfirmError(null);
    clearCheckoutKey();
    setCheckoutKey(getOrCreateCheckoutKey());
  };

  const handleResetConflictKey = () => {
    clearCheckoutKey();
    setCheckoutKey(getOrCreateCheckoutKey());
    setConfirmError(null);
  };

  const handleConfirmOrder = async () => {
    if (!activeUser || isConfirming) {
      return;
    }

    setIsConfirming(true);
    setConfirmError(null);

    const key = getOrCreateCheckoutKey();
    setCheckoutKey(key);

    try {
      const result = await confirmOrder({
        userId: activeUser.id,
        amount: SHOE_PRODUCT.amountCents,
        idempotentKey: key,
      });

      clearCheckoutKey();
      setCheckoutKey(null);
      setConfirmation(result);
    } catch (err) {
      if (err instanceof ApiRequestError) {
        setConfirmError({
          message: err.message,
          code: err.code,
          isConflict: err.status === 409,
        });
      } else {
        setConfirmError({
          message:
            err instanceof Error
              ? err.message
              : "Network error while confirming order. You can safely retry.",
        });
      }
    } finally {
      setIsConfirming(false);
    }
  };

  const handleStartNewOrder = () => {
    setConfirmation(null);
    setConfirmError(null);
    clearCheckoutKey();
    setCheckoutKey(getOrCreateCheckoutKey());
  };

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-8 px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-6">
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-2.5">
            <span className="text-lg font-semibold tracking-tight text-foreground">
              Stride Studio
            </span>
            <Badge variant="secondary">Order Confirmation</Badge>
          </div>
          <p className="text-sm text-muted-foreground">
            Single-item footwear checkout with idempotent confirmation
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <ShieldCheckIcon className="size-4 text-primary" />
          <span>Protected by Idempotent-Key</span>
        </div>
      </header>

      <main className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
        {/* Left Column: Product Showcase with intentionally empty image slot */}
        <section
          aria-label="Product details"
          className="flex flex-col gap-6 lg:col-span-7"
        >
          <Card>
            <CardContent className="flex flex-col gap-6 pt-6">
              {/* Intentionally empty shoe image container for future user asset */}
              <div
                aria-label="Shoe image slot (intentionally empty)"
                className="relative flex aspect-[4/3] w-full items-center justify-center rounded-lg border border-dashed border-border bg-muted/40"
              >
                <span className="pointer-events-none absolute top-3 left-3 size-3 border-t border-l border-muted-foreground/30" />
                <span className="pointer-events-none absolute top-3 right-3 size-3 border-t border-r border-muted-foreground/30" />
                <span className="pointer-events-none absolute bottom-3 left-3 size-3 border-b border-l border-muted-foreground/30" />
                <span className="pointer-events-none absolute right-3 bottom-3 size-3 border-r border-b border-muted-foreground/30" />
              </div>

              <div className="flex flex-col gap-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex flex-col gap-1">
                    <div className="flex items-center gap-2">
                      <h1 className="text-2xl font-semibold tracking-tight text-foreground">
                        {SHOE_PRODUCT.name}
                      </h1>
                      <Badge variant="outline">{SHOE_PRODUCT.edition}</Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {SHOE_PRODUCT.colorway} · Size {SHOE_PRODUCT.size} · Qty:{" "}
                      {SHOE_PRODUCT.quantityLabel}
                    </p>
                  </div>

                  <p className="text-2xl font-semibold tracking-tight text-foreground tabular-nums">
                    {formatCurrency(SHOE_PRODUCT.amountCents)}
                  </p>
                </div>

                <Separator />

                <dl className="grid grid-cols-3 gap-4 text-sm">
                  <div className="flex flex-col gap-0.5">
                    <dt className="text-xs text-muted-foreground">Item</dt>
                    <dd className="font-medium text-foreground">
                      {SHOE_PRODUCT.quantityLabel}
                    </dd>
                  </div>
                  <div className="flex flex-col gap-0.5">
                    <dt className="text-xs text-muted-foreground">Size</dt>
                    <dd className="font-medium text-foreground">
                      {SHOE_PRODUCT.size}
                    </dd>
                  </div>
                  <div className="flex flex-col gap-0.5">
                    <dt className="text-xs text-muted-foreground">SKU</dt>
                    <dd className="font-mono text-xs font-medium text-foreground">
                      {SHOE_PRODUCT.sku}
                    </dd>
                  </div>
                </dl>
              </div>
            </CardContent>
          </Card>
        </section>

        {/* Right Column: Demo User + Checkout Summary / Confirmed Receipt */}
        <section
          aria-label="Checkout and confirmation"
          className="flex flex-col gap-6 lg:col-span-5"
        >
          {/* Demo User Card */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between gap-2">
                <CardTitle className="flex items-center gap-2 text-base">
                  <UserIcon className="size-4 text-muted-foreground" />
                  Demo Customer
                </CardTitle>
                {activeUser && (
                  <Badge variant="secondary" className="font-mono text-xs">
                    Active
                  </Badge>
                )}
              </div>
              <CardDescription>
                Seeded account loaded from{" "}
                <span className="font-mono text-xs">/api/users</span>
              </CardDescription>
            </CardHeader>

            <CardContent className="flex flex-col gap-4">
              {isLoadingUsers ? (
                <div className="flex flex-col gap-3">
                  <Skeleton className="h-9 w-full" />
                  <Skeleton className="h-14 w-full" />
                </div>
              ) : usersError ? (
                <Alert variant="destructive">
                  <AlertCircleIcon />
                  <AlertTitle>Backend unreachable</AlertTitle>
                  <AlertDescription className="flex flex-col gap-3">
                    <span>{usersError}</span>
                    <div>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => void loadUsers()}
                      >
                        <RefreshCwIcon data-icon="inline-start" />
                        Retry
                      </Button>
                    </div>
                  </AlertDescription>
                </Alert>
              ) : users.length === 0 ? (
                <Alert>
                  <AlertCircleIcon />
                  <AlertTitle>No demo users found</AlertTitle>
                  <AlertDescription>
                    Run the server seed script to populate demo accounts.
                  </AlertDescription>
                </Alert>
              ) : (
                <>
                  <Select
                    value={selectedUserId}
                    onValueChange={handleUserChange}
                    disabled={isConfirming || Boolean(confirmation)}
                  >
                    <SelectTrigger
                      aria-label="Select demo user"
                      className="w-full"
                    >
                      <SelectValue placeholder="Choose a demo customer" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        {users.map((user) => (
                          <SelectItem key={user.id} value={user.id}>
                            {user.name} ({user.email})
                          </SelectItem>
                        ))}
                      </SelectGroup>
                    </SelectContent>
                  </Select>

                  {activeUser && (
                    <div className="flex flex-col gap-2 rounded-lg border border-border bg-muted/40 p-3">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-medium text-foreground">
                          {activeUser.name}
                        </span>
                        <span className="truncate text-xs text-muted-foreground">
                          {activeUser.email}
                        </span>
                      </div>
                      <Separator />
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs text-muted-foreground">
                          userId
                        </span>
                        <code className="truncate font-mono text-xs text-foreground">
                          {activeUser.id}
                        </code>
                      </div>
                    </div>
                  )}
                </>
              )}
            </CardContent>
          </Card>

          {/* Order Summary or Confirmed Receipt */}
          {confirmation ? (
            <Card className="border-primary/30">
              <CardHeader>
                <div className="flex items-center justify-between gap-2">
                  <CardTitle className="flex items-center gap-2 text-base">
                    <CheckCircle2Icon className="size-4 text-primary" />
                    Order Confirmed
                  </CardTitle>
                  <div className="flex items-center gap-1.5">
                    {confirmation.idempotentReplay && (
                      <Badge variant="outline">Idempotent Replay</Badge>
                    )}
                    <Badge>{confirmation.order.status}</Badge>
                  </div>
                </div>
                <CardDescription>
                  Your order has been recorded and confirmed.
                </CardDescription>
              </CardHeader>

              <CardContent className="flex flex-col gap-3">
                <div className="flex flex-col gap-2 rounded-lg border border-border bg-muted/40 p-3 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-muted-foreground">Order ID</span>
                    <code className="truncate font-mono text-foreground">
                      {confirmation.order.id}
                    </code>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-muted-foreground">User ID</span>
                    <code className="truncate font-mono text-foreground">
                      {confirmation.order.userId}
                    </code>
                  </div>
                  <Separator />
                  <div className="flex items-center justify-between gap-2 text-sm">
                    <span className="font-medium text-foreground">
                      Total Paid
                    </span>
                    <span className="font-semibold text-foreground tabular-nums">
                      {formatCurrency(confirmation.order.amount)}
                    </span>
                  </div>
                </div>

                <p className="text-xs text-muted-foreground">
                  The checkout idempotency key has been cleared from{" "}
                  <code className="font-mono">localStorage</code>.
                </p>
              </CardContent>

              <CardFooter>
                <Button
                  type="button"
                  variant="outline"
                  className="w-full"
                  onClick={handleStartNewOrder}
                >
                  <RotateCcwIcon data-icon="inline-start" />
                  Start New Demo Order
                </Button>
              </CardFooter>
            </Card>
          ) : (
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Order Summary</CardTitle>
                <CardDescription>
                  Review your pair of shoes and confirm your order.
                </CardDescription>
              </CardHeader>

              <CardContent className="flex flex-col gap-4">
                <div className="flex flex-col gap-2 text-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">
                      {SHOE_PRODUCT.name} ({SHOE_PRODUCT.quantityLabel})
                    </span>
                    <span className="font-medium text-foreground tabular-nums">
                      {formatCurrency(SHOE_PRODUCT.amountCents)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Shipping</span>
                    <span className="font-medium text-foreground">Free</span>
                  </div>
                  <Separator />
                  <div className="flex items-center justify-between text-base font-semibold">
                    <span className="text-foreground">Total</span>
                    <span className="text-foreground tabular-nums">
                      {formatCurrency(SHOE_PRODUCT.amountCents)}
                    </span>
                  </div>
                </div>

                {confirmError && (
                  <Alert variant="destructive">
                    <AlertCircleIcon />
                    <AlertTitle>
                      {confirmError.code ?? "Confirmation failed"}
                    </AlertTitle>
                    <AlertDescription className="flex flex-col gap-2">
                      <span>{confirmError.message}</span>
                      {confirmError.isConflict && (
                        <div>
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={handleResetConflictKey}
                          >
                            Reset Checkout Key
                          </Button>
                        </div>
                      )}
                    </AlertDescription>
                  </Alert>
                )}

                <div className="flex items-center justify-between gap-2 rounded-md border border-border bg-muted/40 px-3 py-2 text-xs">
                  <span className="flex items-center gap-1.5 text-muted-foreground">
                    <KeyRoundIcon className="size-3.5" />
                    Idempotency key
                  </span>
                  <code className="max-w-[190px] truncate font-mono text-foreground">
                    {checkoutKey ?? "Initializing..."}
                  </code>
                </div>
              </CardContent>

              <CardFooter>
                <Button
                  type="button"
                  size="lg"
                  className="w-full"
                  disabled={isConfirming || !activeUser || isLoadingUsers}
                  onClick={() => void handleConfirmOrder()}
                >
                  {isConfirming ? (
                    <>
                      <Spinner data-icon="inline-start" />
                      Confirming order...
                    </>
                  ) : (
                    "Confirm Order"
                  )}
                </Button>
              </CardFooter>
            </Card>
          )}
        </section>
      </main>
    </div>
  );
}
