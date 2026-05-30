import { createFileRoute, Link } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { orderApi } from "@/lib/api";
import { useRestaurantId } from "@/lib/session";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { StatusBadge } from "@/components/status-badge";
import { toast } from "sonner";

export const Route = createFileRoute("/restaurant/orders")({
  component: OrdersBoard,
});

const STATUSES = ["CREATED", "PREPARING", "DELIVERED", "CANCELED"];
const TERMINAL = new Set(["DELIVERED", "CANCELED"]);
// Allowed forward transitions; terminal statuses have none.
const NEXT_STATUSES: Record<string, string[]> = {
  CREATED: ["CREATED", "PREPARING", "DELIVERED", "CANCELED"],
  PREPARING: ["PREPARING", "DELIVERED", "CANCELED"],
  DELIVERED: ["DELIVERED"],
  CANCELED: ["CANCELED"],
};

function OrdersBoard() {
  const [restaurantId] = useRestaurantId();
  const qc = useQueryClient();

  const orders = useQuery({
    queryKey: ["orders", "all"],
    queryFn: () => orderApi.getAll().then((r) => r.data),
    refetchInterval: 10000,
  });

  const updateStatus = useMutation({
    mutationFn: ({ id, status }: { id: number; status: string }) =>
      orderApi.updateStatus(id, status),
    onSuccess: () => {
      toast.success("Status updated");
      qc.invalidateQueries({ queryKey: ["orders", "all"] });
    },
    onError: (e) => toast.error((e as Error).message),
  });

  if (restaurantId == null) {
    return (
      <div className="rounded-xl border bg-muted/40 p-8 text-center">
        <p className="text-muted-foreground">Select a restaurant first.</p>
        <Link
          to="/restaurant"
          className="mt-4 inline-block text-sm font-medium text-primary hover:underline"
        >
          Pick a venue →
        </Link>
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-end justify-between">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">Orders</h1>
          <p className="mt-1 text-muted-foreground">
            Auto-refreshing every 10s.
          </p>
        </div>
        <Button
          variant="outline"
          onClick={() => qc.invalidateQueries({ queryKey: ["orders", "all"] })}
        >
          Refresh
        </Button>
      </div>

      {orders.isLoading && (
        <p className="mt-6 text-sm text-muted-foreground">Loading…</p>
      )}
      {orders.error && (
        <p className="mt-6 text-sm text-destructive">
          {(orders.error as Error).message}
        </p>
      )}

      <ul className="mt-6 grid gap-4 md:grid-cols-2">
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
            <div className="mt-4 flex items-center gap-2">
              {TERMINAL.has(o.orderStatus) ? (
                <p className="text-sm text-muted-foreground">
                  Order {o.orderStatus.toLowerCase()} — status locked.
                </p>
              ) : (
                <Select
                  value={o.orderStatus}
                  onValueChange={(v) => {
                    if (v === o.orderStatus) return;
                    updateStatus.mutate({ id: o.orderId, status: v });
                  }}
                >
                  <SelectTrigger className="h-9">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {(NEXT_STATUSES[o.orderStatus] ?? STATUSES).map((s) => (
                      <SelectItem key={s} value={s}>
                        {s}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            </div>
          </li>
        ))}
        {orders.data && orders.data.length === 0 && (
          <p className="text-sm text-muted-foreground">No orders yet.</p>
        )}
      </ul>
    </div>
  );
}
