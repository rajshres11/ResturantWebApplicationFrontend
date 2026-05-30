// API client — backed by the Spring Boot backend.
// Base URL is configurable at runtime via the in-app Backend switcher
// (stored in localStorage under "api.base.url"), and falls back to
// VITE_API_BASE_URL, then the Render deployment.

const DEFAULT_API_BASE_URL =
  (import.meta.env.VITE_API_BASE_URL as string | undefined) ??
  "https://resturantwebapplication.onrender.com";

const STORAGE_KEY = "api.base.url";

export function getApiBaseUrl(): string {
  if (typeof window === "undefined") return DEFAULT_API_BASE_URL;
  const stored = window.localStorage.getItem(STORAGE_KEY);
  return (stored && stored.trim()) || DEFAULT_API_BASE_URL;
}

export function setApiBaseUrl(url: string) {
  if (typeof window === "undefined") return;
  const cleaned = url.trim().replace(/\/+$/, "");
  if (cleaned) window.localStorage.setItem(STORAGE_KEY, cleaned);
  else window.localStorage.removeItem(STORAGE_KEY);
  window.dispatchEvent(new Event("api-base-url-changed"));
}

export { DEFAULT_API_BASE_URL };

export type Customer = {
  customerId: number;
  customerName: string;
  email: string;
  contact: string;
  address: string;
};

export type Restaurant = {
  resturantId: number;
  resturantName: string;
  location: string;
};

export type MenuItem = {
  itemId: number;
  itemName: string;
  price: number;
  availability: boolean;
};

export type OrderItem = {
  orderItemId: number;
  itemName: string;
  price: number;
  quantity: number;
  subTotal: number;
};

export type Order = {
  orderId: number;
  totalAmount: number;
  orderStatus: string;
  items: OrderItem[];
};

// ---- HTTP helper ----------------------------------------------------------
type ApiEnvelope<T> = { status?: number; message?: string; data: T };

async function request<T>(
  path: string,
  init?: RequestInit & { query?: Record<string, string | number | undefined> },
): Promise<T> {
  const url = new URL(`${getApiBaseUrl()}${path}`);
  if (init?.query) {
    for (const [k, v] of Object.entries(init.query)) {
      if (v !== undefined && v !== null) url.searchParams.set(k, String(v));
    }
  }
  const res = await fetch(url.toString(), {
    ...init,
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
      ...(init?.headers ?? {}),
    },
  });
  const text = await res.text();
  let body: unknown = null;
  if (text) {
    try {
      body = JSON.parse(text);
    } catch {
      body = text;
    }
  }
  // Backend sometimes returns 3xx (e.g. 302) with a valid envelope body.
  // Treat any response that carries an envelope with `data` as success.
  const hasEnvelope =
    body && typeof body === "object" && "data" in (body as object);
  if (!res.ok && !hasEnvelope) {
    const msg =
      (body && typeof body === "object" && "message" in body
        ? String((body as { message?: unknown }).message ?? "")
        : "") || `Request failed (${res.status})`;
    throw new Error(msg);
  }
  return body as T;
}

// Spring controller wraps everything in { status, message, data }.
function wrap<T>(p: Promise<ApiEnvelope<T>>): Promise<{ data: T }> {
  return p.then((r) => ({ data: r.data }));
}

// ---- Mappers (some backend DTOs have typos / int prices) ------------------
function toMenuItem(r: {
  itemId: number;
  itemName?: string;
  itmeName?: string;
  price: number;
  availability: boolean;
}): MenuItem {
  return {
    itemId: r.itemId,
    itemName: r.itemName ?? r.itmeName ?? "",
    price: r.price,
    availability: r.availability,
  };
}

function mapMenuList(data: MenuItem[] | unknown[]): MenuItem[] {
  return (data as Parameters<typeof toMenuItem>[0][]).map(toMenuItem);
}

// =======================
// Customer
// =======================
export const customerApi = {
  create: (b: Omit<Customer, "customerId">) =>
    wrap(
      request<ApiEnvelope<Customer>>("/customer/create", {
        method: "POST",
        body: JSON.stringify(b),
      }),
    ),

  update: (id: number, b: Omit<Customer, "customerId">) =>
    wrap(
      request<ApiEnvelope<Customer>>(`/customer/update/${id}`, {
        method: "PUT",
        body: JSON.stringify(b),
      }),
    ),

  getById: (id: number) =>
    wrap(request<ApiEnvelope<Customer>>(`/customer/get/id/${id}`)),

  getByContact: (contact: string) =>
    wrap(
      request<ApiEnvelope<Customer>>(
        `/customer/get/bycontact/${encodeURIComponent(contact)}`,
      ),
    ),

  getAll: () => wrap(request<ApiEnvelope<Customer[]>>("/customer/get/all")),
};

// =======================
// Restaurant
// =======================
export const restaurantApi = {
  create: (b: { resturantName: string; location: string }) =>
    wrap(
      request<ApiEnvelope<Restaurant>>("/resturant/create", {
        method: "POST",
        body: JSON.stringify(b),
      }),
    ),

  getAll: () =>
    wrap(request<ApiEnvelope<Restaurant[]>>("/resturant/get/all")),

  getByLocation: (location: string) =>
    wrap(
      request<ApiEnvelope<Restaurant[]>>(
        `/resturant/get/location/${encodeURIComponent(location)}`,
      ),
    ),
};

// =======================
// Menu
// =======================
export const menuApi = {
  create: (b: {
    itemName: string;
    price: number;
    availability: boolean;
    resturantId: number;
  }) =>
    request<ApiEnvelope<MenuItem>>("/menuitem/create", {
      method: "POST",
      body: JSON.stringify(b),
    }).then((r) => ({ data: toMenuItem(r.data as Parameters<typeof toMenuItem>[0]) })),

  update: (
    itemId: number,
    b: {
      itemName: string;
      price: number;
      availability: boolean;
      resturantId: number;
    },
  ) =>
    request<ApiEnvelope<MenuItem>>(`/menuitem/update/${itemId}`, {
      method: "PUT",
      body: JSON.stringify(b),
    }).then((r) => ({ data: toMenuItem(r.data as Parameters<typeof toMenuItem>[0]) })),

  getByRestaurant: (resturantId: number) =>
    request<ApiEnvelope<MenuItem[]>>(
      `/resturant/get/menuItems/${resturantId}`,
    ).then((r) => ({ data: mapMenuList(r.data) })),

  remove: (itemId: number) =>
    request<ApiEnvelope<string>>(`/menuitem/delete/${itemId}`, {
      method: "DELETE",
    }).then(() => ({ data: true as const })),

  getAll: () =>
    request<ApiEnvelope<MenuItem[]>>("/menuitem/get/all").then((r) => ({
      data: mapMenuList(r.data),
    })),
};

// =======================
// Orders
// =======================
export const orderApi = {
  save: (b: {
    customerId: number;
    items: { itemId: number; quantity: number }[];
  }) =>
    wrap(
      request<ApiEnvelope<Order>>("/order/save", {
        method: "POST",
        body: JSON.stringify(b),
      }),
    ),

  updateStatus: (orderId: number, orderStatus: string) =>
    wrap(
      request<ApiEnvelope<Order>>(`/order/update/${orderId}`, {
        method: "PUT",
        body: JSON.stringify({ orderStatus }),
      }),
    ),

  cancel: (orderId: number) =>
    wrap(
      request<ApiEnvelope<Order>>(`/order/cancelOrder/${orderId}`, {
        method: "PUT",
      }),
    ),

  getById: (orderId: number) =>
    wrap(request<ApiEnvelope<Order>>(`/order/get/orderId/${orderId}`)),

  getByCustomer: (customerId: number) =>
    wrap(
      request<ApiEnvelope<Order[]>>(
        `/order/getall/customerId/${customerId}`,
      ),
    ),

  getAll: () => wrap(request<ApiEnvelope<Order[]>>("/order/getall")),

  getByAmountRange: (min: number, max: number) =>
    wrap(
      request<ApiEnvelope<Order[]>>("/order/getOrdersBy/amount", {
        query: { minAmount: min, maxAmount: max },
      }),
    ),
};
