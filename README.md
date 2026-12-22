# KrishiHaat — Farm-to-Home Harvest Pre-Order Platform (Client)

KrishiHaat connects verified Bangladeshi farmer groups directly with city
buyers. An operator publishes an upcoming harvest batch (crop, district,
harvest date, kg, price/kg) **before it is picked**; buyers pre-order the
kilograms they want and pay online with SSLCommerz. Farmers get paid before
harvest and know real demand; buyers get fresh, traceable produce at a fair
price — no middlemen.

- **Live site (target production domain):** https://krishihaat.vercel.app
  (deploy this repo on Vercel; add the production domain to
  `BETTER_AUTH_TRUSTED_ORIGINS` and `NEXT_PUBLIC_APP_URL`)
- **Server repo:** Ph-Assignment-10-KrishiHaat-Server (Express API, runs on Render)

## Demo accounts (seeded)

| Role | Email | Password | Notes |
|---|---|---|---|
| Admin | `admin@demo-krishi.com` | `AdminKrishi` | crop CRUD, verify operators, all batches/transactions |
| Operator (verified) | `farmer@demo-krishi.com` | `FarmerKrishi` | Barind Mango Growers, Rajshahi — can create batches, has seeded batches/orders |
| Operator (pending) | `pending@demo-krishi.com` | `FarmerKrishi` | shows the verification banner; blocked from adding batches |
| User (buyer) | `customer@demo-krishi.com` | `CustomerKrishi` | has seeded paid orders + payment history |

To recreate on a fresh database: register each account on the site (admin first as a normal user, farmers as Operator), then in MongoDB set the admin user's `role` to `"admin"` and the farmer user's `isVerified` to `true`, then run the server seed (`npm run seed`).

Seed data (8 crops, 10 batches in open / sold-out / dispatched / delivered /
cancelled states, 14 paid orders) is created by the server seed script — see
the server README. Google login also works (Google users get the `user` role).

## Key features

- **Public:** editorial home with hero (Motion animations), trust strip,
  4-step "How KrishiHaat Works", **6 latest open batches** with equal-size
  cards, seasonal spread; `/batches` listing with **server-side search,
  category + district filters, sort and pagination (9 per page)**; batch
  details with progress and operator summary; `/about`; custom 404.
- **Auth:** BetterAuth (MongoDB adapter + JWT plugin), email/password +
  Google, role selection at register (user/operator only — admin cannot be
  self-selected), 64-district dropdowns, password rules with inline errors.
- **Buyer:** pre-order form with live price summary (kg × price + delivery),
  SSLCommerz sandbox payment, My Orders with status filter, Payment History.
- **Operator:** verification banner until admin verifies; add/edit/delete
  batches (with sold-kg and status guards), batch status flow
  open → dispatched → delivered / cancelled (orders cascade), per-batch
  buyer list.
- **Admin:** crop CRUD (delete blocked when used by a batch), operator
  verification, all batches, all-mode transactions, analytics overview with
  a Recharts revenue-by-category chart (MongoDB aggregation on the server).
- **AI Assistant:** `/dashboard/assistant` — buyer/operator/admin chat
  powered by Google Gemini **on the server only** (key never reaches the
  client). The server injects real DB context by intent (open batches,
  crops, your latest order/payment, your batch orders, latest payment) plus
  approved FAQ policy answers, and keeps multi-turn context with
  `previous_interaction_id`.
- **Challenge part:** server-side search/filter/sort + pagination on
  `/batches` (values stay in the URL), JWT + role middlewares on the server,
  and atomic no-overselling stock decrement after validated payment.

## Tech stack & packages

Next.js 16 (App Router, TypeScript), Tailwind CSS v4, shadcn/ui (Radix),
framer-motion, recharts, lucide-react, sonner (toasts), zod.
Auth: better-auth + @better-auth/mongo-adapter + mongodb driver.
Payments: SSLCommerz sandbox via the server API. AI: Google Gemini via the
server API (`@google/genai`, server-side only).

## Run locally

```bash
npm install
cp .env.example .env.local   # fill values (see below)
npm run dev                  # http://localhost:3000
```

Environment (`.env.local`): `NEXT_PUBLIC_APP_URL`, `NEXT_PUBLIC_SERVER_URL`,
`BETTER_AUTH_SECRET` (32+ chars), `BETTER_AUTH_URL`, `MONGODB_URI`,
`BETTER_AUTH_TRUSTED_ORIGINS`, optional `GOOGLE_CLIENT_ID/SECRET`,
`NEXT_PUBLIC_IMGBB_API_KEY`. All secrets stay in env files — never commit them.

The matching server must be running (`npm run dev` in the server repo,
https://krishihaat.onrender.com) with the **same** `MONGODB_URI` database.
JWTs are issued by BetterAuth's JWT plugin; the server verifies them via
this app's JWKS endpoint, so `BETTER_AUTH_URL` here must equal the server's
`CLIENT_URL`.

## Project structure

```
src/app/(public)/     home, batches, batch details, about, payment results
src/app/(auth)/       login, register
src/app/(dashboard)/  dashboard layout + role dashboards (user/operator/admin), profile, assistant
src/components/site/  navbar, footer, batch card, batch filters, pre-order form, motion reveal
src/components/dashboard/  role overviews + management tables/forms
src/components/ui/    shadcn primitives
src/lib/              auth, session, api client, districts, mongo-uri, validation
```
