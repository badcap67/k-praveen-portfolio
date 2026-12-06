# Personal Portfolio — K PRAVEEN

A full-stack, dual-authenticated **Electronics & Communication Engineering (ECE)** portfolio and **Owner Content Management System (CMS)** built for **K PRAVEEN** (*KPR Institute of Engineering and Technology (KPRIET), Coimbatore, Tamil Nadu, India*).

- **Academic Email:** `26ec375@kpriet.ac.in`
- **Professional Email:** `praveenkad.67@gmail.com`
- **LinkedIn:** https://www.linkedin.com/in/praveen-k-1961b2439/
- **GitHub:** https://github.com/badcap67

---

## Technology Stack

- **Frontend:** Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS v4, Framer Motion
- **3D Engine:** Three.js (`OrbitControls`, procedural metallic PBR materials, WebGL offscreen pause)
- **Backend & Database:** Next.js Route Handlers, Prisma ORM (`prisma/schema.prisma`), PostgreSQL (`DATABASE_URL`) with automatic local disk fallback (`.data/portfolio-v2.json`) when running before PostgreSQL setup
- **Object Storage:** S3-compatible bucket support (`@aws-sdk/client-s3` for AWS S3 / Cloudflare R2 / Supabase Storage), PostgreSQL `BYTEA` (`UploadedAsset.dataBytes`), or local persistent `.data/uploads/`
- **Security:** Separate `PORTFOLIO_PASSWORD` (read-only viewer) and `ADMIN_PASSWORD` (owner CMS), HMAC-SHA256 signed `HttpOnly` cookies, SHA-256 `crypto.timingSafeEqual`, IP rate limiting, `AdminAuditLog`

---

## Key Features

1. **Dual-Tier Authentication**
   - **Visitor Password Gate (`/unlock`):** Single-password verification granting view-only access to published portfolio sections and `/projects/[slug]`.
   - **Owner CMS Authorization (`/admin/login` → `/admin`):** Separate administrative password required for creating, editing, uploading, drafting, publishing, deleting, or syncing GitHub.
2. **Interactive 3D Portfolio & Innovation Lab**
   - Hero 3D telemetry core, interactive 3D project previews (**CAP — Hostel Attendance System**, **SmartFarm AI**, **ForestGuard AI**, **The Lost Regenerative Switch**), and **My Innovation Lab** featuring 5 interactive 3D hardware models (`ESP32 Board`, `Smart Agriculture Miniature`, `IoT Sensor System`, `Robotics Concept Model`, `Multi-Layer PCB`).
3. **Owner CMS Dashboard (`/admin`)**
   - **Overview:** Live statistics and recent admin audit logs.
   - **Certifications (`+ ADD CERTIFICATION`):** Full draft/publish workflow, preview before publishing, search/filter/sort, credential verification links, and certificate PDF/image uploads.
   - **Projects (`+ ADD PROJECT`):** Thumbnails, multi-screenshot upload, demo video upload, 3D scene selector, implemented/planned features, and GitHub/Live Demo URLs.
   - **Achievements, Skills, Education, Research, Journey & Resume:** Dynamic database-backed management with automatic live portfolio synchronization.
4. **GitHub Repository Integration (`@badcap67`)**
   - Server-side Git status inspection, secret-exclusion check (blocking `.env*`, `.data/`, `node_modules/`, `.next/`), repository initialization/creation/connection, and source push via server `GITHUB_TOKEN`.

---

## Architecture

```text
├── prisma/
│   ├── schema.prisma        # PostgreSQL models: Profile, Education, Certification,
│   │                        # CertificateFile, Project, ProjectFeature, Achievement,
│   │                        # Skill, ResearchInterest, TimelineEvent, ResumeFile,
│   │                        # UploadedAsset, SiteSettings, AdminAuditLog
│   └── seed.ts              # Idempotent seed script for K PRAVEEN portfolio data
├── src/
│   ├── middleware.ts        # Edge session guard separating /unlock & /admin/login
│   ├── app/
│   │   ├── page.tsx         # Protected live portfolio (published records only)
│   │   ├── unlock/          # Visitor password screen
│   │   ├── admin/           # Owner CMS Dashboard & /admin/login
│   │   ├── projects/[slug]/ # Dynamic project detail pages
│   │   └── api/             # Auth, public portfolio, uploads, & /api/admin/* CRUD
│   ├── components/
│   │   ├── admin/           # Owner Dashboard panels & modals
│   │   └── three/           # Procedural Three.js scenes & viewport
│   └── lib/
│       ├── auth.ts          # Edge-compatible HMAC-SHA256 token signing/verification
│       ├── serverAuth.ts    # Timing-safe password checks & cookie helpers
│       ├── prismaStore.ts   # Prisma ORM PostgreSQL persistence
│       ├── portfolioStore.ts# Unified repository layer
│       ├── objectStorage.ts # S3/R2, PostgreSQL BYTEA, & local persistent storage
│       └── githubIntegration.ts # Safe Git CLI & GitHub REST API integration
```

---

## Installation & Local Setup

```bash
npm install
```

Copy `.env.example` to `.env.local` and configure your values:

```env
PORTFOLIO_PASSWORD=Abhi06
ADMIN_PASSWORD=your_strong_admin_password
SESSION_SECRET=64_char_random_hex_string
SESSION_TTL_SECONDS=7200

# PostgreSQL (Prisma ORM)
DATABASE_URL="postgresql://user:password@localhost:5432/k_praveen_portfolio?sslmode=prefer"

# Optional S3 / Cloudflare R2 Persistent Object Storage
# S3_BUCKET=your-bucket
# S3_REGION=auto
# S3_ENDPOINT=https://your-account.r2.cloudflarestorage.com
# S3_ACCESS_KEY_ID=...
# S3_SECRET_ACCESS_KEY=...

# Optional GitHub Sync (Fine-grained PAT, server-side only)
# GITHUB_TOKEN=github_pat_...
GITHUB_OWNER=badcap67
GITHUB_REPO=k-praveen-ece-portfolio
```

Generate a strong `SESSION_SECRET`:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

---

## Database Setup (PostgreSQL + Prisma)

Once `DATABASE_URL` points to a running PostgreSQL instance (local PostgreSQL, Neon, Supabase, or Railway):

```bash
npx prisma generate
npx prisma db push
npm run db:seed
```

---

## Running Locally & Production Build

```bash
npm run dev       # Development server on http://localhost:3000
npm run typecheck # TypeScript strict check
npm run build     # Prisma generate + production Next.js build
npm run start     # Production server on http://localhost:3000
```

---

## Deployment Instructions (Vercel / Railway / Docker)

1. Push source code to GitHub (`badcap67/k-praveen-ece-portfolio`) — `.gitignore` automatically excludes `.env*`, `.data/`, `node_modules/`, and `.next/`.
2. Provision a managed PostgreSQL database (Neon, Supabase, or Railway Postgres) and set `DATABASE_URL`.
3. Configure persistent object storage (`S3_BUCKET`, `S3_REGION`, `S3_ENDPOINT`, `S3_ACCESS_KEY_ID`, `S3_SECRET_ACCESS_KEY`) or rely on PostgreSQL `BYTEA` storage (`UploadedAsset`).
4. Set `PORTFOLIO_PASSWORD`, `ADMIN_PASSWORD`, `SESSION_SECRET`, and optional `GITHUB_TOKEN` in your hosting provider's environment variables.
5. Run `npx prisma db push && npm run db:seed` against your production database.
