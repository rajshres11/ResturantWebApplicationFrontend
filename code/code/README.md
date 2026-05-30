# Tastebridge

One platform, two doorways — hungry diners place orders, restaurants manage menus and incoming tickets.

Built with **TanStack Start**, **React 19**, **Vite 7**, **Tailwind CSS v4**, and **shadcn/ui**, backed by a Spring Boot REST API.

---

## ✨ Features

### For Diners (`/customer`)
- Browse restaurants and live menus
- Build a cart and place orders
- Track order status (Placed → Preparing → Delivered)
- Cancel orders with friendly, contextual messages

### For Restaurants (`/restaurant`)
- Create and manage your venue
- Add, edit, and toggle availability of menu items
- View incoming orders in real time
- Update order status from the kitchen dashboard

### Platform
- 🎨 Warm-orange + fresh-teal palette with gradient accents
- 🔀 Built-in **Backend Switcher** — flip between `localhost:8080` and the cloud backend from the header
- 📱 Responsive, sticky two-row navigation
- ⚡ SSR + file-based routing via TanStack Start

---

## 🚀 Getting Started

### Prerequisites
- [Bun](https://bun.sh) (or Node.js 20+)
- A running backend (Spring Boot) on `http://localhost:8080` **or** use the hosted instance

### Install & run

```bash
bun install
bun run dev
```

The app starts on [http://localhost:8080](http://localhost:8080) (or the next free port).

### Build for production

```bash
bun run build
```

---

## 🔌 Backend Configuration

The frontend talks to a Spring Boot API. The base URL is resolved in this order:

1. Value saved via the in-app **Backend Switcher** (stored in `localStorage` under `api.base.url`)
2. `VITE_API_BASE_URL` environment variable
3. Default: `https://resturantwebapplication.onrender.com`

To point at a local backend, click the **Backend** chip in the header and choose **Local (localhost:8080)**, or paste a custom URL.

---

## 📁 Project Structure

```
src/
├── routes/                    # File-based routes (TanStack Start)
│   ├── __root.tsx             # App shell
│   ├── index.tsx              # Landing page
│   ├── customer.tsx           # Customer layout
│   ├── customer.browse.tsx    # Browse restaurants & menus
│   ├── customer.orders.tsx    # Order history & cancel
│   ├── restaurant.tsx         # Restaurant layout
│   ├── restaurant.menu.tsx    # Menu management
│   └── restaurant.orders.tsx  # Order dashboard
├── components/
│   ├── backend-switcher.tsx   # Runtime backend URL switcher
│   ├── status-badge.tsx       # Order status pill
│   └── ui/                    # shadcn/ui primitives
├── lib/
│   └── api.ts                 # Typed Spring Boot API client
└── styles.css                 # Design tokens & gradient utilities
```

---

## 🎨 Design System

Colors, gradients, and shadows are defined as CSS custom properties in `src/styles.css`:

- `--primary` — warm orange
- `--accent` — fresh teal
- `.bg-gradient-warm`, `.bg-gradient-fresh`, `.bg-gradient-sunset`
- `.text-gradient-warm`, `.shadow-glow`

Use semantic tokens (`bg-primary`, `text-foreground`, …) instead of raw color classes.

---

## 📜 Scripts

| Command | What it does |
|---|---|
| `bun run dev` | Start the dev server |
| `bun run build` | Production build |
| `bun run lint` | ESLint check |

---

## 🛠 Tech Stack

- **Framework:** TanStack Start v1 (SSR + file-based routing)
- **UI:** React 19, Tailwind CSS v4, shadcn/ui, lucide-react
- **Data:** TanStack Query, native `fetch`
- **Notifications:** Sonner
- **Backend:** Spring Boot REST API (separate repo)

---

Made with ☕ and a hungry stomach.
