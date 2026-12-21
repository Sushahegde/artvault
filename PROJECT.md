# ArtVault — Project Document

> A portfolio and commissions platform for independent artists.
> Status: in development (December 2026) · Owner: Susha Hegde

---

## 1. Summary

ArtVault is a web application where an artist showcases their work in a clean, searchable gallery and accepts **commission requests** (paid custom artwork) from clients. Visitors browse sketches by tag, open a piece to see details, and submit a commission request. They get a **tracking code** they can use to check progress. The artist manages artworks and commissions from a private, password-protected **admin panel**.

It is built as a portfolio project to demonstrate industry-standard full-stack engineering: a Java/Spring Boot REST API, PostgreSQL, JWT security, cloud image storage, a React/Next.js frontend, automated tests, Docker and CI/CD.

---

## 2. The problem

Independent artists who post on Instagram face three problems:

1. **Instagram is a feed, not a portfolio.** Older work gets buried. There is no way to filter "show me only your ink portraits," and a potential client has to scroll endlessly.
2. **Commissions happen in DMs.** Requests arrive as scattered messages with missing details (size? deadline? budget?). Things get lost, and the artist has to ask the same questions every time.
3. **Clients have no visibility.** After paying or agreeing to a commission, clients keep messaging "any update?" because they cannot see progress.

## 3. The solution

| Problem | How ArtVault solves it |
|---|---|
| Work gets buried in a feed | A permanent gallery with **tags, filters and featured pieces**, one link to share in the Instagram bio |
| Unstructured DM requests | A **commission form** that collects everything up front: type, description, budget, deadline, reference link |
| "Any update?" messages | A **tracking code** and a public status page: Requested → Accepted → In progress → Completed → Delivered |
| Managing it all | A private **admin panel** to upload art, edit details and move commissions through a clear workflow |

---

## 4. Users

### 4.1 Visitor / potential client (public, no account)
- Found the artist on Instagram or LinkedIn.
- Wants to quickly judge the artist's style and quality.
- May want to request a custom piece and know what is happening with it.

### 4.2 Artist (the single admin)
- Owns the site. One admin account (multi-artist is a future upgrade).
- Wants uploading to be quick and requests to be organized in one place.

---

## 5. Features

### 5.1 MVP (this build)

**Public**
- Home page: artist intro, featured works, call-to-action buttons.
- Gallery: grid of artworks, filter by tag, filter featured, newest first, pagination.
- Artwork detail: full image, title, medium, description, tags, date, "Request something like this" button.
- Commission request form with validation.
- Commission tracking page: enter tracking code + email to see status, quoted price and artist note.

**Admin (artist only)**
- Secure login (email + password → JWT).
- Dashboard with counts (artworks, commissions by status).
- Upload an artwork (image + title, medium, description, tags, featured).
- Edit artwork details, replace image, delete artwork.
- Commission inbox: list and filter by status, view details.
- Update commission status with optional quoted price and note to the client.

### 5.2 Future (after MVP)
- AI auto-tagging and captions by connecting to **SketchSense** (the companion AI project).
- Email notifications to clients when status changes.
- Reference image uploads on the commission form.
- Payments in test mode (Razorpay / Stripe).
- Multi-artist marketplace with public artist profiles and role-based access.
- Instagram embed and share buttons, dark mode.

### 5.3 Out of scope
- Real payments, a shopping cart, selling prints.
- Client accounts (clients identify with tracking code + email instead).
- Chat or messaging between client and artist.

---

## 6. User flows

### 6.1 Visitor browses and requests a commission
```
Instagram bio link → Home → Gallery → filter "portrait" → open "Morning Portrait"
→ "Request something like this" → fill commission form → submit
→ confirmation screen shows tracking code AV-7K2Q9X
```

### 6.2 Client tracks a commission
```
Track page → enter AV-7K2Q9X + email → sees "In progress", quoted price ₹2,500,
note: "Sketch done, starting inks this week"
```

### 6.3 Artist uploads and manages
```
/admin → login → dashboard → "Upload artwork" → choose image, title, tags → publish
→ appears instantly in the public gallery

Dashboard → Commissions → open new request → Accept (price + note)
→ later: In progress → Completed → Delivered
```

### 6.4 Commission status workflow
```
REQUESTED ──► ACCEPTED ──► IN_PROGRESS ──► COMPLETED ──► DELIVERED
    │             │
    └──► DECLINED ◄┘
```
- DECLINED and DELIVERED are final; nothing can move out of them.
- Skipping steps (e.g. REQUESTED → DELIVERED) is rejected by the API.

---

## 7. Architecture

```
┌────────────────────────┐        ┌───────────────────────────────┐
│  Browser               │        │  Backend: Spring Boot (Java)  │
│  Next.js + React + TS  │ HTTPS  │  REST API /api/**             │
│  Tailwind CSS          │──JSON─►│  Spring Security + JWT        │
│  (hosted on Vercel)    │        │  JPA / Hibernate · Flyway     │
└────────────────────────┘        │  (hosted on Render, Docker)   │
                                  └──────┬──────────────┬─────────┘
                                         │              │
                                ┌────────▼─────┐  ┌─────▼─────────────┐
                                │ PostgreSQL   │  │ Image storage     │
                                │ (Neon)       │  │ Cloudinary (prod) │
                                │ data + URLs  │  │ local disk (dev)  │
                                └──────────────┘  └───────────────────┘
```

**Backend layers** (each layer only talks to the one below it):

| Layer | Responsibility | Examples |
|---|---|---|
| Controller | HTTP: URLs, request parsing, status codes | `ArtworkController`, `AdminCommissionController` |
| Service | Business rules, transactions | `CommissionService` (status rules, tracking codes) |
| Repository | Database access | `ArtworkRepository` (Spring Data JPA) |
| Model | Database tables as Java classes | `Artwork`, `Commission`, `User` |
| DTO | The public JSON shape of the API | `ArtworkResponse`, `CommissionTrackingResponse` |

---

## 8. Data model

```
users                     artworks                       tags
─────                     ────────                       ────
id (PK)                   id (PK)                        id (PK)
email (unique)            title                          name (unique)
password_hash (BCrypt)    description                         ▲
role                      medium                              │
created_at                image_url                    artwork_tags
                          image_public_id              ────────────
                          featured                     artwork_id (FK) ─► artworks
                          created_at                   tag_id (FK) ─────► tags

commissions
───────────
id (PK) · tracking_code (unique) · client_name · client_email · commission_type
description · budget · deadline · reference_url · status · quoted_price
artist_note · created_at · updated_at
```

- **artworks ↔ tags** is many-to-many through `artwork_tags`.
- Images are stored in Cloudinary; the database keeps only the URL and the storage id.
- Passwords are never stored in plain text: only a BCrypt hash.
- The schema is created and changed only through versioned **Flyway** migrations.

---

## 9. API

Base URL: `/api`. All responses are JSON. Errors use the standard `ProblemDetail` format.

### Public
| Method | Path | Purpose |
|---|---|---|
| GET | `/artworks?tag=&featured=&page=&size=&sort=` | Gallery list (paginated) |
| GET | `/artworks/{id}` | One artwork |
| GET | `/tags` | All tag names |
| POST | `/commissions` | Submit a commission request → returns tracking code |
| GET | `/commissions/track?code=&email=` | Check commission status |
| POST | `/auth/login` | Admin login → JWT |

### Admin (requires `Authorization: Bearer <token>`)
| Method | Path | Purpose |
|---|---|---|
| GET | `/admin/stats` | Dashboard counts |
| POST | `/admin/artworks` (multipart) | Upload artwork + image |
| PUT | `/admin/artworks/{id}` | Edit details |
| POST | `/admin/artworks/{id}/image` (multipart) | Replace image |
| DELETE | `/admin/artworks/{id}` | Delete artwork and its image |
| GET | `/admin/commissions?status=&page=` | Commission inbox |
| GET | `/admin/commissions/{id}` | One commission (full details) |
| PATCH | `/admin/commissions/{id}/status` | Move to next status, add price/note |

Interactive docs: `/swagger-ui.html`.

---

## 10. Security

- **Authentication:** email + password login returns a signed **JWT** (HMAC-SHA256, 8-hour expiry). The frontend sends it as a Bearer token.
- **Authorization:** every `/api/admin/**` route requires the `ADMIN` scope. Everything else is public and read-only, except creating a commission.
- **Passwords:** hashed with BCrypt. The admin account is created at startup from environment variables. No password is ever committed to Git.
- **Secrets:** JWT secret, database password and Cloudinary keys come from environment variables in production.
- **Uploads:** only images (JPEG, PNG, WEBP, GIF), max 10 MB, admin only.
- **Privacy:** tracking requires both the code and the email; a wrong pair returns "not found" and does not reveal whether the code exists.
- **CORS:** only the frontend's origin may call the API from a browser.
- **Stateless:** no server sessions, so CSRF protection is not needed for the API.

---

## 11. Non-functional goals

| Goal | Target |
|---|---|
| Cost | ₹0 per month (free tiers: Render, Vercel, Neon, Cloudinary) |
| Performance | Gallery API under 300 ms (server warm); thumbnails via Cloudinary resizing |
| Reliability | DB schema versioned with Flyway; CI runs tests on every push |
| Maintainability | Layered architecture, DTOs, global error handling, README and docs |
| Accessibility | Alt text on images, keyboard-navigable UI, good colour contrast |

Free-tier note: the Render backend sleeps when idle, so the first request after a while can take 30–60 seconds.

---

## 12. Tech stack and why

| Area | Choice | Why |
|---|---|---|
| Backend language | Java 25 | The most-hired backend language in Indian IT and product companies; latest LTS |
| Framework | Spring Boot 4.2 | Industry standard for Java APIs; huge ecosystem |
| Security | Spring Security + OAuth2 JOSE (JWT) | Standard, battle-tested token auth |
| Database | PostgreSQL 16 | The most popular open-source relational DB |
| ORM | Spring Data JPA / Hibernate | Maps Java classes to tables; less boilerplate SQL |
| Migrations | Flyway | Versioned, repeatable schema changes |
| API docs | springdoc-openapi (Swagger UI) | Self-documenting, testable API |
| Images | Cloudinary (local disk in dev) | Free CDN, automatic resizing |
| Frontend | Next.js + React + TypeScript + Tailwind | The most in-demand frontend stack |
| Testing | JUnit 5, Mockito | Standard Java testing tools |
| DevOps | Docker, Docker Compose, GitHub Actions | Reproducible builds and automatic tests |
| Hosting | Render (API), Vercel (web), Neon (DB) | Free tiers |

---

## 13. Success criteria

- [ ] Live public URL for the frontend and the API.
- [ ] A visitor can browse, filter, open an artwork and submit a commission request.
- [ ] A client can track a commission with code + email.
- [ ] The artist can log in, upload, edit and delete art, and manage commissions end to end.
- [ ] Admin routes reject requests without a valid token.
- [ ] Tests pass in GitHub Actions on every push.
- [ ] README with screenshots, architecture diagram and setup instructions.

---

## 14. Glossary

| Term | Meaning |
|---|---|
| Commission | A paid, custom artwork requested by a client |
| Tracking code | A short public id like `AV-7K2Q9X` a client uses to check status |
| JWT | JSON Web Token: a signed token proving the admin is logged in |
| DTO | Data Transfer Object: the shape of JSON the API sends or receives |
| Migration | A versioned SQL script that creates or changes database tables |
| Featured | An artwork pinned to the home page |
