# CNC Portal

Instant CNC machining quotes (3-axis milling, 5-axis milling, turning) and a
customer portal to track orders through CAM programming, machining, QC and
shipping. Forked from the Injection Mold Portal (`../Injection Mold Portal`):
same app shell, auth, portal, admin console and Stripe checkout — with the
injection-molding domain replaced by a CNC one.

## Structure

- `backend/` — Express + TypeScript API: CNC cost engine, STL geometry parsing,
  auth (customer/admin roles), orders, Stripe payments — SQLite via Prisma
- `frontend/` — React + Vite + TypeScript + Tailwind app: marketing site, quote
  tool (with STL upload + 3D viewer), feeds & speeds calculator, design guide,
  customer portal, admin console (English / Thai)
- `docs/` — architecture notes (inherited; see the cost model below for what changed)

## Getting started

```bash
cd backend
npm install           # needs a C++ toolchain for better-sqlite3 — or copy node_modules from the injection portal
npx prisma db push    # create the SQLite schema
npm run db:seed       # demo customer + admin + sample orders
npm run dev           # http://localhost:4000
```

```bash
cd frontend
npm install
npm run dev           # http://localhost:5173, proxies /api to :4000
```

Demo logins:

```
customer: demo@cncportal.com / demo1234
admin:    admin@cncportal.com / admin1234
```

Payments: set `STRIPE_SECRET_KEY` / `STRIPE_WEBHOOK_SECRET` in `backend/.env`
(left empty — Pay now returns 501 until set). See `docs/architecture.md` for the
Stripe CLI webhook setup.

## Parts library (internal)

Admin console → **Parts library** (`/admin/parts`). One record per part the shop
has made: part no. + revision, project, spec, CAM program and fixture, files
(STEP/STL/PDF, stored under `backend/uploads/parts/<partId>/`), revision log,
every job (dates, qty, scrap, machine, operator, setup hours, cycle time, setup
cost, cost per part) and quality notes.

The part page's **Remake this part** card estimates a new batch from the last
finished job: that job's setup cost spread over the new quantity plus its cost
per part; setup ×1.6 if the drawing revision changed since. Lead time = 2 days
queue + machine hours at 14 h/day + outside-finish days + 1 day QC (constants
in `frontend/src/lib/parts.ts`).

API: `backend/src/routes/parts.ts` (admin only, `/api/admin/parts`). Tables:
`Part`, `PartFile`, `PartRevision`, `Job`, `QualityNote` in `schema.prisma`.
`npm run db:seed` adds 6 example parts when the table is empty — delete them
from each part page once real parts are in.

## Cost model (`backend/src/lib/pricing.ts`)

Inputs: material, process, finished-part bounding box, part volume and surface
area (from the STL, or estimated from the box), complexity, tolerance, finish,
threaded holes, quantity.

| Line | How it's computed |
|---|---|
| Stock | Block (milling) or round bar (turning) = bbox + 3 mm/side, × density × ฿/kg, +10% waste |
| Machining time | Removed volume ÷ material roughing MRR + surface area ÷ finishing rate (× tolerance factor), × complexity × process factor, + threads + load/unload; machine ฿/hr by process; mild learning curve with quantity |
| Surface finish | Per-part base + ฿/cm² of area; only finishes valid for the material group (anodize → aluminum, black oxide → carbon steel…) |
| Inspection | Per part by tolerance class (CMM for high-precision) |
| Setup & CAM (one-time) | Programming (by complexity × process) + setups × 40 min + finish lot charge + first-article inspection — spread over the batch |
| Margin | 25% |

Each quote also returns a price-break table (1 → 500 pcs) and a lead time
(process base + finish days + machine hours at two shifts/day). All shop rates
are constants at the top of `pricing.ts` — tune them to the real shop.

## Status

Backend: typecheck clean, 24 tests passing (pricing + STL parser). Frontend:
typecheck + production build pass. Checked in the browser: quote page with STL
upload and 3D view, live pricing, feeds & speeds, login, order detail.

Not done: STEP/IGES parsing (STL only, as in the injection portal); turned parts
assume the STL's Z axis is the spindle axis (dimensions stay editable to fix
orientation); not deployed anywhere.
