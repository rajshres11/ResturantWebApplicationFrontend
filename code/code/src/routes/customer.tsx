import { createFileRoute, Link, Outlet, useRouterState } from "@tanstack/react-router";
import { ShoppingBag } from "lucide-react";
import { BackendSwitcher } from "@/components/backend-switcher";

export const Route = createFileRoute("/customer")({
  component: CustomerLayout,
});

const tabs = [
  { to: "/customer", label: "Account" },
  { to: "/customer/browse", label: "Browse" },
  { to: "/customer/orders", label: "My orders" },
] as const;

function CustomerLayout() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-30 border-b bg-background/80 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="flex h-14 items-center justify-between gap-3">
            <Link
              to="/"
              className="flex items-center gap-2 text-sm font-semibold tracking-tight"
            >
              <span className="grid h-7 w-7 place-items-center rounded-md bg-primary/10 text-primary">
                <ShoppingBag className="h-4 w-4" />
              </span>
              <span className="hidden sm:inline">Tastebridge</span>
              <span className="text-muted-foreground hidden sm:inline">·</span>
              <span className="text-muted-foreground">Diner</span>
            </Link>
            <BackendSwitcher />
          </div>
          <nav className="-mx-1 flex gap-1 overflow-x-auto pb-2 text-sm">
            {tabs.map((t) => {
              const active =
                t.to === "/customer"
                  ? pathname === "/customer"
                  : pathname.startsWith(t.to);
              return (
                <Link
                  key={t.to}
                  to={t.to}
                  className={`whitespace-nowrap rounded-full px-3 py-1.5 transition ${
                    active
                      ? "bg-primary text-primary-foreground shadow-sm"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground"
                  }`}
                >
                  {t.label}
                </Link>
              );
            })}
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-6 py-10">
        <Outlet />
      </main>
    </div>
  );
}
