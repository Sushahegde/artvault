# ArtVault 🎨

A portfolio and commissions platform for artists. Visitors browse a tagged gallery and request custom artwork, then track progress with a code. The artist manages artwork and commissions from a secure admin panel.

**Stack:** Java 25 · Spring Boot 4.2 · Spring Security (JWT) · Spring Data JPA / Hibernate · PostgreSQL 16 · Flyway · springdoc OpenAPI · Cloudinary · Docker · GitHub Actions · Next.js + TypeScript + Tailwind · Playwright

📄 [PROJECT.md](PROJECT.md): what it is and why · 🗺️ [PLAN.md](PLAN.md): phase-wise plan · 📚 [LEARNING.md](LEARNING.md): concepts learned

---

## Run it locally

**Needs:** Java 25, Docker Desktop (running).

```bash
docker compose up -d          # PostgreSQL on localhost:5433
./mvnw spring-boot:run        # API on http://localhost:8080
```

On startup, Flyway creates the tables and seeds the gallery with 30 sketches (images in `web/public/sketches/`), and an admin account is created:
- email `admin@artvault.local`, password `admin12345` (dev defaults; override with `ADMIN_EMAIL` / `ADMIN_PASSWORD`)

Open **http://localhost:8080/swagger-ui.html**.

### Try the whole flow in Swagger
1. `GET /api/artworks?tag=pencil`: public gallery.
2. `POST /api/commissions` with:
   ```json
   {"clientName":"Asha","clientEmail":"asha@example.com","commissionType":"portrait",
    "description":"A pencil portrait of my grandmother from an old photo","budget":2500}
   ```
   Copy the `trackingCode` from the response.
3. `GET /api/commissions/track?code=<code>&email=asha@example.com`: status `REQUESTED`.
4. `POST /api/auth/login` with `{"email":"admin@artvault.local","password":"admin12345"}` and copy `accessToken`.
5. Click **Authorize** (top right), paste the token, click Authorize.
6. `GET /api/admin/commissions`: find the id, then `PATCH /api/admin/commissions/{id}/status` with
   `{"status":"ACCEPTED","quotedPrice":3000,"artistNote":"Happy to do this!"}`.
7. Track again: now `ACCEPTED` with the price and note.
8. `POST /api/admin/artworks`: choose an image file, fill in title and tags, then check it in `GET /api/artworks`.

### Frontend
```bash
cd web && npm install && npm run dev   # http://localhost:3000
```
See [web/README.md](web/README.md) for details and the Playwright E2E tests.

### Tests
```bash
docker compose up -d   # the context test needs the database
./mvnw test
```

---

## API overview

| Public | |
|---|---|
| `GET /api/artworks?tag=&featured=&page=&size=&sort=` | Gallery |
| `GET /api/artworks/{id}` | One artwork |
| `GET /api/tags` | Tag list |
| `POST /api/commissions` | Request a commission |
| `GET /api/commissions/track?code=&email=` | Track a commission |
| `POST /api/auth/login` | Admin login → JWT |

| Admin (Bearer token) | |
|---|---|
| `GET /api/admin/stats` | Dashboard counts |
| `POST /api/admin/artworks` | Upload (multipart) |
| `PUT /api/admin/artworks/{id}` | Edit details |
| `POST /api/admin/artworks/{id}/image` | Replace image |
| `DELETE /api/admin/artworks/{id}` | Delete |
| `GET /api/admin/commissions?status=` | Inbox |
| `GET /api/admin/commissions/{id}` | Details |
| `PATCH /api/admin/commissions/{id}/status` | Update status / price / note |

## Configuration

All settings can be overridden with environment variables; see [.env.example](.env.example).

| Variable | Default (dev) | Purpose |
|---|---|---|
| `DATABASE_URL` | `jdbc:postgresql://localhost:5433/artvault` | Database |
| `JWT_SECRET` | dev-only value | Token signing secret, 32+ chars in production |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD` | `admin@artvault.local` / `admin12345` | Admin account created on first start |
| `CORS_ALLOWED_ORIGINS` | `http://localhost:3000` | Frontend URL(s) |
| `STORAGE_PROVIDER` | `local` | `local` (./uploads) or `cloudinary` |
| `CLOUDINARY_*` | — | Cloudinary credentials when provider is `cloudinary` |

## Project structure

```
src/main/java/com/artvault
├── config/        Security, CORS, Swagger, typed settings, admin account setup
├── controller/    REST endpoints (public + /api/admin)
├── service/       Business logic: artworks, commissions, tracking codes
├── security/      JWT creation and login
├── storage/       Image storage: local disk or Cloudinary
├── repository/    Spring Data JPA
├── model/         Entities + CommissionStatus workflow
├── dto/           Request/response shapes
└── exception/     Errors → JSON (ProblemDetail)
src/main/resources/db/migration   Flyway V1–V4
```
