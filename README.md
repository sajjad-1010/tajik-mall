# Tajik Mall MVP Base

Full-stack starter for an ecommerce MVP using Next.js (App Router) with role-based access.

## Product direction

- UI/UX and flow clarity are the highest priority for investor-facing MVP work.
- See `docs/investor-demo-priorities.md` for the implementation rules used in this repo.

## Stack

- Next.js 16 + TypeScript
- React 19
- Tailwind CSS 4
- SQLite (Node built-in `node:sqlite`)

## Run

```bash
npm install
npm run dev
```

Dev server is fixed to:

- `http://localhost:4000`

Production:

```bash
npm run build
npm run start
```

## SQLite bootstrap

Database is auto-created on first run at:

- `data/tajik-mall.sqlite`

Optional manual init:

```bash
npm run db:init
```

Map/location storage is initialized in SQLite as well:

- `addresses.lat`
- `addresses.lng`
- `route_cache` (cached route distance/duration)

## Demo accounts

- `admin@tajikmall.com / admin123`
- `customer@tajikmall.com / customer123`
- `vendor@tajikmall.com / vendor123`
- `courier@tajikmall.com / courier123`

## Frontend routes

- `/` login + access visibility for current user
- `/customer` overview of customer journey
- `/customer/products`
- `/customer/checkout`
- `/customer/orders`
- `/vendor`
- `/courier`
- `/courier/tasks`
- `/admin/role-selector` (admin only)

## API routes

- `POST /api/auth/login`
- `POST /api/auth/logout`
- `GET /api/auth/me`
- `GET /api/health`
- `GET /api/customer/catalog` (session required)
- `GET /api/customer/orders` (session required)
- `POST /api/customer/orders` (customer-only checkout)
- `GET /api/vendor/orders` (session required)
- `GET /api/courier/deliveries` (session required)
- `GET /api/courier/tasks` (session required)
- `PATCH /api/orders/:id/status` (session required)
- `PATCH /api/orders/:id/confirm` (milestone confirmation step)

## Customer order flow

- Customer opens `/customer/products`
- Selects food/home products and quantities
- Moves to `/customer/checkout`
- Selects shipping address
- Chooses mock payment result (`mock_paid` or `mock_failed`)
- On `mock_paid`: order is created, stock is reduced, and a courier is auto-assigned
- On `mock_failed`: order is rejected and not created
- Created order appears in `/customer/orders`

Courier flow:
- Courier opens `/courier/tasks`
- Manual accept is disabled (risk control for packed orders)
- Distances/ETA are computed from stored coordinates and cached routes
- Routing uses OSRM by default with Haversine fallback on failures
- Stage A (handover): `Vendor Handed Over` + `Courier Picked Up`
- Stage B (delivery): `Courier Delivered` + `Customer Received`
- Status moves to `out_for_delivery` after Stage A and `delivered` after Stage B

## Map config (optional)

- `MAP_PROVIDER=osrm`
- `MAP_TIMEOUT_MS=5000`
- `MAP_GEOCODE_COUNTRY=` (optional country hint for geocoding)

Note:
- In MVP, one order must contain products from a single vendor.
- Prices are displayed in Tajik Somoni (`TJS`).
