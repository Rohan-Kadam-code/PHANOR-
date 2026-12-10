# Phanoré Paris — Full-Stack Luxury E-Commerce Platform

A classic, Parisian haute-beauté full-stack online store built for **Phanoré Paris (`phanore.com`)** using the exact technology stack specified in the project architecture:

- **Frontend:** Next.js 15 (App Router), TypeScript, Tailwind CSS (`Cormorant Garamond` + `Inter`)
- **Backend:** Python FastAPI, SQLAlchemy 2.0, Pydantic v2, JWT + RBAC
- **Database:** PostgreSQL 16
- **Payments:** PayU India (server-side SHA-512 initiation, reverse-hash callback verification, plus built-in local PayU Test Simulator)
- **Media:** ImageKit signed upload & delivery (with seamless local upload fallback)
- **Deployment:** Vercel (`frontend/vercel.json`) + Railway (`backend/railway.json` & `Dockerfile`)

## Local Setup

### 1. Backend (FastAPI + PostgreSQL)
```powershell
cd "d:\Work\phanore paris\backend"
.\.venv\Scripts\uvicorn app.main:app --reload --port 8000
```
Tables and luxury sample catalogue (5 flagship products, categories, customer & admin users) are automatically initialized on startup.

### 2. Frontend (Next.js)
```powershell
cd "d:\Work\phanore paris\frontend"
npm run dev
```
Open `http://localhost:3000`.

## Demo Credentials
- **Customer:** `sophie@phanore.com` / `PhanoreClient2026!`
- **Admin:** `admin@phanore.com` / `PhanoreAdmin2026!`
- **Promo Codes:** `PHANORE15` (15% off), `VELVET20` (20% off), `SILK25` (25% off)

## Documentation
- Competitive Quotation (Launch & Expand Stages): `docs/Phanore_Paris_Competitive_Quotation.md` and `docs/Phanore_Paris_Competitive_Quotation.html`
