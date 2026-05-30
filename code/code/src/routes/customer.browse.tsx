import { createFileRoute, Link } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { menuApi, orderApi, restaurantApi, type Restaurant } from "@/lib/api";
import { useCustomerId } from "@/lib/session";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { MapPin, Minus, Plus, Search } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/customer/browse")({
  component: Browse,
});

function Browse() {
  const [customerId] = useCustomerId();
  const [filter, setFilter] = useState("");
  const [activeId, setActiveId] = useState<number | null>(null);

  const restaurants = useQuery({
    queryKey: ["restaurants"],
    queryFn: () => restaurantApi.getAll().then((r) => r.data),
  });

  const visible = useMemo(() => {
    const list = restaurants.data ?? [];
    if (!filter) return list;
    const q = filter.toLowerCase();
    return list.filter(
      (r) =>
        r.resturantName.toLowerCase().includes(q) ||
        r.location.toLowerCase().includes(q),
    );
  }, [restaurants.data, filter]);

  if (customerId == null) {
    return (
      <div className="rounded-xl border bg-muted/40 p-8 text-center">
        <p className="text-muted-foreground">
          Sign in first to start ordering.
        </p>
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
    <div className="grid gap-8 lg:grid-cols-[1fr_400px]">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight">Restaurants</h1>
        <div className="relative mt-4">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            className="pl-9"
            placeholder="Search by name or location"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
          />
        </div>

        {restaurants.isLoading && (
          <p className="mt-6 text-sm text-muted-foreground">Loading…</p>
        )}
        {restaurants.error && (
          <p className="mt-6 text-sm text-destructive">
            {(restaurants.error as Error).message}
          </p>
        )}

        <ul className="mt-6 space-y-3">
          {visible.map((r) => (
            <li key={r.resturantId}>
              <button
                onClick={() => setActiveId(r.resturantId)}
                className={`w-full rounded-xl border bg-card p-5 text-left transition hover:border-primary ${
                  activeId === r.resturantId ? "border-primary shadow-sm" : ""
                }`}
              >
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-semibold">{r.resturantName}</h3>
                    <p className="mt-1 flex items-center gap-1 text-sm text-muted-foreground">
                      <MapPin className="h-3.5 w-3.5" />
                      {r.location}
                    </p>
                  </div>
                  <span className="text-xs text-muted-foreground">
                    #{r.resturantId}
                  </span>
                </div>
              </button>
            </li>
          ))}
          {!restaurants.isLoading && visible.length === 0 && (
            <p className="text-sm text-muted-foreground">No restaurants.</p>
          )}
        </ul>
      </div>

      <aside className="lg:sticky lg:top-6 lg:self-start">
        {activeId == null ? (
          <div className="rounded-xl border bg-muted/30 p-8 text-center text-sm text-muted-foreground">
            Pick a restaurant to see its menu.
          </div>
        ) : (
          <MenuPanel
            restaurant={
              restaurants.data?.find((r) => r.resturantId === activeId) ?? null
            }
            customerId={customerId}
          />
        )}
      </aside>
    </div>
  );
}

function MenuPanel({
  restaurant,
  customerId,
}: {
  restaurant: Restaurant | null;
  customerId: number;
}) {
  const qc = useQueryClient();
  const [cart, setCart] = useState<Record<number, number>>({});

  const menu = useQuery({
    queryKey: ["menu", restaurant?.resturantId],
    queryFn: () =>
      menuApi.getByRestaurant(restaurant!.resturantId).then((r) => r.data),
    enabled: restaurant != null,
  });

  const items = menu.data ?? [];
  const total = items.reduce(
    (sum, it) => sum + (cart[it.itemId] ?? 0) * it.price,
    0,
  );
  const orderItems = Object.entries(cart)
    .filter(([, q]) => q > 0)
    .map(([itemId, quantity]) => ({ itemId: Number(itemId), quantity }));

  const placeOrder = useMutation({
    mutationFn: () => orderApi.save({ customerId, items: orderItems }),
    onSuccess: (r) => {
      toast.success(`Order #${r.data.orderId} placed`);
      setCart({});
      qc.invalidateQueries({ queryKey: ["orders", customerId] });
    },
    onError: (e) => toast.error((e as Error).message),
  });

  if (!restaurant) return null;

  return (
    <div className="rounded-xl border bg-card">
      <div className="border-b p-5">
        <h2 className="font-semibold">{restaurant.resturantName}</h2>
        <p className="text-sm text-muted-foreground">{restaurant.location}</p>
      </div>

      <div className="max-h-[420px] overflow-auto p-3">
        {menu.isLoading && (
          <p className="p-3 text-sm text-muted-foreground">Loading menu…</p>
        )}
        {menu.error && (
          <p className="p-3 text-sm text-destructive">
            {(menu.error as Error).message}
          </p>
        )}
        {items.map((it) => {
          const q = cart[it.itemId] ?? 0;
          const disabled = !it.availability;
          return (
            <div
              key={it.itemId}
              className={`flex items-center justify-between gap-3 rounded-lg p-3 ${
                disabled ? "opacity-50" : "hover:bg-muted/50"
              }`}
            >
              <div>
                <p className="font-medium">{it.itemName}</p>
                <p className="text-sm text-muted-foreground">₹{it.price}</p>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  size="icon"
                  variant="outline"
                  className="h-7 w-7"
                  disabled={disabled || q === 0}
                  onClick={() =>
                    setCart((c) => ({ ...c, [it.itemId]: Math.max(0, q - 1) }))
                  }
                >
                  <Minus className="h-3 w-3" />
                </Button>
                <span className="w-5 text-center text-sm">{q}</span>
                <Button
                  size="icon"
                  variant="outline"
                  className="h-7 w-7"
                  disabled={disabled}
                  onClick={() =>
                    setCart((c) => ({ ...c, [it.itemId]: q + 1 }))
                  }
                >
                  <Plus className="h-3 w-3" />
                </Button>
              </div>
            </div>
          );
        })}
        {!menu.isLoading && items.length === 0 && (
          <p className="p-3 text-sm text-muted-foreground">
            No menu items yet.
          </p>
        )}
      </div>

      <div className="flex items-center justify-between border-t p-5">
        <div>
          <p className="text-xs text-muted-foreground">Total</p>
          <p className="text-lg font-semibold">₹{total}</p>
        </div>
        <Button
          disabled={orderItems.length === 0 || placeOrder.isPending}
          onClick={() => placeOrder.mutate()}
        >
          {placeOrder.isPending ? "Placing…" : "Place order"}
        </Button>
      </div>
    </div>
  );
}
