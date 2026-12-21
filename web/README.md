# ArtVault web (Next.js)

The website for ArtVault: public gallery, commission form, tracking page, and the artist's admin studio.

**Stack:** Next.js (App Router) · React 19 · TypeScript · Tailwind CSS v4 · Playwright

## Run it

The backend must be running on http://localhost:8080 (see the main README).

```bash
cd web
npm install
cp .env.example .env.local   # optional: points the site at the API
npm run dev                  # http://localhost:3000
```

Artist login: http://localhost:3000/admin/login (dev: `admin@artvault.local` / `admin12345`).

## End-to-end tests

With both servers running:

```bash
npx playwright install chromium   # first time only
npm run test:e2e
npx playwright show-report        # open the HTML report
```

The tests create their own data (commissions, an uploaded sketch, which they delete again).

## Structure

```
src/app/                 Pages (one folder per URL)
  page.tsx               /            home + featured work
  gallery/               /gallery     masonry grid, tag filter, "show more"
  artworks/[id]/         /artworks/7  one sketch
  commission/            /commission  request form → tracking code
  track/                 /track       status lookup with code + email
  admin/login/           artist login
  admin/                 dashboard
  admin/artworks/        list, new, [id]/edit
  admin/commissions/     inbox + status updates
src/components/          Shared UI (header, cards, form fields, status timeline, admin shell)
src/lib/api.ts           Every backend call in one typed client
src/lib/auth.ts          JWT storage
src/lib/types.ts         TypeScript types matching the backend DTOs
e2e/                     Playwright end-to-end tests
```
