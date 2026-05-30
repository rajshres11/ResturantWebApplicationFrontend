<div align="center">

# 🍽️ Tastebridge

**One platform, two doorways** — hungry diners place orders, restaurants manage menus and incoming tickets.

[![TanStack Start](https://img.shields.io/badge/TanStack_Start-v1-FF4154?style=flat-square&logo=react)](https://tanstack.com/start)
[![React](https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=black)](https://react.dev)
[![Vite](https://img.shields.io/badge/Vite-7-646CFF?style=flat-square&logo=vite&logoColor=white)](https://vitejs.dev)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-v4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![Spring Boot](https://img.shields.io/badge/Spring_Boot-API-6DB33F?style=flat-square&logo=springboot&logoColor=white)](https://spring.io/projects/spring-boot)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg?style=flat-square)](#-license)

[🌐 Live Demo](https://taste-bridge-foms.lovable.app) · [🐛 Report Bug](../../issues) · [✨ Request Feature](../../issues)

</div>

---

## 📖 About

Tastebridge is a full-stack food-ordering platform with a single React frontend that serves **two distinct experiences** — a customer ordering portal and a restaurant management dashboard — both backed by a shared Spring Boot REST API.

## ✨ Features

### 🧑‍🍳 For Diners — `/customer`
- Browse restaurants and live menus
- Build a cart and place orders
- Track order status: **Placed → Preparing → Delivered**
- Cancel orders with friendly, contextual messages

### 🏪 For Restaurants — `/restaurant`
- Create and manage your venue
- Add, edit, and toggle availability of menu items
- View incoming orders in real time
- Update order status from the kitchen dashboard

### 🎨 Platform
- Warm-orange + fresh-teal palette with gradient accents
- 🔀 Built-in **Backend Switcher** — flip between `localhost:8080` and the cloud backend from the header
- 📱 Responsive, sticky two-row navigation
- ⚡ SSR + file-based routing via TanStack Start

---

## 🚀 Getting Started

### Prerequisites
- [Bun](https://bun.sh) or Node.js **20+**
- A running Spring Boot backend on `http://localhost:8080`, **or** use the hosted instance

### Installation

```bash
# 1. Clone the repo
git clone https://github.com/<your-username>/tastebridge.git
cd tastebridge

# 2. Install dependencies
bun install

# 3. Start the dev server
bun run dev
```

The app starts on **[http://localhost:8080](http://localhost:8080)** (or the next free port).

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

To point at a local backend, click the **Backend** chip in the header and choose **Local (localhost:8080)**, or paste any custom URL.

### Environment variables

Create a `.env` file in the project root:

```env
VITE_API_BASE_URL=http://localhost:8080
```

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

| Token | Purpose |
|---|---|
| `--primary` | Warm orange |
| `--accent` | Fresh teal |
| `.bg-gradient-warm` | Orange gradient backgrounds |
| `.bg-gradient-fresh` | Teal gradient backgrounds |
| `.bg-gradient-sunset` | Multi-stop hero gradient |
| `.text-gradient-warm` | Gradient text |
| `.shadow-glow` | Soft glow shadow |

> Always use semantic tokens (`bg-primary`, `text-foreground`, …) instead of raw color classes.

---

## 📜 Scripts

| Command | What it does |
|---|---|
| `bun run dev` | Start the dev server |
| `bun run build` | Production build |
| `bun run lint` | ESLint check |

---

## 🛠 Tech Stack

**Frontend**
- [TanStack Start v1](https://tanstack.com/start) — SSR + file-based routing
- [React 19](https://react.dev) + [Vite 7](https://vitejs.dev)
- [Tailwind CSS v4](https://tailwindcss.com) + [shadcn/ui](https://ui.shadcn.com)
- [lucide-react](https://lucide.dev), [TanStack Query](https://tanstack.com/query), [Sonner](https://sonner.emilkowal.ski)

**Backend** *(separate repo)*
- Spring Boot REST API
- Hosted on Render

---

## 🤝 Contributing

Contributions, issues, and feature requests are welcome!

1. Fork the project
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

---

## 📄 License

Distributed under the **MIT License**. See `LICENSE` for more information.

---

<div align="center">

Made with ☕ and a hungry stomach.

⭐ **Star this repo if you found it useful!**

</div>
