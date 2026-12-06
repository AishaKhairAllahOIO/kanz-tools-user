# Kanz Tools — Users App

Web client for **Kanz Tools**, a tool and equipment rental service. Customers browse products and packages, fill a cart, book with delivery and pick-up, pay, track their orders, and list their own tools for rent.

## Contents

1. [Tech stack](#1-tech-stack)
2. [Getting started](#2-getting-started)
3. [User journey](#3-user-journey)
4. [Architecture](#4-architecture)
5. [Conventions](#5-conventions)
6. [API contract](#6-api-contract)
7. [Design](#7-design)

---

## 1. Tech stack

| Area | Technology |
|---|---|
| UI | React 19, TypeScript, Vite |
| Routing | React Router 8 |
| Server state | TanStack Query |
| Client state | Zustand |
| HTTP | Axios |
| Forms and validation | React Hook Form, Zod |
| i18n | i18next (Arabic, RTL) |
| Maps | Leaflet |
| Push notifications | Firebase Messaging (optional) |

---

## 2. Getting started

### Prerequisites

| Requirement | Notes |
|---|---|
| Node.js | 20 or newer, with npm |
| Backend | `kanz_toolz` (NestJS + PostgreSQL) on `http://localhost:3000`, or run the UI in mock mode (`VITE_USE_MOCK=true`) |

### Run

```bash
npm install
cp .env.example .env     # adjust values if needed
npm run dev              # http://localhost:5173
```

### Scripts

| Command | Description |
|---|---|
| `npm run dev` | Development server (port 5173) |
| `npm run build` | Type-check (`tsc -b`) then production build into `dist/` |
| `npm run lint` | Run ESLint |

### Environment variables

| Variable | Description |
|---|---|
| `VITE_API_BASE_URL` | API root. Must end with `/api/v1`, e.g. `http://localhost:3000/api/v1` |
| `VITE_USE_MOCK` | `true` runs the UI on mock data without a backend |
| `VITE_PHONE_COUNTRY_CODE` | Default phone country code (default `+963`) |
| `VITE_FIREBASE_*` | Firebase settings for push notifications. Optional; without them only push is disabled |

> The app throws at startup if `VITE_API_BASE_URL` is missing or does not end with `/api/v1`.

### Demo data (backend)

Run from the backend folder, with PostgreSQL running:

```bash
node scripts/seed-demo.cjs --dry   # dry run, nothing saved
node scripts/seed-demo.cjs         # apply
```

The seeder fills the catalog plus orders in every status, addresses, packages and notifications. Demo account passwords come from `DEV_SEED_PASSWORD` in the backend `.env`.

### Mock mode (run without the backend)

The whole app can run on built-in demo data, with no backend, database or network.

```bash
# .env
VITE_USE_MOCK=true
```

Restart `npm run dev` after changing `.env`. Demo login: phone `+963912345678`, password `KanzDemo2026!`.

**What the data is.** The catalog mirrors the backend seed `kanz_toolz/seeds/catalog-demo.sql` one-to-one: 4 categories, 11 products, 15 variants (with insurance amounts and specifications), 30 units, 4 packages (technician fee 25000, delivery zones Damascus 10000 / Rif Dimashq 20000), with the same ids. Orders (pending, in rental, closed), notifications, the owner's tools / publication requests / earnings, reviews and saved custom packages are small in-memory demo sets.

| Area | Where |
|---|---|
| Catalog seed (generated from the SQL) | `src/mock/seed/catalog.seed.ts` |
| In-memory DB: orders, notifications, own tools, reviews, custom packages | `src/mock/db.ts` |
| Mock API implementations for those modules | `src/mock/api.ts` |
| Photo lookup | `src/mock/photos.ts` |
| Per-feature mocks (auth, cart, checkout, profile, favorites, catalog) | `src/features/*/mock/` |

Each real API module is wrapped with `selectApi(real, loadMock)`, so with `VITE_USE_MOCK=false` the mock code is never loaded.

**Photos.** Demo photos live in `src/assets/images/mock-photos/` (WebP, 640px) and are bundled by Vite. Naming: `<slug>.webp` is the main photo and `<slug>-1.webp` … `<slug>-4.webp` are extra angles (slugs: drill, hammer-drill, angle-grinder, circular-saw, lawn-mower, hedge-trimmer, scaffold, concrete-mixer, laser-level, pressure-washer, vacuum, ladder, tool-kit). Sources and licences are in `src/assets/images/mock-photos/CREDITS.md`. Media ids in mock mode look like `mock-photo:drill-2`.

**Limits.** Changes (new orders, reviews, favorites edits, new tools) live in memory and reset on page reload. To add a tool, add its unit to `catalog.seed.ts` and drop its photos in `mock-photos/`.

---

## 3. User journey

| # | Stage | Route | Notes |
|---|---|---|---|
| 1 | Landing | `/` | Hero, rental steps, packages, trending tools, reviews, FAQ |
| 2 | Browse products | `/products`, `/products/:productId`, `/variants/:variantId/units`, `/units/:unitId` | Search, filters, pagination, tool details |
| 3 | Browse packages | `/packages`, `/packages/:packageId` | Ready-made (CURATED) packages |
| 4 | Sign up / sign in | `/register` → `/verify-otp` → `/login` | Phone OTP verification; password reset via `/forgot-password` → `/reset-password` |
| 5 | Cart | `/cart` | Add by button or drag and drop. Adding never navigates to the cart. Guests are sent to login and return to the same page (`?redirect=`) |
| 6 | Checkout | `/checkout` | Pick-up and return dates, delivery address, optional technician, price quote, order confirmation, cash or online (mock) payment |
| 7 | Orders | `/account` (Orders tab), `/orders/:orderId` | Status tracking, see the lifecycle below |
| 8 | Reviews | From the order page | Rate tools after return |
| 9 | Account | `/account?tab=…` | Orders, My tools, Favorites (stored locally), Addresses, My packages |
| 10 | My tools for rent | `/account?tab=tools` | Publish with photos → review → hand over to the company → ready for rent; owner earnings |
| 11 | Notifications | `/notifications` | List with a header counter, plus Firebase push |
| 12 | Info pages | `/faq`, `/help`, `/privacy`, `/terms`, `/refund` | |

### Order lifecycle

| Step | Status |
|---|---|
| 1 | `PENDING` |
| 2 | `ASSIGNED` |
| 3 | `SENT` |
| 4 | `RECEIVED` |
| 5 | `IN_RENTAL` |
| 6 | `RETURNED` |
| 7 | `QUALITY_CHECKED` |
| 8 | `CLOSED` (or `CANCELLED` at any allowed point) |

---

## 4. Architecture

Feature-based structure. Each feature is self-contained and exposes its public API through `index.ts`.

```
src/
├── app/                      # app-wide concerns
│   ├── layouts/              # auth-layout, main-layout (header and footer)
│   ├── providers/            # Query, I18n, Theme, combined in AppProviders
│   ├── router/               # routeTree.tsx, guard/ProtectedRoute, lazyRoute
│   ├── styles/               # index.css: tokens, base, fonts, page styles
│   ├── locales/ar/           # Arabic translation files
│   └── config/               # app.config.ts (USE_MOCK), selectApi.ts (mock/real switch)
├── features/<feature>/
│   ├── api/                  # <name>.api.ts, <name>.endpoints.ts, <name>.keys.ts
│   ├── hooks/                # React Query hooks
│   ├── store/                # optional Zustand store
│   ├── schemas/              # optional Zod schemas
│   ├── components/  pages/  types/  utils/  mock/
│   ├── routes/               # <name>.paths.ts, <name>.routes.ts, index.ts
│   └── index.ts              # public API of the feature
└── shared/
    ├── api/                  # AxiosClient.ts, ApiError.ts, api.types.ts
    ├── media/                # image upload, fetch and URLs
    └── components/  ui/  hooks/  utils/  i18n/
```

### Features

| Feature | Sub-features |
|---|---|
| `auth` | |
| `booking` | `cart`, `checkout`, `availability` |
| `catalog` | `categories`, `packages`, `products` |
| `orders` | `payments` |
| `profile` | `addresses` |
| `provider` | |
| `reviews` | |
| `notifications` | |
| `favorites` | |
| `landing` | |
| `info` | |

### Data flow

`Component` → `hook (React Query)` → `<feature>.api.ts` → `AxiosClient` → backend

| Concern | Approach |
|---|---|
| Auth and errors | `AxiosClient` attaches the token, refreshes it on 401, and normalizes failures into `ApiError` |
| Mock vs real API | `selectApi` switches according to `VITE_USE_MOCK` |
| Optimistic updates | Cart, notifications and address deletion. Never used for payment or delivery |
| Code splitting | Every page except the landing page loads on demand via `lazyPage`; Firebase and Leaflet load only when needed |

---

## 5. Conventions

### Naming

| Item | Style | Example |
|---|---|---|
| Folders | `kebab-case` | `footer-section/` |
| Components and pages | `PascalCase.tsx` | `FooterSection.tsx` |
| Everything else | `camelCase` | `auth.api.ts`, `useLogin.ts` |

### Import aliases

Defined in `tsconfig.app.json` and `vite.config.ts`.

| Alias | Resolves to |
|---|---|
| `@/` | `src/` |
| `@app/` | `src/app/` |
| `@shared/` | `src/shared/` |
| `@features/` | `src/features/` |
| `@assets/` | `src/assets/` |

---

## 6. API contract

Reference: `docs/Kanz-Tools-User-Endpoints.yaml`. Any operation missing from the spec is not registered as a route and sends no request.

---

## 7. Design

| Aspect | Choice |
|---|---|
| Direction | Fully RTL, Arabic first |
| Font | Changa |
| Primary color | Orange `#ff8800` on a light background |
| Tokens | `src/app/styles/tokens.css` and `landing/tokens.css` |
| Responsiveness | Mobile first; breakpoints at 1023, 767 and 480 px |
| Footer | Link groups collapse into an accordion on phones (≤ 767 px) |
