# KrishiHaat Client Progress

## Project
KrishiHaat is a farm-to-home harvest pre-order platform.
- Client: Next.js (App Router, TypeScript) in this repo.
- Server: Express + TypeScript + MongoDB in separate `server/` repo.
- Auth: BetterAuth (MongoDB adapter + JWT plugin) in client; server verifies JWT via JWKS.
- Payment: SSLCommerz sandbox via server APIs.
- AI: Gemini assistant UI added (`/dashboard/assistant`); calls server `/api/assistant` (server-side key only). Live replies blocked until Gemini billing/quota is fixed.

## Completed
- [x] Next.js app base + Tailwind/shadcn UI setup.
- [x] BetterAuth config (`src/lib/auth.ts`) with MongoDB adapter, JWT plugin, role fields.
- [x] Auth routes: `/login`, `/register`; Google sign-in; safe redirect handling; password visibility toggle.
- [x] Public pages: home, `/about`, custom not-found.
- [x] Public harvest browsing: `/batches` list (search/filter/sort/pagination) and `/batches/[id]` details.
- [x] Pre-order + payment init flow from batch details; payment result pages (`/payment/success|fail|cancel`).
- [x] Protected dashboard layout with role-based sidebar.
- [x] Admin pages: crops, users verification, all batches, transactions.
- [x] Operator pages: my batches, batch orders.
- [x] User page: my orders.
- [x] DNS fix for MongoDB Atlas SRV lookup in auth — first `dns.setServers`, replaced by explicit public-resolver SRV resolution in `src/lib/mongo-uri.ts` (commit `725376c`) because local resolver `ECONNREFUSED` kept occurring under Next/Turbopack.
- [x] Legacy dashboard routes redirect to canonical role routes (`/dashboard/admin|operator|user`, commit `1427723`); full folder/component cleanup is Phase 3 in server `docs/planning/TASK_BREAKDOWN.md`.
- [x] Assistant chat page (`/dashboard/assistant`) with suggestions, loading/error states, follow-up context via `previousInteractionId`.
- [x] Assistant link in dashboard sidebar for all roles.

## In Progress / Next
- [ ] Phase 3 client cleanup: move manager components from `app/dashboard/*` to `src/components/dashboard/`, delete legacy route folders (see server TASK_BREAKDOWN).
- [ ] Live-test assistant replies after Gemini billing/quota setup is fixed.
- [ ] Seed/demo-friendly UX polish where needed.
- [ ] End-to-end payment test when SSLCommerz sandbox/credentials available.
- [ ] Deployment (Vercel) + env verification.

## Blockers
- SSLCommerz sandbox credentials/reachability not confirmed end-to-end.
- Gemini billing/quota setup blocked (prepaid card issue reported earlier).

## Commit Discipline
- Small, meaningful topic-wise commits (`feat:`, `fix:`, `refactor:`, `docs:`, `chore:`).
- Verify build before commit.
- Do not batch unrelated changes into one commit.
