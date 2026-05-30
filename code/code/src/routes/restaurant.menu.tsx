import { createFileRoute, Link } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { menuApi, type MenuItem } from "@/lib/api";
import { useRestaurantId } from "@/lib/session";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";
import { Trash2 } from "lucide-react";

export const Route = createFileRoute("/restaurant/menu")({
  component: MenuManager,
});

function MenuManager() {
  const [restaurantId] = useRestaurantId();
  const qc = useQueryClient();

  const menu = useQuery({
    queryKey: ["menu", restaurantId],
    queryFn: () =>
      menuApi.getByRestaurant(restaurantId!).then((r) => r.data),
    enabled: restaurantId != null,
  });

  const [form, setForm] = useState({
    itemName: "",
    price: "",
    availability: true,
  });

  const create = useMutation({
    mutationFn: () =>
      menuApi.create({
        itemName: form.itemName,
        price: Number(form.price),
        availability: form.availability,
        resturantId: restaurantId!,
      }),
    onSuccess: () => {
      toast.success("Item added");
      setForm({ itemName: "", price: "", availability: true });
      qc.invalidateQueries({ queryKey: ["menu", restaurantId] });
    },
    onError: (e) => toast.error((e as Error).message),
  });

  const toggle = useMutation({
    mutationFn: (it: MenuItem) =>
      menuApi.update(it.itemId, {
        itemName: it.itemName,
        price: it.price,
        availability: !it.availability,
        resturantId: restaurantId!,
      }),
    onSuccess: () => {
      toast.success("Availability updated");
      qc.invalidateQueries({ queryKey: ["menu", restaurantId] });
    },
    onError: (e) => toast.error((e as Error).message),
  });

  const remove = useMutation({
    mutationFn: (itemId: number) => menuApi.remove(itemId),
    onSuccess: () => {
      toast.success("Item removed");
      qc.invalidateQueries({ queryKey: ["menu", restaurantId] });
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
    <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight">Menu</h1>
        <p className="mt-1 text-muted-foreground">
          Restaurant #{restaurantId}
        </p>

        {menu.isLoading && (
          <p className="mt-6 text-sm text-muted-foreground">Loading…</p>
        )}
        <ul className="mt-6 divide-y rounded-xl border bg-card">
          {(menu.data ?? []).map((it) => (
            <li
              key={it.itemId}
              className="flex items-center justify-between gap-4 p-4"
            >
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium">{it.itemName}</p>
                <p className="text-sm text-muted-foreground">₹{it.price}</p>
              </div>
              <div className="flex items-center gap-3">
                <span
                  className={`text-xs font-medium ${
                    it.availability
                      ? "text-emerald-600"
                      : "text-muted-foreground"
                  }`}
                >
                  {it.availability ? "Available" : "Unavailable"}
                </span>
                <Switch
                  checked={it.availability}
                  disabled={toggle.isPending}
                  onCheckedChange={() => toggle.mutate(it)}
                  aria-label="Toggle availability"
                />
                <Button
                  variant="ghost"
                  size="icon"
                  disabled={remove.isPending}
                  onClick={() => {
                    if (confirm(`Remove "${it.itemName}"?`)) {
                      remove.mutate(it.itemId);
                    }
                  }}
                  aria-label="Delete item"
                >
                  <Trash2 className="text-destructive" />
                </Button>
              </div>
            </li>
          ))}
          {menu.data && menu.data.length === 0 && (
            <li className="p-6 text-center text-sm text-muted-foreground">
              No items yet.
            </li>
          )}
        </ul>
      </div>

      <aside className="rounded-xl border bg-card p-6 lg:sticky lg:top-6 lg:self-start">
        <h2 className="font-semibold">Add menu item</h2>
        <div className="mt-4 space-y-4">
          <div className="space-y-2">
            <Label htmlFor="n">Name</Label>
            <Input
              id="n"
              value={form.itemName}
              onChange={(e) =>
                setForm((f) => ({ ...f, itemName: e.target.value }))
              }
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="p">Price (₹)</Label>
            <Input
              id="p"
              type="number"
              value={form.price}
              onChange={(e) =>
                setForm((f) => ({ ...f, price: e.target.value }))
              }
            />
          </div>
          <div className="flex items-center justify-between">
            <Label htmlFor="a">Available</Label>
            <Switch
              id="a"
              checked={form.availability}
              onCheckedChange={(v) =>
                setForm((f) => ({ ...f, availability: v }))
              }
            />
          </div>
          <Button
            className="w-full"
            disabled={!form.itemName || !form.price || create.isPending}
            onClick={() => create.mutate()}
          >
            {create.isPending ? "Adding…" : "Add item"}
          </Button>
        </div>
      </aside>
    </div>
  );
}
