# CHARAN MOBILES

**SMART CHOICE. SMART LIFE.**

A real, functional Next.js + Supabase storefront and owner dashboard for
Charan Mobiles (Naravi, Karnataka). This is not a mockup — every button
here calls a real API route or a real Supabase table.

---

## ⚠️ About the logo

The brief said to use the uploaded Charan Mobiles logo, but no logo file
was actually attached to this project. `public/icons/logo.png`,
`icon-192.png`, `icon-512.png`, `icon-maskable-512.png`, and
`placeholder-phone.png` are **plain placeholder graphics** (a rounded blue
square) so the app builds and the PWA install prompt works. Replace all
five files with your real logo/artwork before launch — same filenames,
same folder.

---

## What's real vs. what needs your input

| Area | Status |
|---|---|
| Frontend (Next.js/TS/Tailwind) | ✅ Complete, no placeholders |
| Product catalogue, search, filters | ✅ Complete, backed by Postgres full-text search |
| Buy Now → WhatsApp with optional location | ✅ Complete (opens WhatsApp with the enquiry pre-filled — the customer still presses send, as WhatsApp doesn't allow silent sending from a website) |
| Owner login / dashboard / product CRUD / image upload | ✅ Complete, but **you must create the Supabase project and the owner auth account** (steps below) — there is nothing to click until that exists |
| Reviews, Offers, Events, Gifts | ✅ Public read + moderation wired; Gifts admin UI is intentionally minimal — extend `owner/dashboard` the same way `products/new` is built |
| Security logging / rate limiting | ✅ Complete (5 failed attempts / 15 min → temporary lock, logged to `security_logs`) |
| Automatic WhatsApp security alerts to the owner | ⚠️ Structure is in place (`WHATSAPP_API_TOKEN`, `WHATSAPP_PHONE_NUMBER_ID` in `.env.example`) but **requires your own WhatsApp Business Cloud API credentials** — without them, alerts are stored in `security_logs` and shown in the dashboard instead, exactly as the brief allows |
| Camera capture with live filters | ✅ Complete — real `getUserMedia` access, 8 live filters, used in "Add Product" to snap photos directly |
| PWA | ✅ Manifest + service worker included |
| SEO | ✅ Metadata, JSON-LD LocalBusiness, dynamic sitemap, robots.txt |

---

## 1. Create the Supabase project

1. Go to [supabase.com](https://supabase.com) → New Project.
2. Once it's ready, open **SQL Editor** and run, in order:
   - `supabase/schema.sql`
   - `supabase/rls_policies.sql`
   - `supabase/storage.sql`

## 2. Create the owner authentication account

Supabase Auth needs an email — the public-facing username
(`Charanmobiles`) is just a friendly alias mapped to it server-side, so
the password is never checked in this codebase's own logic.

1. In Supabase Dashboard → **Authentication → Users → Add User**, create
   a user with any email you control (e.g. `owner@charanmobiles.internal`)
   and the password `369555` (or a stronger one you choose — this was the
   requested password, but you're free to set your own).
2. In **Table Editor → profiles**, find the row that was auto-created for
   that user (via the `handle_new_user` trigger) and set:
   - `username` = `Charanmobiles`
   - `auth_email` = the email you used above
   - `role` = `OWNER`

From then on, logging in with username `Charanmobiles` + that password
works from `/owner/login` — the route resolves the username to the email
server-side with the service-role key and lets Supabase Auth verify the
password.

## 3. Add permitted (admin) users later

Same process: create their auth user, then set their `profiles.role` to
`ADMIN` and `permissions` to whatever subset you want to enforce in your
own UI checks (the RLS policies currently treat OWNER and ADMIN the same
for read/write, and reserve delete + settings for OWNER only — tighten
`rls_policies.sql` further if you want per-admin permission granularity).

## 4. Environment variables

Copy `.env.example` to `.env.local` and fill in:

```
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
```

Get these from Supabase Dashboard → **Project Settings → API**.
`SUPABASE_SERVICE_ROLE_KEY` is a secret — it's read only in server-only
files (`src/lib/supabase/admin.ts` and route handlers) and is never sent
to the browser.

## 5. Run locally

```bash
npm install
npm run dev
```

Visit `http://localhost:3000`.

## 6. Test the flows

- [ ] Owner login at `/owner/login` with `Charanmobiles` / your password
- [ ] Add a product with a camera-captured photo at
      `/owner/dashboard/products/new`, mark it Published
- [ ] Confirm it appears on `/products` and the homepage (if Featured)
- [ ] Open a product, click **Buy Now**, fill the form, confirm WhatsApp
      opens with the enquiry pre-filled
- [ ] Submit a review at `/reviews`, then approve it from the dashboard
- [ ] Deliberately fail login 5 times and confirm the 6th attempt is
      rate-limited, and the attempts show up under Security Alerts

## 7. Deploy to Vercel

```bash
vercel
```

Or connect the GitHub repo in the Vercel dashboard. Add the same
environment variables there (**Project Settings → Environment
Variables**). Then in **Project Settings → Domains**, add
`charanmobiles.com` and follow Vercel's DNS instructions (usually an A
record to Vercel's IP or a CNAME, depending on your registrar).

## 8. Optional: automatic WhatsApp security alerts

Without `WHATSAPP_API_TOKEN` / `WHATSAPP_PHONE_NUMBER_ID` set, failed
login attempts are stored in `security_logs` and visible in
`/owner/dashboard/security` only — nothing is sent externally. To enable
push alerts to WhatsApp, get credentials from Meta's WhatsApp Business
Cloud API and extend `src/app/api/owner/login/route.ts` to call the
Cloud API's `/messages` endpoint when logging a `LOGIN_FAILED` or
`LOGIN_LOCKED` event.

---

## Project structure

```
src/
  app/                    Routes (App Router)
    api/                  Server-only route handlers
    owner/                Login + dashboard (auth-gated)
    products/              Catalogue + product detail
  components/             Reusable UI (Header, ProductCard, CameraCapture, ...)
  lib/
    supabase/             client.ts (browser), server.ts (RSC/routes), admin.ts (service-role, server-only)
    types.ts, whatsapp.ts
supabase/
  schema.sql              Tables, indexes, triggers
  rls_policies.sql         Row Level Security — the real access control
  storage.sql              Storage buckets + upload policies
public/
  manifest.json, sw.js     PWA
  icons/                   Replace placeholders with real logo
```

## Security notes

- The owner password is **never** compared in this app's own code — it's
  verified by `supabase.auth.signInWithPassword`, which stores only a
  salted hash. The username→email mapping only ever happens server-side
  with the service-role key.
- `SUPABASE_SERVICE_ROLE_KEY` is imported via `src/lib/supabase/admin.ts`,
  which starts with `import "server-only"` — Next.js will fail the build
  if any client component ever imports it.
- All meaningful permission checks are enforced by **Row Level Security**
  in Postgres, not just in the Next.js API routes — so even a bug in a
  route handler can't let an anonymous user write to `products`, `offers`,
  etc.
- Product image "protection" (no right-click/drag) is explicitly a casual
  deterrent, not real DRM — this is stated in the UI code and here:
  screenshots and browser dev tools can always capture pixels.
