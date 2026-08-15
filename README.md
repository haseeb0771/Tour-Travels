# Travel Pakistan — Tour Booking App

A full-stack tour booking platform for Pakistan with an AI-powered trip assistant, multi-gateway payments (JazzCash / EasyPaisa / Stripe), and a complete admin dashboard.

**Created by Haseeb Tariq** · GitHub: [haseeb0771](https://github.com/haseeb0771)

---

## Table of Contents

- [Highlights](#highlights)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [AI Trip Assistant](#ai-trip-assistant)
- [API Overview](#api-overview)
- [JazzCash Sandbox Testing Guide](#jazzcash-sandbox-testing-guide)

---

## Highlights

- **AI Trip Assistant** — a chatbot built on Google Gemini with MCP-style tool calling that reads **live data straight from the database** (tours, bookings, stats, expenses, contact info) and can drive a complete **booking flow inside the chat**, finishing with a prefilled `/checkout` link.
- **Real payment gateways** — JazzCash, EasyPaisa, and Stripe, toggled from admin settings.
- **Complete admin suite** — dashboard KPIs, tour/batch management, bookings, expenses & profitability, review moderation, carousel manager, user management, themes, social publishing.
- **Polish** — dark/light theme, glassmorphic UI, Framer Motion animations, toast notifications, live departure countdowns.

---

## Features

### Admin Features

**Dashboard**
- Stats (total bookings, revenue, active tours, users, month-over-month change %)
- Recent bookings (last 5) + 12-month trend charts
- Quick actions (create tour, manage carousels, bookings, users, settings)

**Tour Management**
- Create / edit / delete tours, toggle active/draft, search & filter, paginated list
- Batch CRUD (date ranges, seats, price) and pickup-location management per batch

**Booking Management**
- Paginated bookings, filter by payment status & tour, update payment status
- 12-month booking trend chart

**Expenses & Profitability**
- Expense entries with category / amount / payment method / date / notes
- Total revenue, total expense, net profit (profit/loss badge), profit-margin gauge
- Category breakdown donut chart, searchable expense log

**Reviews**
- Review list with search & status filter, enable/disable, permanent delete

**Carousels**
- Create / edit / delete slides, drag-and-drop reorder, status toggle

**User Management**
- Users list with booking counts, 12-month growth chart

**Settings**
- Company info (name, logo, email, phone, address) & social links
- Manual payment methods + gateway toggles (JazzCash / EasyPaisa / Stripe)
- Theme toggle (light/dark), social API credentials with a test-connection button

**Social Media Publishing**
- Post to Facebook Page, Instagram Business, TikTok, and WhatsApp Business
- Media upload with preview, multi-platform cross-posting, per-platform results

### User Features

- **Auth** — register / login / logout, session via httpOnly access + refresh JWT cookies
- **Profile** — update name & phone
- **Booking** — batch + pickup + seats selection, my-bookings page, receipt modal (print/download), live departure countdown, reviews for paid bookings
- **Wishlist** — save/remove tours, dedicated `/saved` page

### Shared Features

- **Home** — auto-rotating hero carousel, search/filter bar (keyword, region, duration, price, sort), tour grid with pagination, Wall of Memories marquee + lightbox, reviews, contact section
- **Tour Discovery** — detail page (images, itinerary, included/excluded, batches), availability gauge, pickup picker, suggested tours
- **Payment** — multi-gateway checkout modal, dynamic payment methods, success/failure result pages
- **UI/UX** — theme toggle, toasts, responsive glassmorphic design, scroll-snap layout, collapsible resizable admin sidebar, mobile hamburger menu

### AI Trip Assistant

- Floating chat widget on every page, opening with a context-aware greeting (visitor vs. admin)
- **Live database access through tool calls** (not static knowledge):
  - `get_tours`, `get_tour_detail`, `get_contact` — public
  - `get_stats`, `get_bookings`, `get_expenses`, `get_recent_bookings` — admin (403-gated)
  - `create_checkout_link` — completes a booking in one call: fuzzy tour match, auto-picks the next available batch, validates seats/pickup/gateway, returns a prefilled `/checkout` link
- In-chat booking flow (one question at a time), Markdown responses with clickable links, stop button, typing indicators, suggestions

---

## Tech Stack

| Layer | Tech |
|-------|------|
| Frontend | Next.js 16, React 19, TypeScript, Tailwind CSS v4, Framer Motion, Recharts, lucide-react |
| AI | Vercel AI SDK (`ai`, `@ai-sdk/react`, `@ai-sdk/google`) + Google Gemini |
| Backend | Express, Mongoose (MongoDB), JWT, Argon2, Joi, Helmet, Compression, express-rate-limit, express-mongo-sanitize |
| Payments | `stripe`, JazzCash & EasyPaisa HMAC/XML integrations |
| Security | AES-256-GCM encryption for social API tokens at rest |

---

## Project Structure

```
Tour Travels
├── backend/     # Express + Mongoose REST API (CommonJS, port 5000)
└── frontend/    # Next.js 16 app (Turbopack, port 3000) — proxies /api/v1/* → :5000
```

---

## Getting Started

### Prerequisites

- Node.js **18+** (20+ recommended), npm
- MongoDB (local or [MongoDB Atlas](https://www.mongodb.com/atlas))
- A free Google Gemini API key from <https://aistudio.google.com/apikey>

### 1. Backend

```bash
cd backend
npm install
```

Create `backend/.env` — copy the variable names from `backend/.env.example` and fill in real values:

```env
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb://localhost:27017/travel-pakistan
JWT_ACCESS_SECRET=...
JWT_ACCESS_EXPIRE=15m
JWT_REFRESH_SECRET=...
JWT_REFRESH_EXPIRE=7d
FRONTEND_URL=http://localhost:3000
CORS_ORIGIN=http://localhost:3000
# Payment credentials (optional until you enable gateways in settings):
JAZZCASH_MERCHANT_ID=...
JAZZCASH_PASSWORD=...
JAZZCASH_INTEGRITY_SALT=...
EASYPAISA_STORE_ID=...
EASYPAISA_HASH_KEY=...
STRIPE_SECRET_KEY=...
ENCRYPTION_KEY=...   # random 32-byte Base64 key for AES-256-GCM
```

Seed the database (optional) and start:

```bash
npm run seed:tours
npm run seed:carousels
npm run dev        # http://localhost:5000/api/v1/health
```

### 2. Frontend

```bash
cd frontend
npm install
```

Create `frontend/.env.local` (see `frontend/.env.example`):

```env
GEMINI_API_KEY=your-gemini-api-key
GEMINI_MODEL=gemini-3.5-flash-lite   # optional
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=  # optional
```

Start:

```bash
npm run dev        # http://localhost:3000
```

> Frontend API calls to `/api/v1/*` are proxied to `http://localhost:5000` via `next.config.ts`. Restart the dev server after changing `.env.local`.

### Build & lint

```bash
# frontend
npm run build
npm run lint
```

---

## AI Trip Assistant

The chat assistant uses the separate `frontend/src/app/api/ai/{user-chat,admin-chat}` routes:

- Both call Gemini through the Vercel AI SDK (`@ai-sdk/google`).
- Tools are registered schema-first with **zod** (`src/lib/ai/tools.ts`) and cached for 15s to reduce limiter load.
- The **user** route can read tours/contact and create checkout links. The **admin** route additionally gated by `isAdmin` and can query bookings, revenue stats, and expenses.
- Responses are streamed; errors are sanitized to non-leaky client messages (rate-limit, quota, bad key, model unavailable).

Set `GEMINI_MODEL` in `.env.local` to switch models. Note: the `gemini-3.5-flash-lite` model does **not** support `thinkingConfig`, so it is only sent for non-lite models. The free tier is rate-limited (roughly 5 req/min) — the assistant is configured to finish tool loops in a single shot to avoid `429` errors.

---

## API Overview

All routes are prefixed with `/api/v1` and proxied by the frontend:

| Area | Routes |
|------|--------|
| Auth | `/auth` — register, login, logout, refresh, me |
| Tours | `/tours` — list, detail, CRUD (admin), searches |
| Bookings | `/bookings` — create, my-bookings, admin pagination/filter/status |
| Payments | `/payments/jazzcash/*`, `/payments/easypaisa/*`, `/payments/stripe/*` |
| Carousels | `/carousels` — public & admin CRUD, reorder, toggle |
| Settings | `/settings` — company info, payment methods, gateway toggles, social credentials |
| Social | `/social` — publish to Facebook / Instagram / TikTok / WhatsApp |
| Reviews | `/reviews` — list, submit, moderation |
| Wishlist | `/wishlist` — save / list / remove tours |
| Dashboard | `/dashboard` — KPIs, recent bookings, trend charts |
| Expenses | `/admin/expenses` — CRUD + profitability analytics |
| Upload | `/upload` — files (static at `/uploads`) |
| Health | `/health` |

---

## JazzCash Sandbox Testing Guide

### Get sandbox credentials

Register a merchant account at the **JazzCash Sandbox Portal**:

> https://sandbox.jazzcash.com.pk/Sandbox/Registration

You receive a **Merchant ID**, **Password**, and **Integrity Salt**. Put them in `backend/.env`.

### Test card details

The sandbox accepts any 11-digit mobile starting with `03` and any 6-digit CNIC:

| Field | Value |
|-------|-------|
| JazzCash Account (mobile) | `03009999999` |
| CNIC Last 6 Digits | `123456` |

### End-to-end flow

1. Start backend (`npm run dev`) and frontend (`npm run dev`).
2. Open a tour detail page (e.g. `http://localhost:3000/tours/skardu-valley-exploration`).
3. Select a **Batch**, optionally a **Pickup Location**, set **Number of Guests**, click **Book Now** (login redirects back afterward).
4. Fill the **JazzCash Checkout Modal** (traveler name/email/phone, account `03009999999`, CNIC `123456`) and pay.
5. On success the booking is created and seats are decremented.

> Amounts are sent in **paisa** (`PKR 35,000` → `3500000`). Transaction refs follow `T` + `YYMMDD` + `-` + 8 alphanumerics. HMAC-SHA256 is computed over the alphabetically sorted payload keys joined with `&`, with the Integrity Salt appended. Sandbox transactions are fake — no real money moves.

### JazzCash response codes

| Code | Meaning |
|------|---------|
| `000` | Success — booking created, seats decremented |
| `101` | Invalid merchant / credentials mismatch |
| `104` | Insufficient balance (test account) |
| `105` | Invalid CNIC format |
| `106` | Transaction declined (generic) |
| `112` | Mobile number not registered with JazzCash |
| `440` | Transaction expired |
| `504` | Gateway timeout — retry |

---

## License

All rights reserved. © Haseeb Tariq.