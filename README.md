# Personal Portfolio — K PRAVEEN

A publicly accessible, full-stack **Electronics & Communication Engineering (ECE)** portfolio and password-protected **Owner Content Management System (CMS)** built for **K PRAVEEN** (*KPR Institute of Engineering and Technology (KPRIET), Coimbatore, Tamil Nadu, India*).

- **Public Portfolio URL:** _Pending final cloud deployment — will be added once live_
- **GitHub Repository:** https://github.com/badcap67/k-praveen-portfolio
- **Academic Email:** `26ec375@kpriet.ac.in`
- **Professional Email:** `praveenkad.67@gmail.com`
- **LinkedIn:** https://www.linkedin.com/in/praveen-k-1961b2439/
- **GitHub Profile:** https://github.com/badcap67

---

## Technology Stack

- **Frontend:** Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS v4, Framer Motion
- **3D Engine:** Three.js (`OrbitControls`, procedural metallic PBR materials, WebGL offscreen pause)
- **Backend & Database:** Next.js Route Handlers, Prisma ORM (`prisma/schema.prisma`), PostgreSQL (`DATABASE_URL`)
- **Persistent Object Storage:** S3-compatible object storage (`@aws-sdk/client-s3` for Cloudflare R2 / AWS S3 / Supabase Storage) or PostgreSQL `BYTEA` (`UploadedAsset.dataBytes`)
- **Security:** Public read-only portfolio routes (`/` and `/projects/[slug]`) with **Owner Admin Protection** (`ADMIN_PASSWORD`) on `/admin` and all mutating `/api/admin/*` routes, HMAC-SHA256 signed `HttpOnly` cookies, SHA-256 `crypto.timingSafeEqual`, IP rate limiting, and `AdminAuditLog`

---

## Key Features

1. **Public Portfolio Access + Owner-Only CMS**
   - **Public Website (`/`, `/projects/[slug]`):** Open to anyone with zero visitor login or password. Displays only `PUBLISHED` certifications, projects, achievements, skills, research topics, timeline events, and resume downloads.
   - **Protected Owner Dashboard (`/admin/login` → `/admin`):** Protected by `ADMIN_PASSWORD`. Draft assets and all create/edit/delete/upload/GitHub operations are restricted strictly to authenticated owners.
2. **Interactive 3D Portfolio & Innovation Lab**
   - Hero 3D telemetry matrix, interactive 3D project showcases (**CAP — Hostel Attendance System**, **SmartFarm AI**, **ForestGuard AI**, **The Lost Regenerative Switch**), and **My Innovation Lab** featuring 5 interactive 3D hardware models (`ESP32 Board`, `Smart Agriculture Miniature`, `IoT Sensor System`, `Robotics Concept Model`, `Multi-Layer PCB`).
3. **Owner CMS Dashboard (`/admin`)**
   - **Certifications (`+ ADD CERTIFICATION`):** Full draft/publish workflow, preview before publishing, search/filter/sort, credential verification links, and certificate PDF/image uploads.
   - **Projects (`ADD PROJECT`):** Thumbnails, multi-screenshot upload, demo video upload, 3D scene selector, implemented/planned features, and GitHub/Live Demo URLs.
   - **Achievements, Skills, Education, Research, Journey & Resume:** Dynamic database-backed management with automatic live portfolio updates.
4. **GitHub Source Synchronization (`@badcap67/k-praveen-portfolio`)**
   - Excludes `.env*`, `.data/`, `node_modules/`, and `.next/` from Git while syncing verified source code updates.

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
│   ├── middleware.ts        # Edge guard: public portfolio open; /admin & write APIs locked
│   ├── app/
│   │   ├── page.tsx         # Public live portfolio (published records only)
│   │   ├── admin/           # Protected Owner CMS Dashboard & /admin/login
│   │   ├── projects/[slug]/ # Public project detail pages
│   │   └── api/             # Public read APIs, published asset proxy & /api/admin/* CRUD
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

## Environment Setup

Copy `.env.example` to `.env.local` for local runs or configure these environment variables in your cloud hosting provider (Vercel, Railway, Render, etc.):

```env
ADMIN_PASSWORD=your_strong_admin_password
SESSION_SECRET=64_char_random_hex_string
SESSION_TTL_SECONDS=7200

# Persistent Managed PostgreSQL (Neon / Supabase / Railway)
DATABASE_URL="postgresql://user:password@host:5432/k_praveen_portfolio?sslmode=require"

# Persistent Cloud Object Storage (Cloudflare R2 / AWS S3 / Supabase S3)
S3_BUCKET=your-portfolio-bucket
S3_REGION=auto
S3_ENDPOINT=https://your-endpoint.example.com
S3_ACCESS_KEY_ID=your_access_key_id
S3_SECRET_ACCESS_KEY=your_secret_access_key

# GitHub Sync (Server-side only)
GITHUB_OWNER=badcap67
GITHUB_REPO=k-praveen-portfolio
```

---

## Database Setup & Deployment (Vercel + Managed PostgreSQL)

1. Provision a persistent PostgreSQL database (e.g., Supabase or Neon) and set `DATABASE_URL`.
2. Provision persistent S3-compatible object storage (e.g., Supabase Storage S3 or Cloudflare R2) and set `S3_*` variables.
3. Run schema push and initial seed:
   ```bash
   npx prisma generate
   npx prisma db push
   npm run db:seed
   ```
4. Connect `badcap67/k-praveen-portfolio` to Vercel (or Railway) for automatic deployments on every push to `main`.
5. Configure `ADMIN_PASSWORD`, `SESSION_SECRET`, `DATABASE_URL`, and `S3_*` in the hosting dashboard (never commit `.env*` to GitHub).
