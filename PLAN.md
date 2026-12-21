# ArtVault — Implementation Plan

Phase-by-phase plan for building ArtVault. Each phase ends with something that runs and can be tested.
See [PROJECT.md](PROJECT.md) for what we're building and [LEARNING.md](LEARNING.md) for what each phase teaches.

**Timeline:** Dec 9 – Dec 16, 2026 (work 6 days a week: ~2 h on weekday evenings, a full day on Sunday)
**Approach:** backend first (test every endpoint in Swagger), then frontend, then tests/DevOps, then deploy.

Legend: ✅ done · 🔨 in progress · ⬜ not started

---

## Phase 0 — Project setup ✅
**Goal:** an empty Spring Boot app that connects to PostgreSQL.

- ✅ Generate project on start.spring.io (Spring Boot 4.2, Java 25, Maven)
- ✅ Dependencies: Web MVC, Data JPA, PostgreSQL, Flyway, Security, Validation
- ✅ `docker-compose.yml` running PostgreSQL 16 on port **5433** (5432 is used by the Mac's own Postgres)
- ✅ `application.yml` with datasource, JPA `validate`, Flyway
- ✅ Swagger UI (springdoc-openapi 3.x)
- ⬜ `git init` and first push to GitHub *(you)*

**Done when:** `./mvnw spring-boot:run` starts and Flyway logs "Successfully applied" migrations.

---

## Phase 1 — Public gallery API ✅
**Goal:** read-only artworks and tags.

- ✅ Migration V1: `artworks`, `tags`, `artwork_tags`
- ✅ Migration V2: sample artworks and tags
- ✅ Entities `Artwork`, `Tag` with a many-to-many relationship
- ✅ `GET /api/artworks` with tag filter, featured filter, pagination, sorting
- ✅ `GET /api/artworks/{id}` with a JSON 404
- ✅ `GET /api/tags`
- ✅ DTOs (`ArtworkResponse`, `PageResponse`) and global error handler

**Done when:** `http://localhost:8080/api/artworks?tag=pencil` returns JSON.

---

## Phase 2 — Admin security and artwork management ✅ (code written, needs your test run)
**Goal:** only the artist can upload, edit and delete.

- ✅ Migration V3: `users` table, `image_public_id` column on artworks
- ✅ Admin account created at startup from `ADMIN_EMAIL` / `ADMIN_PASSWORD` (BCrypt hash)
- ✅ `POST /api/auth/login` → signed JWT (HS256, 8 h)
- ✅ Security rules: public GETs open, `/api/admin/**` needs the `ADMIN` scope, stateless, CORS for the frontend
- ✅ Storage abstraction `ImageStorage` with two implementations:
  - `LocalImageStorage` (default in dev, saves to `./uploads`)
  - `CloudinaryImageStorage` (production; signed upload over REST)
- ✅ `POST /api/admin/artworks` (multipart: image + fields), `PUT`, `POST /{id}/image`, `DELETE`
- ✅ Swagger "Authorize" button for the Bearer token

**Done when:** in Swagger, admin endpoints return 401 without a token and work after login.

---

## Phase 3 — Commissions ✅ (code written, needs your test run)
**Goal:** clients request and track; the artist manages the workflow.

- ✅ Migration V4: `commissions` table
- ✅ `CommissionStatus` enum with allowed transitions
- ✅ Tracking code generator (`AV-` + 6 characters, no look-alike characters)
- ✅ `POST /api/commissions` (validated) → tracking code
- ✅ `GET /api/commissions/track?code=&email=`
- ✅ Admin: list/filter, view one, `PATCH /{id}/status` with price and note (invalid moves → 409)
- ✅ `GET /api/admin/stats` for the dashboard

**Done when:** a request can go REQUESTED → … → DELIVERED in Swagger and the track endpoint shows each change.

---

## Phase 4 — Frontend (Next.js) ✅ (code written, live E2E pending)
**Goal:** the website visitors and the artist actually use.

- ✅ Next.js App Router + TypeScript + Tailwind v4 project in `web/` (written by hand; you run `npm install`)
- ✅ Typed API client (`src/lib/api.ts`) + types matching the backend DTOs
- ✅ Design: sketchbook palette, Bricolage Grotesque + Newsreader, "non-photo blue" construction lines
- ✅ Home: intro + featured works
- ✅ Gallery: masonry grid, tag filter (in the URL), "show more" pagination
- ✅ Artwork detail page with "Request a commission like this"
- ✅ Commission form with server-side validation errors per field → tracking code screen
- ✅ Track page with numbered workflow, price and artist note
- ✅ Admin: login, route guard, dashboard, upload/edit/replace image/delete, commission inbox with valid-next-status updates
- ✅ Loading, empty and error states; keyboard focus; skip link; alt text
- ✅ Playwright E2E suite (`web/e2e`): browsing, validation, request + track, auth guard, wrong password, upload/edit/delete, workflow, logout
- ⬜ Run the E2E suite and a live browser pass, fix what breaks

**Done when:** every flow in PROJECT.md §6 works in the browser against the local API.

---

## Phase 5 — Testing and DevOps 🔨
**Goal:** confidence and automation.

- ✅ Unit tests (JUnit 5 + Mockito): commission status rules, commission service, tracking codes, tag normalisation
- ✅ `Dockerfile` (multi-stage: JDK build → small JRE image)
- ✅ GitHub Actions: build + all tests on every push (with a PostgreSQL service)
- ⬜ Integration tests with Testcontainers (real Postgres in Docker)
- ⬜ Frontend build + Playwright in CI (after `package-lock.json` is committed)

**Done when:** a green tick appears on GitHub for every push.

---

## Phase 6 — Deploy and polish ⬜
**Goal:** a live link for your resume.

- ⬜ Cloudinary free account → set `STORAGE_PROVIDER=cloudinary` and keys
- ⬜ Neon free PostgreSQL → `DATABASE_URL`
- ⬜ Render: deploy the backend from the Dockerfile with env vars (`JWT_SECRET`, `ADMIN_*`, `CORS_ALLOWED_ORIGINS`…)
- ⬜ Vercel: deploy the frontend with `NEXT_PUBLIC_API_URL`
- ✅ Seed migration uses the real sketches (images in `web/public/sketches/`)
- ⬜ README: screenshots/GIF, architecture diagram, live links, tech stack
- ⬜ LinkedIn + Instagram post about the build

**Done when:** the live site works end to end from your phone.

---

## Schedule

| Date | Work |
|---|---|
| Wed Dec 9 | Phases 0–3 backend written · you: run it, test in Swagger, push to GitHub |
| Thu Dec 10 | Phase 4: scaffold Next.js, layout, home, gallery |
| Fri Dec 11 | Phase 4: artwork detail, commission form, track page |
| Sat Dec 12 | Phase 4: admin login, dashboard |
| **Sun Dec 13** | Phase 4: admin upload/edit + commission inbox · Phase 5: Testcontainers |
| Mon Dec 14 | Phase 6: Cloudinary, Neon, Render, Vercel |
| Tue Dec 15 | Fix bugs from the live site, real artwork |
| Wed Dec 16 | README, screenshots, post · **ArtVault done** → SketchSense starts Dec 17 |

**If behind, cut in this order:** Testcontainers → pagination UI → artwork edit (delete + re-upload instead).
**Never cut:** JWT security, uploads, commissions, deployment, README.
