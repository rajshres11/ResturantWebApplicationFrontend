import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { customerApi, type Customer } from "@/lib/api";
import { useCustomerId } from "@/lib/session";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";

export const Route = createFileRoute("/customer/")({
  component: CustomerAccount,
});

function CustomerAccount() {
  const [customerId, setCustomerId] = useCustomerId();
  const navigate = useNavigate();
  const qc = useQueryClient();

  const profile = useQuery({
    queryKey: ["customer", customerId],
    queryFn: () => customerApi.getById(customerId!).then((r) => r.data),
    enabled: customerId != null,
  });

  if (customerId == null) {
    return (
      <IdentifySignup
        onIdentified={(c) => {
          setCustomerId(c.customerId);
          toast.success(`Welcome, ${c.customerName}`);
          navigate({ to: "/customer/browse" });
        }}
      />
    );
  }

  return (
    <div className="max-w-xl">
      <h1 className="text-3xl font-semibold tracking-tight">Your account</h1>
      <p className="mt-1 text-muted-foreground">
        Signed in as customer #{customerId}.
      </p>

      {profile.isLoading && <p className="mt-8 text-sm">Loading…</p>}
      {profile.error && (
        <p className="mt-8 text-sm text-destructive">
          {(profile.error as Error).message}
        </p>
      )}
      {profile.data && (
        <ProfileForm
          customer={profile.data}
          onSaved={() => qc.invalidateQueries({ queryKey: ["customer"] })}
        />
      )}

      <Button
        variant="outline"
        className="mt-8"
        onClick={() => {
          setCustomerId(null);
          toast("Signed out");
        }}
      >
        Sign out
      </Button>
    </div>
  );
}

function IdentifySignup({ onIdentified }: { onIdentified: (c: Customer) => void }) {
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [contact, setContact] = useState("");
  const [form, setForm] = useState({
    customerName: "",
    email: "",
    contact: "",
    address: "",
  });

  const login = useMutation({
    mutationFn: () => customerApi.getByContact(contact),
    onSuccess: (r) => onIdentified(r.data),
    onError: (e) => toast.error((e as Error).message),
  });

  const signup = useMutation({
    mutationFn: () => customerApi.create(form),
    onSuccess: (r) => onIdentified(r.data),
    onError: (e) => toast.error((e as Error).message),
  });

  return (
    <div className="max-w-md">
      <h1 className="text-3xl font-semibold tracking-tight">
        {mode === "login" ? "Welcome back" : "Create account"}
      </h1>
      <p className="mt-1 text-muted-foreground">
        {mode === "login"
          ? "Enter your phone number to continue."
          : "Tell us a bit about you."}
      </p>

      {mode === "login" ? (
        <div className="mt-8 space-y-4">
          <div className="space-y-2">
            <Label htmlFor="c">Phone number</Label>
            <Input
              id="c"
              placeholder="e.g. 8644007913"
              value={contact}
              onChange={(e) => setContact(e.target.value)}
            />
          </div>
          <Button
            className="w-full"
            disabled={!contact || login.isPending}
            onClick={() => login.mutate()}
          >
            {login.isPending ? "Looking up…" : "Continue"}
          </Button>
          <button
            className="text-sm text-muted-foreground hover:text-foreground"
            onClick={() => setMode("signup")}
          >
            New here? Create an account →
          </button>
        </div>
      ) : (
        <div className="mt-8 space-y-4">
          {[
            ["customerName", "Name"],
            ["email", "Email"],
            ["contact", "Phone"],
            ["address", "Address"],
          ].map(([k, label]) => (
            <div key={k} className="space-y-2">
              <Label htmlFor={k}>{label}</Label>
              <Input
                id={k}
                value={(form as Record<string, string>)[k]}
                onChange={(e) =>
                  setForm((f) => ({ ...f, [k]: e.target.value }))
                }
              />
            </div>
          ))}
          <Button
            className="w-full"
            disabled={
              !form.customerName ||
              !form.email ||
              !form.contact ||
              signup.isPending
            }
            onClick={() => signup.mutate()}
          >
            {signup.isPending ? "Creating…" : "Create account"}
          </Button>
          <button
            className="text-sm text-muted-foreground hover:text-foreground"
            onClick={() => setMode("login")}
          >
            ← Back to sign in
          </button>
        </div>
      )}
    </div>
  );
}

function ProfileForm({
  customer,
  onSaved,
}: {
  customer: Customer;
  onSaved: () => void;
}) {
  const [form, setForm] = useState({
    customerName: customer.customerName,
    email: customer.email,
    contact: customer.contact,
    address: customer.address,
  });
  const save = useMutation({
    mutationFn: () => customerApi.update(customer.customerId, form),
    onSuccess: () => {
      toast.success("Profile updated");
      onSaved();
    },
    onError: (e) => toast.error((e as Error).message),
  });

  return (
    <div className="mt-8 space-y-4 rounded-xl border bg-card p-6">
      {[
        ["customerName", "Name"],
        ["email", "Email"],
        ["contact", "Phone"],
        ["address", "Address"],
      ].map(([k, label]) => (
        <div key={k} className="space-y-2">
          <Label htmlFor={k}>{label}</Label>
          <Input
            id={k}
            value={(form as Record<string, string>)[k]}
            onChange={(e) =>
              setForm((f) => ({ ...f, [k]: e.target.value }))
            }
          />
        </div>
      ))}
      <Button onClick={() => save.mutate()} disabled={save.isPending}>
        {save.isPending ? "Saving…" : "Save changes"}
      </Button>
    </div>
  );
}
