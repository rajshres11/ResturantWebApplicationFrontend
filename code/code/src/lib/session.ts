// Lightweight client-side session helpers (no real auth — the API has none).
import { useEffect, useState } from "react";

const CUSTOMER_KEY = "ro.customerId";
const RESTAURANT_KEY = "ro.restaurantId";

function read(key: string): number | null {
  if (typeof window === "undefined") return null;
  const v = window.localStorage.getItem(key);
  return v ? Number(v) : null;
}

function write(key: string, value: number | null) {
  if (typeof window === "undefined") return;
  if (value == null) window.localStorage.removeItem(key);
  else window.localStorage.setItem(key, String(value));
  window.dispatchEvent(new StorageEvent("storage", { key }));
}

export function useStoredId(key: string) {
  const [id, setId] = useState<number | null>(() => read(key));
  useEffect(() => {
    const onChange = (e: StorageEvent) => {
      if (e.key === key || e.key === null) setId(read(key));
    };
    window.addEventListener("storage", onChange);
    return () => window.removeEventListener("storage", onChange);
  }, [key]);
  return [id, (v: number | null) => write(key, v)] as const;
}

export const useCustomerId = () => useStoredId(CUSTOMER_KEY);
export const useRestaurantId = () => useStoredId(RESTAURANT_KEY);
