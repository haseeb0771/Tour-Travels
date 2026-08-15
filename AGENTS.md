# AGENTS.md

## Two packages

```
D:\Tour Travels
├── backend/       Express + Mongoose (CommonJS)
└── frontend/      Next.js 16 + React 19 + TypeScript + Tailwind v4
```

Each has its own `package.json`, `node_modules/`, and dev scripts.

## Commands

| Package   | Dev               | Build            | Lint                         |
|-----------|-------------------|------------------|------------------------------|
| `backend` | `npm run dev`     | `npm start`      | —                            |
| `frontend`| `npm run dev`     | `npm run build`  | `npm run lint` (`eslint`)    |

- Backend dev uses `node --watch server.js` (no nodemon needed, built-in Node 18+ file watcher).
- No test framework is configured in either package.

## Backend quirks

- **CommonJS** (`require`/`module.exports`), not ESM.
- **`.env`** is loaded manually at `backend/server.js:1` — it is NOT loaded automatically.
- API routes under `/api/v1/*` (auth, tours, bookings, health).
- JWT access/refresh tokens sent as **httpOnly cookies** (`sameSite: "strict"`). Refresh cookie scoped to `path: "/api/v1/auth/refresh"`.
- Mongoose + Joi validators live in `backend/src/validators/`, applied via `validate` middleware.

## Frontend quirks

- **Next.js 16 has breaking changes.** See `frontend/AGENTS.md` and `node_modules/next/dist/docs/` before writing code.
- **Tailwind CSS v4** (not v3). PostCSS config uses `@tailwindcss/postcss` plugin, not `tailwindcss`. Utility: `cn()` from `clsx` + `tailwind-merge` in `src/lib/utils.ts`.
- **ESLint flat config** (`eslint.config.mjs`), uses `eslint-config-next` (core-web-vitals + typescript).
- **API proxy**: `next.config.ts` rewrites `/api/v1/:path*` → `http://localhost:5000/api/v1/:path*`. Frontend API client (`src/lib/api.ts`) uses `credentials: "include"`.
- **Path alias**: `@/*` maps to `./src/*`.
- **Auth context** in `src/lib/auth-context.tsx` is a `"use client"` provider. `useAuth()` hook must be called within `<AuthProvider>`.

## Existing instruction files

- `frontend/AGENTS.md` — preserves the Next.js 16 "this is not the Next.js you know" warning.
- `frontend/CLAUDE.md` — `@AGENTS.md` (just a reference to the above).
