import { createFileRoute, Link } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { orderApi } from "@/lib/api";
import { useCustomerId } from "@/lib/session";
import { StatusBadge } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { CheckCircle2, XCircle, Lock } from "lucide-react";

export const Route = createFileRoute("/customer/orders")({
  component: MyOrders,
});

const CANCELLABLE = new Set(["CREATED"]);
// Backend enum: CREATED | PREPARING | DELIVERED | CANCELED
// Once an order is PREPARING/DELIVERED/CANCELED it can no longer be cancelled.

function notCancellableReason(status: string): {
  icon: typeof Lock;
  title: string;
  desc: string;
} | null {
  switch (status) {
    case "PREPARING":
      return {
        icon: Lock,
        title: "Too late to cancel",
        desc: "The restaurant has already started preparing this order.",
      };
    case "DELIVERED":
      return {
        icon: CheckCircle2,
        title: "Order delivered",
        desc: "This order has been delivered and can no longer be cancelled.",
      };
    case "CANCELED":
      return {
        icon: XCircle,
        title: "Already cancelled",
        desc: "This order was cancelled earlier.",
      };
    default:
      return null;
  }
}

function MyOrders() {
  const [customerId] = useCustomerId();
  const qc = useQueryClient();

  const orders = useQuery({
    queryKey: ["orders", customerId],
    queryFn: () => orderApi.getByCustomer(customerId!).then((r) => r.data),
    enabled: customerId != null,
  });

  const cancel = useMutation({
    mutationFn: (id: number) => orderApi.cancel(id),
    onSuccess: () => {
      toast.success("Order cancelled");
      qc.invalidateQueries({ queryKey: ["orders", customerId] });
    },
    onError: (e) => toast.error((e as Error).message),
  });

  if (customerId == null) {
    return (
      <div className="rounded-xl border bg-muted/40 p-8 text-center">
        <p className="text-muted-foreground">Sign in to see your orders.</p>
        <Link
          to="/customer"
          className="mt-4 inline-block text-sm font-medium text-primary hover:underline"
        >
          Go to sign in →
        </Link>
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-3xl font-semibold tracking-tight">My orders</h1>
      {orders.isLoading && (
        <p className="mt-6 text-sm text-muted-foreground">Loading…</p>
      )}
      {orders.error && (
        <p className="mt-6 text-sm text-destructive">
          {(orders.error as Error).message}
        </p>
      )}
      <ul className="mt-6 space-y-4">
        {(orders.data ?? []).map((o) => (
          <li key={o.orderId} className="rounded-xl border bg-card p-5">
            <div className="flex items-start justify-between">
              <div>
                <p className="font-semibold">Order #{o.orderId}</p>
                <p className="text-sm text-muted-foreground">
                  ₹{o.totalAmount}
                </p>
              </div>
              <StatusBadge status={o.orderStatus} />
            </div>
            <ul className="mt-4 divide-y text-sm">
              {o.items.map((it) => (
                <li
                  key={it.orderItemId}
                  className="flex justify-between py-2 text-muted-foreground"
                >
                  <span>
                    {it.itemName} × {it.quantity}
                  </span>
                  <span>₹{it.subTotal}</span>
                </li>
              ))}
            </ul>
            {CANCELLABLE.has(o.orderStatus) ? (
              <div className="mt-4 flex justify-end">
                <Button
                  variant="destructive"
                  size="sm"
                  disabled={cancel.isPending}
                  onClick={() => {
                    if (confirm(`Cancel order #${o.orderId}?`)) {
                      cancel.mutate(o.orderId);
                    }
                  }}
                >
                  Cancel order
                </Button>
              </div>
            ) : (
              (() => {
                const reason = notCancellableReason(o.orderStatus);
                if (!reason) return null;
                const Icon = reason.icon;
                const tone =
                  o.orderStatus === "DELIVERED"
                    ? "border-emerald-200 bg-emerald-50 text-emerald-900 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-100"
                    : o.orderStatus === "CANCELED"
                      ? "border-red-200 bg-red-50 text-red-900 dark:border-red-900 dark:bg-red-950/40 dark:text-red-100"
                      : "border-amber-200 bg-amber-50 text-amber-900 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-100";
                return (
                  <div
                    className={`mt-4 flex items-start gap-3 rounded-lg border px-4 py-3 ${tone}`}
                  >
                    <Icon className="mt-0.5 h-4 w-4 shrink-0" />
                    <div className="text-sm">
                      <p className="font-medium leading-tight">
                        {reason.title}
                      </p>
                      <p className="mt-0.5 text-xs opacity-80">
                        {reason.desc}
                      </p>
                    </div>
                  </div>
                );
              })()
            )}
          </li>
        ))}
        {orders.data && orders.data.length === 0 && (
          <p className="text-sm text-muted-foreground">No orders yet.</p>
        )}
      </ul>
    </div>
  );
}
