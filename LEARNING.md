# ArtVault — Learning Log

Everything this project teaches, phase by phase. For each topic you'll find **what it is**, **how ArtVault uses it** (with the file to open), and **interview questions** to practise.

Tip: don't just read this. Open each file mentioned, change something small, run it, and see what breaks. That's how it sticks.

---

## Phase 0 — Project setup

### Spring Boot
**What:** a framework that sets up a Java web app with sensible defaults ("auto-configuration"). You add a *starter* (e.g. `spring-boot-starter-webmvc`) and Boot configures a web server, JSON conversion and so on for you.
**In ArtVault:** `pom.xml` lists the starters; `ArtvaultApplication.java` is the entry point. `@SpringBootApplication` turns on auto-configuration and component scanning (it finds every `@RestController`, `@Service` etc. under `com.artvault`).

### Maven and the wrapper
**What:** Maven downloads libraries (dependencies) and builds your project. `./mvnw` is the *Maven wrapper*: it downloads the right Maven version automatically, so everyone builds the same way.
**In ArtVault:** `pom.xml`. The `spring-boot-starter-parent` manages versions, which is why most dependencies have no `<version>`. Only springdoc needs one because it isn't part of Spring.

### Docker and Docker Compose
**What:** Docker runs software in isolated *containers*. Compose starts several containers from one YAML file.
**In ArtVault:** `docker-compose.yml` runs PostgreSQL 16 without installing it. Port mapping `"5433:5432"` means *port 5433 on your Mac → port 5432 inside the container*. We used 5433 because your Mac's own PostgreSQL already uses 5432. The `pgdata` *volume* keeps data when the container restarts.

### Configuration: `application.yml` and environment variables
**What:** settings live outside the code so the same jar can run locally and in production.
**In ArtVault:** `${DATABASE_URL:jdbc:postgresql://localhost:5433/artvault}` means "use the DATABASE_URL environment variable if set, otherwise this default". Our own settings live under `artvault:` and are read through `config/AppProperties.java`, a type-safe `@ConfigurationProperties` record.

**Interview questions**
- What does `@SpringBootApplication` do?
- How would you run the same app with different settings in dev and production?
- What's the difference between a Docker image and a container?

---

## Phase 1 — Public gallery API

### Layered architecture
**What:** each layer has one job and only calls the layer below:
`Controller` (HTTP) → `Service` (business rules) → `Repository` (database) → `Model` (tables).
**Why:** you can change the database without touching controllers, test business rules without HTTP, and find code quickly.
**In ArtVault:** `controller/`, `service/`, `repository/`, `model/`.

### JPA, Hibernate and entities
**What:** JPA is the standard Java API for mapping classes to tables (ORM). Hibernate is the implementation.
**In ArtVault:** `model/Artwork.java` ↔ table `artworks`. `@Entity`, `@Table`, `@Id`, `@GeneratedValue(IDENTITY)` (the database generates ids via `BIGSERIAL`), `@Column`.
**Exercise:** open `Artwork.java` and `V1__create_artworks_and_tags.sql` side by side and match every field to a column.

### Many-to-many relationships
**What:** an artwork has many tags; a tag belongs to many artworks. Relational databases model this with a **join table**.
**In ArtVault:** `artwork_tags(artwork_id, tag_id)` and `@ManyToMany @JoinTable` in `Artwork.java`.

### Lazy loading and `@Transactional(readOnly = true)`
**What:** Hibernate loads `tags` *lazily*: only when you first touch them. That only works while the database session is open. Touching them later gives `LazyInitializationException`, a classic bug.
**In ArtVault:** `ArtworkService` methods are `@Transactional`, so the session stays open while we convert entities to DTOs. We also set `open-in-view: false` (the safe, recommended setting) and `default_batch_fetch_size: 20`, which loads tags for 20 artworks in one query instead of 20 queries (avoiding the **N+1 query problem**).

### Spring Data repositories
**What:** you write an interface; Spring writes the SQL from the method name.
**In ArtVault:** `findByTags_NameIgnoreCaseAndFeaturedTrue(String tag, Pageable p)` → "artworks joined to tags where tag name matches (ignoring case) and featured = true". `_` walks into the relationship.

### Pagination and sorting
**What:** never return "all rows". Return a page plus totals.
**In ArtVault:** `Pageable` + `@PageableDefault(size = 12, sort = "createdAt", direction = DESC)` in `ArtworkController`. Try `?page=1&size=2&sort=title,asc`. `dto/PageResponse.java` gives the frontend a stable JSON shape.

### DTOs (Data Transfer Objects)
**What:** separate classes for what the API sends/receives, instead of exposing entities.
**Why:** you control exactly which fields are public (never leak `password_hash`!), avoid lazy-loading errors during JSON conversion, and can change the database without breaking the frontend.
**In ArtVault:** `dto/` uses Java **records**, which are short immutable data classes.

### Flyway migrations
**What:** versioned SQL files (`V1__...`, `V2__...`) applied in order, exactly once, and recorded in a `flyway_schema_history` table.
**Rule:** never edit a migration that has already run. Add a new one (that's why `image_public_id` is added in `V3`, not by changing `V1`).
**In ArtVault:** `src/main/resources/db/migration/`. With `ddl-auto: validate`, Hibernate only *checks* the tables match the entities; Flyway owns the schema.

### Global error handling and ProblemDetail
**What:** one place converts exceptions into consistent JSON errors.
**In ArtVault:** `exception/GlobalExceptionHandler.java` (`@RestControllerAdvice`). `NotFoundException` → 404, validation → 400 with a per-field `errors` map, invalid status change → 409. `ProblemDetail` is the standard error format (RFC 9457).

**Interview questions**
- Why use DTOs instead of returning entities?
- What is the N+1 problem and how do you fix it?
- What's `LazyInitializationException` and why does it happen?
- Why use Flyway instead of `ddl-auto: update`?
- Explain the difference between 400, 401, 403, 404 and 409.

---

## Phase 2 — Security, login and uploads

### Authentication vs authorization
- **Authentication:** *who are you?* → login with email + password.
- **Authorization:** *what may you do?* → only `ADMIN` may call `/api/admin/**`.

### Password hashing with BCrypt
**What:** we store a one-way **hash**, never the password. BCrypt adds a random **salt** (same password → different hash) and is deliberately slow, which makes brute-forcing stolen hashes expensive.
**In ArtVault:** `PasswordEncoder` bean in `SecurityConfig`; `AdminAccountInitializer` hashes `ADMIN_PASSWORD` on startup; `AuthService` uses `passwordEncoder.matches(raw, hash)`.

### JWT (JSON Web Token)
**What:** a signed token: `header.payload.signature`, each part Base64-encoded. The payload holds *claims* (`sub` = email, `exp` = expiry, `scope` = ADMIN). The server signs it with a secret; if anyone changes the payload, the signature no longer matches.
**Important:** a JWT is **signed, not encrypted**. Anyone can read it (paste one into jwt.io), so never put secrets in it.
**In ArtVault:** `security/JwtService.java` creates tokens (HS256, 8 hours). `SecurityConfig` sets up `JwtEncoder`/`JwtDecoder` and `.oauth2ResourceServer(jwt)`, which checks the `Authorization: Bearer <token>` header on every request. The `scope` claim `ADMIN` becomes the authority `SCOPE_ADMIN`.

### Stateless APIs, CSRF and CORS
- **Stateless:** the server keeps no login session; every request carries the JWT. This makes it easy to run several servers.
- **CSRF:** an attack that abuses *cookies* the browser sends automatically. We don't use cookies for auth, so CSRF protection is disabled for this API.
- **CORS:** browsers block a page on `localhost:3000` from calling an API on `localhost:8080` unless the API allows that origin. `corsConfigurationSource` allows only `CORS_ALLOWED_ORIGINS`.

### Safe login errors
`AuthService` returns the same "Invalid email or password" whether the email exists or not, so attackers can't discover valid emails (**user enumeration**).

### Interfaces and swappable implementations
**What:** program against an interface, choose the implementation by configuration.
**In ArtVault:** `storage/ImageStorage` has `LocalImageStorage` (dev) and `CloudinaryImageStorage` (prod). `@ConditionalOnProperty(name = "artvault.storage.provider", havingValue = ...)` decides which bean exists. `ArtworkService` doesn't know or care. This is the **Strategy pattern** and **dependency inversion**.

### File uploads (multipart/form-data)
**In ArtVault:** `AdminArtworkController.create` takes `@RequestPart("image") MultipartFile` plus form fields bound to `ArtworkForm`. `ImageFiles.validate` allows only JPEG/PNG/WEBP/GIF; `spring.servlet.multipart.max-file-size: 10MB` limits size.
**Why images don't go in the database:** files belong in object storage (Cloudinary/S3); the database stores the URL and an id to delete it later.

### Signed requests (Cloudinary)
`CloudinaryImageStorage` signs uploads: SHA-1 of the sorted parameters + API secret. Cloudinary recomputes it to verify. The secret itself is never sent.

### Secrets management
JWT secret, admin password and Cloudinary keys come from environment variables. `.env` is in `.gitignore`. Only `.env.example` (no real values) is committed.

**Interview questions**
- How does JWT authentication work, end to end?
- Is a JWT encrypted? Where should the frontend store it?
- Why hash passwords with BCrypt instead of SHA-256?
- What are CORS and CSRF, and why did you disable CSRF?
- How would you log a user out with JWTs? *(short expiry; a token deny-list for forced logout)*

---

## Phase 3 — Commissions

### Modelling a workflow (state machine)
**What:** a status that may only change along allowed paths.
**In ArtVault:** `model/CommissionStatus.java`. `canMoveTo()` encodes the rules in one place; `CommissionService.updateStatus` refuses invalid moves with **409 Conflict**. Unit tested in `CommissionStatusTest`.

### Enums in the database
`@Enumerated(EnumType.STRING)` stores `"IN_PROGRESS"` instead of a number. With the default (`ORDINAL`), reordering the enum would silently corrupt every row. The migration also adds a `CHECK` constraint so the database itself rejects bad values.

### Bean Validation
**What:** declare rules on fields; Spring checks them before your code runs.
**In ArtVault:** `dto/CommissionRequest.java` uses `@NotBlank`, `@Email`, `@Size`, `@Positive`, `@FutureOrPresent`, `@Pattern`. `@Valid` in the controller triggers it. Never trust input from the browser, even if the frontend also validates.

### Secure, user-friendly identifiers
`TrackingCodeGenerator` uses `SecureRandom` (unpredictable, unlike `Random`) and an alphabet without look-alike characters (0/O, 1/I/L). `CommissionService` still checks for collisions. Tracking requires **code + email**, and a wrong pair gives the same 404 as an unknown code, so nobody can discover other people's commissions.

### Transactions and dirty checking
In `updateStatus` we change fields on the entity and never call `save()`: inside `@Transactional`, Hibernate notices the changes (**dirty checking**) and writes them on commit. `@PreUpdate` refreshes `updated_at` automatically.

**Interview questions**
- How did you prevent invalid status changes? Where should that rule live and why?
- Why `EnumType.STRING`?
- What's the difference between `Random` and `SecureRandom`?
- What does `@Transactional` guarantee?

---

## Phase 5 — Testing and DevOps

### Unit tests vs integration tests
- **Unit:** one class, dependencies replaced by **mocks**, no database, milliseconds. `CommissionServiceTest`, `CommissionStatusTest`, `TrackingCodeGeneratorTest`, `ArtworkServiceTagsTest`.
- **Integration:** real pieces working together. `ArtvaultApplicationTests` starts the whole app against real PostgreSQL, proving migrations run and entities match tables.

### Mockito
`mock(CommissionRepository.class)` makes a fake; `when(...).thenReturn(...)` scripts it; `verify(...)` checks it was called correctly. Tests stay fast and focus on *your* logic.

### Parameterized tests
`@ParameterizedTest @EnumSource(CommissionStatus.class)` runs one test for every enum value.

### Multi-stage Docker build
`Dockerfile` stage 1 uses the full JDK to build the jar; stage 2 copies only the jar into a small JRE image. The result is smaller, faster to deploy, and has less attack surface. It runs as a non-root user.

### CI with GitHub Actions
`.github/workflows/ci.yml` runs on every push: checks out code, installs Java 25, starts a PostgreSQL *service container*, runs `./mvnw verify` (compile + all tests). A red ❌ means something broke before it reaches users.

**Interview questions**
- Unit vs integration tests: what would you test with each?
- What is mocking and when is it a bad idea?
- Why multi-stage Docker builds?
- What does your CI pipeline do?

---

## Bugs and lessons from this build

Add to this as you go. Real bugs you fixed make the best interview stories.

| Date | Problem | Cause | Fix / lesson |
|---|---|---|---|
| Dec 9 | Docker Postgres couldn't use port 5432 | The Mac's own PostgreSQL already used it | Map the container to 5433: `"5433:5432"` |
| | | | |

---

## Phase 4 — Frontend (Next.js + React)

### React components and props
**What:** UI is built from functions that return markup (JSX). Data flows in through *props*.
**In ArtVault:** `components/ArtworkCard.tsx` takes one `artwork` prop; `ArtworkGrid` maps a list of artworks to cards. `components/ui.tsx` holds small reusable pieces (`Field`, `Input`, `Button`, `Alert`) so every form behaves the same.

### State and effects
**What:** `useState` holds values that change (loaded data, errors, "saving…"). `useEffect` runs code after render, e.g. fetching data when the page opens or a filter changes.
**In ArtVault:** `app/gallery/page.tsx` re-fetches whenever `activeTag` changes (`useEffect(..., [activeTag])`). Each page handles three states: **loading**, **error**, **empty**, plus the data itself.

### Next.js App Router
**What:** the folder structure *is* the URL structure. `app/gallery/page.tsx` → `/gallery`; `app/artworks/[id]/page.tsx` → `/artworks/7` (a *dynamic route*, read with `useParams()`).
**Client vs server components:** files starting with `"use client"` run in the browser and can use state, effects and `localStorage`. ArtVault's pages are client components because they're interactive and talk to a separate API.
**`useSearchParams` and Suspense:** reading `?tag=ink` needs a `<Suspense>` boundary, otherwise `next build` fails.

### URL as state
The gallery's tag filter lives in the URL (`/gallery?tag=ink`), not just in memory. That means the back button works, and a filtered gallery can be shared as a link.

### TypeScript
**What:** JavaScript with types, checked before the code runs.
**In ArtVault:** `lib/types.ts` mirrors the backend DTOs (`Artwork`, `CommissionAdmin`…). If the API changes shape, TypeScript points at every place that breaks. `CommissionStatus` is a *union type* (`"REQUESTED" | "ACCEPTED" | …`), so a typo like `"ACEPTED"` won't compile.

### One API client
`lib/api.ts` is the only place that calls `fetch`. It adds the JWT header, turns JSON errors into an `ApiError` with per-field messages, and handles "server unreachable" and "session expired" in one place.

### Auth in the browser
- The JWT is kept in `localStorage` (`lib/auth.ts`) together with its expiry.
- `AdminShell` acts as a **route guard**: no valid token → redirect to `/admin/login?next=…`, and back after login.
- On a 401 the token is cleared.
- **Trade-off:** `localStorage` is simple but readable by any JavaScript on the page, so an XSS bug could steal the token. The more secure option is an **httpOnly cookie** set by the server (JavaScript can't read it), which then needs CSRF protection. Good interview discussion.
- The frontend guard is for convenience only. **Real security is on the backend**: the API rejects admin calls without a valid token no matter what the browser does.

### Forms and validation
Forms use `FormData` from the submitted `<form>`. The **backend is the source of truth** for validation: its `errors` map (`{"clientEmail": "must be a well-formed email address"}`) is shown under each field with `aria-invalid` and `aria-describedby`, so screen readers announce the error too.

### File uploads from the browser
`ArtworkEditor` previews the chosen file with `URL.createObjectURL`, then sends `multipart/form-data` via `FormData`. Don't set `Content-Type` yourself: the browser adds the multipart *boundary*.

### Environment variables in Next.js
`NEXT_PUBLIC_API_URL` is baked into the browser bundle at build time, so anything starting with `NEXT_PUBLIC_` is public. Never put secrets there.

### Tailwind CSS v4 and design tokens
Colours and fonts are defined once in `app/globals.css` under `@theme` (`--color-ink`, `--color-ultra`…), which creates classes like `text-ink` and `bg-ultra`. Change a token, and the whole site follows.

### Accessibility basics
Skip link, visible focus outline, `aria-current` for the active page, `aria-pressed` on filter buttons, `role="alert"` for errors, real `<label>`s for every input, alt text from the artwork description, and the draw-in animation respects `prefers-reduced-motion`.

### End-to-end testing with Playwright
**What:** a real browser clicks through the site like a user, against the real frontend and backend.
**In ArtVault:** `web/e2e/*.spec.ts`. Tests find elements the way users do, **by role and label** (`getByRole("button", { name: "Send request" })`, `getByLabel("Email")`), which also checks accessibility. Each test creates its own data (unique names with timestamps) so tests don't depend on each other.

**Testing pyramid:** many fast unit tests (backend), fewer integration tests (Spring context + DB), a handful of slow but realistic E2E tests (Playwright).

**Interview questions**
- Client vs server components in Next.js: when would you use each?
- Where do you store a JWT in the browser, and what are the risks?
- If the frontend hides admin pages, is the app secure? Why not?
- Why select elements by role/label in tests instead of CSS classes?
- What's the testing pyramid?
