import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { restaurantApi } from "@/lib/api";
import { useRestaurantId } from "@/lib/session";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";

export const Route = createFileRoute("/restaurant/")({
  component: VenuePicker,
});

function VenuePicker() {
  const [restaurantId, setRestaurantId] = useRestaurantId();
  const qc = useQueryClient();
  const restaurants = useQuery({
    queryKey: ["restaurants"],
    queryFn: () => restaurantApi.getAll().then((r) => r.data),
  });

  const [form, setForm] = useState({ resturantName: "", location: "" });
  const create = useMutation({
    mutationFn: () => restaurantApi.create(form),
    onSuccess: (r) => {
      toast.success(`Created ${r.data.resturantName}`);
      setRestaurantId(r.data.resturantId);
      setForm({ resturantName: "", location: "" });
      qc.invalidateQueries({ queryKey: ["restaurants"] });
    },
    onError: (e) => toast.error((e as Error).message),
  });

  return (
    <div className="grid gap-10 lg:grid-cols-2">
      <section>
        <h1 className="text-3xl font-semibold tracking-tight">
          Pick a venue to manage
        </h1>
        <p className="mt-1 text-muted-foreground">
          Switch between any restaurant in the system.
        </p>

        {restaurants.isLoading && (
          <p className="mt-6 text-sm text-muted-foreground">Loading…</p>
        )}
        <ul className="mt-6 space-y-2">
          {(restaurants.data ?? []).map((r) => {
            const active = r.resturantId === restaurantId;
            return (
              <li key={r.resturantId}>
                <button
                  onClick={() => {
                    setRestaurantId(r.resturantId);
                    toast(`Managing ${r.resturantName}`);
                  }}
                  className={`flex w-full items-center justify-between rounded-lg border bg-card p-4 text-left transition hover:border-primary ${
                    active ? "border-primary ring-2 ring-primary/20" : ""
                  }`}
                >
                  <div>
                    <p className="font-medium">{r.resturantName}</p>
                    <p className="text-sm text-muted-foreground">
                      {r.location}
                    </p>
                  </div>
                  {active && (
                    <span className="text-xs font-medium text-primary">
                      ACTIVE
                    </span>
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      </section>

      <section className="rounded-xl border bg-card p-6">
        <h2 className="text-xl font-semibold">Add a new restaurant</h2>
        <div className="mt-6 space-y-4">
          <div className="space-y-2">
            <Label htmlFor="n">Name</Label>
            <Input
              id="n"
              value={form.resturantName}
              onChange={(e) =>
                setForm((f) => ({ ...f, resturantName: e.target.value }))
              }
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="l">Location</Label>
            <Input
              id="l"
              value={form.location}
              onChange={(e) =>
                setForm((f) => ({ ...f, location: e.target.value }))
              }
            />
          </div>
          <Button
            disabled={!form.resturantName || !form.location || create.isPending}
            onClick={() => create.mutate()}
          >
            {create.isPending ? "Creating…" : "Create restaurant"}
          </Button>
        </div>
      </section>
    </div>
  );
}
