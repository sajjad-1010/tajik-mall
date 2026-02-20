# Kala Tech MVP Base

Full-stack starter for an ecommerce MVP using Next.js (App Router) with three role flows:

- `customer`
- `vendor`
- `courier`

Both frontend pages and backend APIs are in one project.

## Stack

- Next.js 16 + TypeScript
- React 19
- Tailwind CSS 4

## Run

```bash
npm install
npm run dev
```

Dev server is fixed to:

- `http://localhost:4000`

Production server is also configured on port `4000`:

```bash
npm run build
npm run start
```

## Frontend routes

- `/` role switcher
- `/customer`
- `/vendor`
- `/courier`

## API routes

- `GET /api/health`
- `GET /api/customer/orders` (requires header `x-role: customer`)
- `GET /api/vendor/orders` (requires header `x-role: vendor`)
- `GET /api/courier/deliveries` (requires header `x-role: courier`)
- `PATCH /api/orders/:id/status` (requires header `x-role: customer|vendor|courier`)

Optional header:

- `x-user-id` to simulate a specific user id for each role.

## Quick API test

```bash
curl -H "x-role: customer" http://localhost:4000/api/customer/orders
```

