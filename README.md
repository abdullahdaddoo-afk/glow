# GLOWRATIO — Pre-launch website & early-access system

Production-ready pre-launch marketing site and waitlist for **GLOWRATIO** — _Your Features. Your Potential._

The Flutter mobile app is intentionally **not** part of this repository. This project contains only the website, waitlist API, founding-member allocation, referral tracking, email templates and private admin dashboard. The app is described on the site as upcoming and every app screen is labelled as an illustrative preview.

---

## Stack

- Next.js **16** App Router, React 19, TypeScript
- Tailwind CSS 4 (black + electric gold design system)
- MongoDB Community Server + Mongoose (local Windows development)
- Zod + React Hook Form
- Framer Motion (subtle entrances) and Lucide icons
- Nodemailer SMTP (optional locally; registration never depends on email)
- JWT sessions in HTTP-only cookies (`jose`), bcrypt password hashing
- Vitest integration tests against a dedicated local test database

No paid APIs and no external AI services are used.

---

## What is implemented

- Responsive premium homepage: hero, smartphone preview, live founding counter, 8 feature cards, 3-step process, 8 app previews, editable FAQ, final CTA, footer
- Real MongoDB-backed waitlist with atomic founding-position allocation
- Configurable campaigns with multiple reward tiers (`FREE_PREMIUM`, `DISCOUNT`, `CUSTOM`)
- Live counter (`allocated / maximum`, remaining places) that always comes from MongoDB
- Duplicate prevention, email canonicalisation, honeypot, rate limiting, input validation
- Secure email-verification flow to retrieve a registration
- Unique referral codes, referral URLs, UTM/landing-page attribution, referred-visit tracking, self-referral prevention
- Branded success page with registration number, position, reward, claim code, terms and sharing
- Protected admin dashboard: overview + growth chart, waitlist management, campaigns, referrals, website content, settings, CSV export
- Branded HTML email templates (registration, founding reward, general waitlist, launch, app availability, verification)
- Dynamic metadata, Open Graph/Twitter cards, generated OG image, sitemap, robots.txt, canonical URLs and JSON-LD
- 35 automated tests including 30 simultaneous registrations

---

## Quick start (Windows 11)

### 1. Prerequisites

- **Node.js 22+** — `node -v`
- **MongoDB Community Server** with the **MongoDB Compass** option selected
- Git Bash, PowerShell or Windows Terminal

Check the MongoDB Windows service:

```powershell
Get-Service MongoDB
```

It should report `Running`. The default local URI is:

```
mongodb://127.0.0.1:27017/glowratio
```

### 2. Install dependencies

From the repository folder:

```bash
cd web
npm install
```

### 3. Create the environment file

`web/.env.local` is already present with development values and is git-ignored. To recreate it:

```bash
cp .env.example .env.local
```

Edit `.env.local`:

```env
MONGODB_URI=mongodb://127.0.0.1:27017/glowratio
AUTH_SECRET=<generate a random value>
NEXT_PUBLIC_APP_URL=http://localhost:3000
ADMIN_NAME=GLOWRATIO Admin
ADMIN_EMAIL=admin@glowratio.local
ADMIN_PASSWORD=Glowratio123!
```

Generate a production-grade secret:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

> `AUTH_SECRET` signs admin and waitlist session cookies. In development a fallback exists; in production the app refuses to sign sessions without it.

### 4. Seed the database and admin account

```bash
npm run db:seed
```

This creates:

- the singleton site settings document (only defaults)
- a default **Founding 1000** campaign **only if no campaign exists**
- one `SUPERADMIN` account from `ADMIN_EMAIL` / `ADMIN_PASSWORD` (existing password is not overwritten)

### 5. Run

```bash
npm run dev
```

- Website: <http://localhost:3000>
- Admin: <http://localhost:3000/admin> (redirects to sign-in)
- Admin login: the `ADMIN_EMAIL` / `ADMIN_PASSWORD` from `.env.local` (default `admin@glowratio.local` / `Glowratio123!`)

**Change the development password before deploying anywhere public.**

### 6. Production build

```bash
npm run build
npm start
```

---

## MongoDB replica set (recommended, enables transactions)

The app works with a standalone MongoDB: reward allocation uses an atomic conditional counter plus a guarded rollback. For the strongest guarantee — MongoDB transactions that roll back both the user document and the campaign counter together — run the local server as a single-node replica set named `rs0`.

### A. Back up first

The replica-set change keeps your existing databases, but a backup is still sensible:

```powershell
mongodump --uri="mongodb://127.0.0.1:27017" --out="C:\mongodb-backup"
```

If `mongodump` is not on `PATH`, use the full path, e.g. `"C:\Program Files\MongoDB\Server\8.0\bin\mongodump.exe"`.

### B. Find and edit `mongod.cfg`

Typical path:

```
C:\Program Files\MongoDB\Server\8.0\bin\mongod.cfg
```

Open it in an **administrator** editor and add this top-level section (same indentation level as `storage:` and `net:`):

```yaml
replication:
  replSetName: rs0
```

### C. Restart the service (elevated PowerShell)

```powershell
Restart-Service MongoDB
```

or

```powershell
net stop MongoDB
net start MongoDB
```

### D. Initialise the replica set in MongoDB Compass

1. Open Compass → **New Connection**.
2. Use the direct connection string:

   ```
   mongodb://127.0.0.1:27017/?directConnection=true
   ```

3. Connect, then open the embedded MongoDB shell (`>_` icon at the bottom).
4. Run exactly once:

   ```js
   rs.initiate({
     _id: "rs0",
     members: [{ _id: 0, host: "127.0.0.1:27017" }]
   })
   ```

5. Confirm:

   ```js
   rs.status()
   ```

   The member should become `PRIMARY`. It can take a few seconds.

### E. Point the app at the replica set

Update `.env.local`:

```env
MONGODB_URI=mongodb://127.0.0.1:27017/glowratio?replicaSet=rs0
```

Restart `npm run dev`. The registration service detects replica-set support automatically and uses `session.withTransaction(...)`.

### F. Connect Compass normally

For browsing data after initialisation:

```
mongodb://127.0.0.1:27017/glowratio?replicaSet=rs0
```

or simply `mongodb://localhost:27017` and select the `glowratio` database. Expand `glowratio` → collections to inspect:

| Collection          | Contents                                      |
| ------------------- | --------------------------------------------- |
| `waitlistusers`     | registrations, rewards, referrals, attribution |
| `campaigns`         | campaign config, tiers, `allocatedCount`       |
| `referrals`         | visits and referral registrations             |
| `admins` / `adminusers` | hashed admin accounts                    |
| `sitesettings`      | editable copy, brand, socials, SEO, email     |
| `emailverifications`| hashed, expiring retrieval tokens             |
| `adminauditlogs`    | admin action history                          |
| `counters`          | registration number sequence                  |

> Do not put `directConnection=true` in the app's `MONGODB_URI` alongside `replicaSet=rs0`. Use `?replicaSet=rs0` for the app and `?directConnection=true` only for the one-time Compass initialisation.

### Transactions vs. fallback

- **Replica set (`rs0`)**: a single transaction increments `campaigns.allocatedCount`, creates the user, assigns the unique position/claim code, increments the registration counter and records the referral. A duplicate email or failure rolls everything back.
- **Standalone**: the campaign counter is incremented atomically with a conditional update, the user document is created, and the position is released with a guarded rollback if creation fails. A unique compound index on `(campaignId, rewardPosition)` makes duplicate allocations impossible either way.

The unique indexes are:

```
waitlistusers.normalizedEmail                    unique
waitlistusers.referralCode                       unique
waitlistusers.registrationNumber                 unique
waitlistusers.(campaignId, rewardPosition)       unique (only when rewardPosition is a number)
waitlistusers.claimCode                          unique (only when claimCode is a string)
referrals.referredUserId                         unique (only for non-visit referrals)
```

---

## Environment variables

| Variable | Required | Purpose |
| --- | --- | --- |
| `MONGODB_URI` | yes | MongoDB connection string |
| `AUTH_SECRET` | production | Signs admin/waitlist cookies |
| `NEXT_PUBLIC_APP_URL` | yes | Canonical URL, referral and verification links |
| `ADMIN_NAME` | seed | Admin display name |
| `ADMIN_EMAIL` | seed | Admin login email |
| `ADMIN_PASSWORD` | seed | Admin initial password (min. 10 chars recommended) |
| `SMTP_HOST` | optional | SMTP server host; omit to disable email |
| `SMTP_PORT` | optional | Default `587` |
| `SMTP_SECURE` | optional | `true` for implicit TLS (465) |
| `SMTP_USER` / `SMTP_PASSWORD` | optional | SMTP credentials |
| `EMAIL_FROM_NAME` | optional | Sender display name |
| `EMAIL_FROM_ADDRESS` | optional | Sender address |
| `EMAIL_REPLY_TO` | optional | Reply-To address |
| `MONGODB_TEST_URI` | tests only | Override test database connection |

---

## Email

Email is sent through SMTP configured **only in environment variables** (never stored in MongoDB). With no SMTP configured:

- registration still succeeds and is saved;
- the success page still shows the reward and claim code;
- a safe warning is logged on the server;
- in development, the email-verification endpoint returns a development-only verification link so you can test retrieval;
- no SMTP error or secret ever reaches the browser.

For local email testing, run any free local SMTP catcher (for example Mailpit) and set `SMTP_HOST=127.0.0.1`, `SMTP_PORT=1025`.

Available templates live in `lib/email/templates.ts`:

1. Registration confirmation
2. Founding-member reward confirmation
3. General waitlist confirmation
4. Launch announcement
5. App availability announcement
6. Verification link

Behavioral emails are sent after the database transaction commits, not inside it.

---

## Admin dashboard

Go to `/admin`. The route is protected by `proxy.ts` (signed cookie check) and every API handler re-checks the admin record in MongoDB (`requireAdmin`), so deactivating or deleting an admin immediately invalidates access.

| Module | Capabilities |
| --- | --- |
| **Overview** | total, rewarded, remaining, general waitlist, today/week/month, 30-day growth chart, top sources, top countries, campaign tier performance, recent registrations |
| **Waitlist** | search, reward/status/blocked/source/country/date filters, pagination, detail drawer, mark contacted/invited, mark reward redeemed, block/unblock, delete with typed-email safeguard, CSV export |
| **Campaigns** | create/edit, activate/deactivate (only one active), maximum rewards, multiple non-overlapping tiers, discount %, free-access duration, dates, terms, public preview |
| **Referrals** | referral codes, referrer, referred visits, referral registrations, conversion, last activity |
| **Website content** | hero, announcement bar, founding/final CTA copy, feature cards, FAQ, footer about and links |
| **Settings** | brand, tagline, logo, site URL, contact email, social links, waitlist open/closed, referral-reward flag, campaign display toggles, SEO defaults, email sender identity |

Only `SUPERADMIN` can save settings. Campaign and waitlist mutations are written to `AdminAuditLog`.

CSV exports:

- are admin-only,
- escape quotes, commas and newlines,
- prefix `= + - @` and tab/CR cells to prevent spreadsheet formula injection,
- are capped at 10,000 rows.

---

## API

All public endpoints return `{ data }`; errors return `{ error: { code, message, details? } }`.

### Public

| Method | Route | Description |
| --- | --- | --- |
| `POST` | `/api/v1/waitlist/register` | Validate + allocate + create registration; sets HTTP-only registration cookie |
| `GET` | `/api/v1/campaign/active` | Public campaign config + live stats |
| `GET` | `/api/v1/campaign/stats` | Live counter, remaining, waitlist status |
| `POST` | `/api/v1/referral/validate` | Check a referral code |
| `POST` | `/api/v1/referral/track` | Record a referred visit (deduped client-side) |
| `POST` | `/api/v1/waitlist/verify` | Request a retrieval email, or consume a token |
| `GET` | `/api/v1/waitlist/status` | Own registration from signed cookie |

### Admin (all protected)

```
POST   /api/v1/admin/auth/login
POST   /api/v1/admin/auth/logout
GET    /api/v1/admin/auth/me
GET    /api/v1/admin/dashboard
GET    /api/v1/admin/waitlist
GET    /api/v1/admin/waitlist/[id]
PATCH  /api/v1/admin/waitlist/[id]
DELETE /api/v1/admin/waitlist/[id]
GET    /api/v1/admin/waitlist/options
GET    /api/v1/admin/campaigns
POST   /api/v1/admin/campaigns
GET    /api/v1/admin/campaigns/[id]
PATCH  /api/v1/admin/campaigns/[id]
GET    /api/v1/admin/referrals
GET    /api/v1/admin/settings
PATCH  /api/v1/admin/settings
GET    /api/v1/admin/export
```

Examples:

```bash
curl http://localhost:3000/api/v1/campaign/stats

curl -X POST http://localhost:3000/api/v1/waitlist/register \
  -H "Content-Type: application/json" \
  -d '{"email":"first@example.com","firstName":"Alex","marketingConsent":true,"utmSource":"tiktok"}'
```

---

## Tests

```bash
npm test
```

The suite uses the local MongoDB server but a separate database (`glowratio_test`, with a per-worker suffix). It drops only its own test databases. It must never be pointed at production.

Tests cover:

- new registration, first position, reward + claim/referral codes
- invalid email, duplicate email, Gmail alias normalisation
- 1000th position and 1001st registration without a reward
- multiple tiers
- inactive and expired campaigns
- 30 simultaneous registrations never sharing a founding position
- referral attribution, self-referral prevention, referral visits/conversion
- password hashing, JWT tamper rejection, disabled admins, admin login cookie, 401 on admin APIs
- single-use retrieval tokens and non-enumerating email verification
- CSV quote/formula safety
- campaign tier/date validation and status derivation

To run against a temporary replica set instead of your standalone server, set `MONGODB_TEST_URI` to a replica-set test database and run `npm test`.

Other checks:

```bash
npm run typecheck
npm run lint
```

---

## Project structure

```
web/
├─ app/
│  ├─ page.tsx                     # public homepage (SSR shell + streamed live campaign)
│  ├─ layout.tsx                   # fonts, metadata, theme
│  ├─ admin/                       # login + protected dashboard (route group)
│  ├─ api/v1/                      # versioned route handlers
│  ├─ success/ verify/             # post-registration + retrieval flows
│  ├─ privacy/ terms/              # legal pages
│  ├─ sitemap.ts robots.ts opengraph-image.tsx icon.svg
├─ components/
│  ├─ marketing/                   # header, hero, phone mockup, sections, form
│  ├─ success/                     # success, retrieval, verification
│  ├─ admin/                       # shell, login, chart, shared UI
├─ lib/
│  ├─ db/connect.ts                # cached Mongoose connection + transaction detection
│  ├─ models/                      # WaitlistUser, Campaign, Referral, AdminUser, SiteSettings,
│  │                               # EmailVerification, AdminAuditLog, Counter
│  ├─ campaign/                    # snapshots, validation, reward labels/status
│  ├─ waitlist/                    # registration transaction/fallback, status, verification
│  ├─ referral/ admin/ auth/ email/ api/ validation/ settings/ utils/
├─ scripts/seed.ts
├─ tests/
├─ proxy.ts                        # Next 16 Proxy: optimistic admin gate
└─ .env.example
```

---

## Security notes

- Admin passwords: bcrypt (cost 12), `passwordHash` excluded from queries by default.
- Sessions: signed HS256 JWTs in `httpOnly`, `sameSite=lax` cookies; `secure` enabled automatically in production. 8-hour admin lifetime, 30-day waitlist lifetime.
- Admin routes: proxy signature check + database-backed `requireAdmin` on every handler. Role checks for settings.
- CSRF: mismatched `Origin` rejected on state-changing requests, plus SameSite cookies and JSON-only request bodies. Requests without an `Origin` (CLI/server clients) remain accepted.
- Rate limiting: in-memory per process for registration (8/min/IP), verification (8/15min/IP, 3/15min/email), referral validation, admin login (10/15min/IP, 5/15min/email) and admin mutations.
- Anti-abuse: honeypot, body-size limit, Zod validation everywhere, email canonicalisation, duplicate/unique indexes, referral self-check, hashed IP (never raw IP), safe CSV.
- Public responses never include other users’ data. `/success` and `/verify` are `noindex`.
- No facial photos or biometric data are collected on this site.

### Multi-instance deployments

The rate limiter is in-memory by design for a single self-hosted process. If you run several Node instances, replace the store in `lib/api/rate-limit.ts` with a shared store and configure a shared Next cache handler. MongoDB itself should be a replica set (Atlas or self-hosted) for transactions.

### Production checklist

- [ ] Set a long random `AUTH_SECRET`
- [ ] Use MongoDB Atlas or a replica set
- [ ] Set `NEXT_PUBLIC_APP_URL` to the real HTTPS URL
- [ ] Configure SMTP and verify sender reputation
- [ ] Change the seeded admin password
- [ ] Run `npm run build` with MongoDB reachable
- [ ] Serve over HTTPS (secure cookies are enabled by `NODE_ENV=production`)
- [ ] Review campaign dates, reward terms and legal copy
- [ ] Back up the database before launch

---

## Manual acceptance checklist

1. Homepage shows live `allocated / maximum` from MongoDB — never a random number.
2. Register → success page shows registration number, position, reward, claim code, terms and referral link.
3. Register the same email again → friendly message + “Retrieve my registration”.
4. Without SMTP, the dev verification link opens `/verify` and returns to `/success`.
5. Open `/admin` logged out → login page. Wrong password → generic error.
6. Admin overview numbers match Compass documents.
7. Create a campaign with two tiers (e.g. 1–100 free premium, 101–1000 50% off) → homepage and counter update.
8. Deactivate the campaign → public page shows no active reward, but the general waitlist still works if enabled.
9. Block a registration → it disappears from active stats and public counts exclude it; its allocated position remains consumed for integrity.
10. Export CSV → opens safely in Excel; no formula executes.
11. Turn the waitlist off in Settings → form shows closed and API rejects registrations.
12. Check `/sitemap.xml`, `/robots.txt` and `/opengraph-image`.

---

## Troubleshooting

| Symptom | Fix |
| --- | --- |
| `MONGODB_URI is not set` | Create `.env.local` from `.env.example` |
| `ECONNREFUSED 127.0.0.1:27017` | Start the service: `Start-Service MongoDB` |
| Transactions unavailable after editing `mongod.cfg` | Confirm `rs.status()` says PRIMARY and the URI contains `?replicaSet=rs0` |
| Compass cannot connect after replica-set change | Use `mongodb://127.0.0.1:27017/?directConnection=true` for initialisation |
| Admin login fails | Re-run `npm run db:seed`, check `ADMIN_EMAIL` / `ADMIN_PASSWORD`; existing admin passwords are not overwritten |
| No emails | Configure SMTP; without it registration still works and dev verification links are logged/returned |
| Build fails without MongoDB | Keep MongoDB running during `npm run build` so cached metadata/content can be generated; the site falls back to defaults if the DB is temporarily down |
| Fonts fail to download during build | Ensure outbound HTTPS access; `next/font` fetches Google fonts at build time |

---

## License / ownership

Private pre-launch project. Branding, copy and interface previews belong to GLOWRATIO.
