import { useEffect, useState } from "react";
import { Server, Check } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  getApiBaseUrl,
  setApiBaseUrl,
  DEFAULT_API_BASE_URL,
} from "@/lib/api";

const PRESETS = [
  { label: "Local (localhost:8080)", url: "http://localhost:8080" },
  { label: "Render (cloud)", url: "https://resturantwebapplication.onrender.com" },
];

export function BackendSwitcher() {
  const qc = useQueryClient();
  const [current, setCurrent] = useState<string>(DEFAULT_API_BASE_URL);
  const [draft, setDraft] = useState<string>(DEFAULT_API_BASE_URL);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const sync = () => {
      const v = getApiBaseUrl();
      setCurrent(v);
      setDraft(v);
    };
    sync();
    window.addEventListener("api-base-url-changed", sync);
    return () => window.removeEventListener("api-base-url-changed", sync);
  }, []);

  const apply = (url: string) => {
    setApiBaseUrl(url);
    qc.invalidateQueries();
    toast.success("Backend switched", { description: url });
    setOpen(false);
  };

  const short = current.replace(/^https?:\/\//, "");

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button className="inline-flex items-center gap-2 rounded-full border bg-card px-3 py-1.5 text-xs font-medium text-muted-foreground transition hover:border-primary hover:text-foreground">
          <Server className="h-3.5 w-3.5 text-primary" />
          <span className="hidden sm:inline">Backend:</span>
          <code className="text-foreground">{short}</code>
        </button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-80">
        <div className="space-y-3">
          <div>
            <p className="text-sm font-semibold">Backend URL</p>
            <p className="text-xs text-muted-foreground">
              Point the app at a different backend instance.
            </p>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="backend-url" className="text-xs">
              Custom URL
            </Label>
            <div className="flex gap-2">
              <Input
                id="backend-url"
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder="http://localhost:8080"
                className="h-9 text-sm"
              />
              <Button size="sm" onClick={() => apply(draft)}>
                Save
              </Button>
            </div>
          </div>

          <div className="space-y-1">
            <p className="text-xs font-medium text-muted-foreground">Presets</p>
            {PRESETS.map((p) => {
              const active = current === p.url;
              return (
                <button
                  key={p.url}
                  onClick={() => apply(p.url)}
                  className="flex w-full items-center justify-between rounded-md px-2 py-1.5 text-left text-sm hover:bg-accent"
                >
                  <span>
                    <span className="font-medium">{p.label}</span>
                    <span className="ml-2 text-xs text-muted-foreground">
                      {p.url.replace(/^https?:\/\//, "")}
                    </span>
                  </span>
                  {active && <Check className="h-4 w-4 text-primary" />}
                </button>
              );
            })}
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}
