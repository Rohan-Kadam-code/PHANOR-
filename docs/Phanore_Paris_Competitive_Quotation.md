# COMMERCIAL PROPOSAL & ARCHITECTURE QUOTATION
**Prepared for:** Phanoré Paris (`phanore.com`)  
**Prepared by:** Digital Commerce & Engineering Partner  
**Quotation Ref:** PH/2026/LE-001  
**Date:** 10 December 2026 · **Validity:** 30 Days  

---

## 1. Executive Summary — Why a Two-Stage "Launch & Expand" Model

Rather than locking Phanoré Paris into a slow 6–8 week single release capped at 5 products (as proposed in the competing ₹70,000 quotation `AM/PH/2026/001`), we propose a **two-stage Launch & Expand roadmap** built on the **exact same future-proof stack**:

- **Frontend:** Next.js (App Router), TypeScript, Tailwind CSS  
- **Backend:** Python FastAPI (REST + OpenAPI)  
- **Database:** PostgreSQL 16  
- **Media CDN:** ImageKit  
- **Payments:** PayU India (SHA-512 signed initiation & reverse-hash verification)  
- **Hosting:** Vercel (Frontend) + Railway (FastAPI + PostgreSQL)  

This structure delivers **faster time-to-revenue (3–4 weeks)**, **21% lower upfront cost (₹55,000 vs ₹70,000)**, **3× larger initial product capacity (up to 15 products)**, and a transparent, fixed-price **Expand** roadmap for growth automation.

---

## 2. Stage 1 — LAUNCH (Flagship Storefront & Commerce Core)

**Timeline:** 3–4 Weeks · **One-Time Investment:** **₹55,000** *(Fifty-Five Thousand Rupees Only)*

### Included Scope
1. **Classic Haute-Beauté Storefront (Next.js + TypeScript + Tailwind CSS)**
   - Brand-aligned luxury design (`Cormorant Garamond` + `Inter`, Deep Bordeaux `#3B050E`, Porcelain Ivory `#FDFBF7`, Champagne Gold `#D4AF37`).
   - Responsive Homepage (Editorial Hero, Promotional Deals, Featured Lab Collection, *The Phanore Ritual*, *The Phanore Secret*, Testimonials, Inner Circle Newsletter).
   - Full Shop & Category Pages with live search, finish filtering, price/rating sorting, and Product Detail Pages (shade/variant swatches, stock visibility, full INCI ingredients, ritual guide, 30-Day Shade Guarantee).
   - About, Beauty Concierge Contact Form, Categorized FAQ, and Privacy / Terms / Shipping & Returns policy pages.
2. **Full E-Commerce & Customer Portal**
   - Initial catalog setup for **up to 15 products** with multi-shade/edition variants.
   - Slide-over Couture Shopping Bag, complimentary shipping threshold tracker, promo/privilege codes (`PHANORE15`), and Checkout.
   - Customer registration, JWT authentication, profile management, saved addresses CRUD, and live order history.
3. **PayU Payment Gateway & Transactional Emails**
   - Server-side PayU SHA-512 payment initiation and response reverse-hash verification.
   - Automated transactional email notifications (welcome, order confirmation, status updates) via SMTP/Resend.
4. **Role-Based Admin Dashboard & Media CDN**
   - Secure RBAC Admin Console (`/admin`) with Revenue/Orders/Customer KPIs.
   - Product & Category CRUD, publish/unpublish toggle, variant & stock management, ImageKit media upload integration.
   - Order pipeline management (`pending` → `paid` → `processing` → `shipped` → `delivered`), PayU transaction audit (`txnid`, `mihpayid`, hash verification), Customer directory, and Concierge Inquiry inbox.
5. **Launch Readiness & Handover**
   - Dynamic `sitemap.xml`, `robots.txt`, OpenGraph metadata, and JSON-LD `Organization` / `Product` structured data.
   - Vercel + Railway production deployment, domain connection, complete source code ownership, and **30 days post-launch bug-fix warranty included free**.

### Stage 1 Payment Schedule (₹55,000)
| Milestone | Share | Amount |
|---|---:|---:|
| 1. Project Kickoff & Architecture Sign-off | 40% | ₹22,000 |
| 2. Storefront Design & Catalog Approval | 30% | ₹16,500 |
| 3. FastAPI Backend, PayU & Admin on Staging | 20% | ₹11,000 |
| 4. Final QA, Production Launch & Handover | 10% | ₹5,500 |

---

## 3. Stage 2 — EXPAND (Growth, Retention & Automation Suite)

**Timeline:** 2–3 Weeks *(Post-Launch or Immediately Following Stage 1)*  
**Bundled Package Investment:** **₹32,000** *(Save ₹7,500 vs. ₹39,500 individual module total)*

Stage 2 converts high-ROI features—normally billed as unpredictable change requests—into fixed-price, modular upgrades:

| Module | Deliverables | Standalone Price |
|---|---|---:|
| **M1. Interactive Shade Concierge & Quiz** | Guided skin-depth + undertone matching quiz, photo upload concierge workflow, personalized shade & ritual recommendations | ₹9,000 |
| **M2. Automated Courier & Shipping** | Shiprocket / Delhivery API integration, live serviceable pin-code & rate lookup, automated AWB labels & customer tracking links | ₹8,500 |
| **M3. Inner Circle Loyalty & Bundling** | Loyalty points wallet, VIP tiers, custom "Build Your 3-Step Ritual Coffret" bundle pricing | ₹8,000 |
| **M4. Abandoned Cart & WhatsApp Flows** | Automated 1-hour / 24-hour cart recovery reminders and order dispatch alerts via WhatsApp Business API + Email | ₹7,500 |
| **M5. Executive Analytics & GST Invoices** | Cohort repeat-purchase metrics, AOV & SKU velocity charts, low-stock alerts, auto-generated downloadable GST PDF invoices | ₹6,500 |
| **Complete Stage 2 Bundle (M1–M5)** | **All 5 Growth Modules Deployed Together** | **₹32,000** |

---

## 4. Optional Ongoing Care & Growth Retainer

- **Monthly Retainer:** **₹3,500 / month** *(vs. competitor ₹5,000/month)*
- **Included:** 24/7 uptime & health monitoring, PostgreSQL backup verification, security & dependency patching, priority bug fixes, and **up to 4 hours/month** of catalog, banner, or promotional updates *(2× competitor's 2-hour allowance)*.

---

## 5. Head-to-Head Comparison vs. Competitor Quotation (`AM/PH/2026/001`)

| Evaluation Criteria | Competitor (`AM/PH/2026/001`) | Our Proposal — Stage 1 (Launch) | Our Proposal — Stage 1 + 2 (Launch + Expand) |
|---|---|---|---|
| **Technology Stack** | Next.js, TS, Tailwind, FastAPI, PostgreSQL, ImageKit, PayU, Vercel + Railway | **Identical Stack** (Zero Compromises) | **Identical Stack** + Logistics & CRM APIs |
| **One-Time Cost** | ₹70,000 | **₹55,000** *(Save ₹15,000)* | **₹87,000** *(Complete Enterprise Suite)* |
| **Delivery Timeline** | 6–8 Weeks | **3–4 Weeks** *(2× Faster Launch)* | 5–7 Weeks Total |
| **Initial Product Setup** | Up to 5 products | **Up to 15 products + shade variants** | Unlimited catalog + bundles |
| **Shade Concierge / Quiz** | Out of scope (extra quote) | Contact & Concierge form ready | **Included (M1)** |
| **Courier / AWB Automation** | Out of scope (extra quote) | Flat/free shipping rules included | **Included (M2)** |
| **Loyalty & Cart Recovery** | Out of scope (extra quote) | Promo code engine included | **Included (M3 & M4)** |
| **Post-Launch Warranty** | Paid under ₹5,000/mo plan | **30 Days Free Warranty Included** | **30 Days Free Warranty Included** |
| **Optional Monthly Support** | ₹5,000/mo (2 hrs updates) | **₹3,500/mo (4 hrs updates)** | **₹3,500/mo (4 hrs updates)** |

---

## 6. Third-Party Infrastructure & Operating Costs (Client Direct Ownership)
All third-party accounts remain 100% registered in Phanoré Paris's ownership:
- **Vercel** (Frontend) & **ImageKit** (Media): Free starter tiers available; scale pay-as-you-go.
- **Railway** (FastAPI + PostgreSQL): Usage-based (~₹450–₹1,200/month at launch traffic).
- **PayU India:** Standard merchant TDR per transaction.
- **Domain (`phanore.com`):** Client annual registrar renewal.

---

**Acceptance & Next Steps**  
Upon sign-off of Stage 1 (**₹22,000** kickoff milestone), Staging & Production environments are provisioned within 48 hours and live storefront review begins in Week 2.
