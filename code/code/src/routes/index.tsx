import { createFileRoute, Link } from "@tanstack/react-router";
import { UtensilsCrossed, Store, ShoppingBag } from "lucide-react";
import { BackendSwitcher } from "@/components/backend-switcher";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Tastebridge — Order food or run your restaurant" },
      {
        name: "description",
        content:
          "One platform, two doorways: hungry diners place orders, restaurants manage menus and incoming tickets.",
      },
    ],
  }),
  component: Landing,
});

function Landing() {
  return (
    <div className="min-h-screen bg-background">
      <header className="border-b">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-5">
          <div className="flex items-center gap-2 font-semibold tracking-tight">
            <UtensilsCrossed className="h-5 w-5 text-primary" />
            Tastebridge
          </div>
          <BackendSwitcher />
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-6 py-20">
        <span className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
          <span className="h-1.5 w-1.5 rounded-full bg-primary animate-pulse" />
          Fresh, fast, flavorful
        </span>
        <h1 className="mt-5 max-w-3xl text-5xl font-semibold leading-[1.05] tracking-tight md:text-6xl">
          Two doorways. <span className="text-gradient-warm">One kitchen.</span>
        </h1>
        <p className="mt-4 max-w-2xl text-lg text-muted-foreground">
          Pick a side — order food as a diner, or run a restaurant and manage
          incoming orders.
        </p>

        <div className="mt-14 grid gap-6 md:grid-cols-2">
          <Link
            to="/customer"
            className="group relative overflow-hidden rounded-2xl border bg-card p-8 transition hover:-translate-y-1 hover:shadow-glow"
          >
            <div className="absolute inset-x-0 top-0 h-1 bg-gradient-warm" />
            <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-warm text-primary-foreground shadow-glow">
              <ShoppingBag className="h-6 w-6" />
            </div>
            <h2 className="mt-6 text-2xl font-semibold">I'm hungry</h2>
            <p className="mt-2 text-muted-foreground">
              Browse restaurants, build a cart and place an order.
            </p>
            <p className="mt-6 text-sm font-medium text-primary group-hover:underline">
              Enter customer app →
            </p>
          </Link>

          <Link
            to="/restaurant"
            className="group relative overflow-hidden rounded-2xl border bg-card p-8 transition hover:-translate-y-1 hover:shadow-glow"
          >
            <div className="absolute inset-x-0 top-0 h-1 bg-gradient-fresh" />
            <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-fresh text-accent-foreground">
              <Store className="h-6 w-6" />
            </div>
            <h2 className="mt-6 text-2xl font-semibold">I run a restaurant</h2>
            <p className="mt-2 text-muted-foreground">
              Create your venue, add menu items and update order status.
            </p>
            <p className="mt-6 text-sm font-medium text-primary group-hover:underline">
              Enter restaurant app →
            </p>
          </Link>
        </div>
      </main>
    </div>
  );
}
