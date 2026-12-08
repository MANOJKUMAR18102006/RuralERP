# RuralERP

**Tagline:** *Empowering Rural Artisans Through Intelligent Manufacturing.*

RuralERP is a full-stack, multi-cluster, AI-powered Rural Manufacturing ERP platform built for village-level manufacturing businesses, artisan groups, rural industries, and small-scale manufacturing clusters.

---

## Problem Statement
Rural manufacturing clusters and artisan collectives often rely on fragmented paper ledgers for orders, raw material stock, artisan attendance, piece-rate wages, and quality control—leading to material shortages, delayed deliveries, and opaque finances. **RuralERP** digitizes the entire end-to-end workflow with strict multi-cluster isolation, role-based access control, bilingual English/Tamil support, and grounded AI decision support.

---

## Architecture & Technology Stack
- **Frontend:** React 18, Vite, Tailwind CSS, React Router DOM, Axios, Recharts, Lucide React, `i18next` (English & Tamil)
- **Backend:** Node.js, Express.js, MongoDB, Mongoose, JWT (HTTP-only cookies + Bearer), `bcrypt`, `helmet`, `express-rate-limit`
- **AI Service:** Python, FastAPI, Pandas, Scikit-learn, Google Gemini API (secured via `X-Internal-Key` behind Express)

```
RuralERP/
├── frontend/          # React + Vite + Tailwind CSS application
├── backend/           # Node.js + Express + MongoDB REST API + Vitest suite
├── ai-service/        # Python + FastAPI AI & Predictive Analytics microservice
├── docs/              # Deployment & architecture guides
└── uploads/           # Uploaded assets & documents
```

---

## Key Features & API Overview
- **Auth, Multi-Cluster & RBAC (`/api/auth`, `/api/clusters`, `/api/users`)**: 5 roles (`CLUSTER_ADMIN`, `PRODUCTION_SUPERVISOR`, `INVENTORY_MANAGER`, `ARTISAN`, `ACCOUNTANT`) with dedicated dashboards and cluster-isolated queries.
- **Core ERP (`/api/products`, `/api/customers`, `/api/orders`, `/api/inventory`, `/api/procurement`)**: BOM recipes, order feasibility checks, immutable `InventoryTransaction` audit trail, and PO receiving.
- **Production & Workforce (`/api/production`, `/api/artisans`, `/api/attendance`, `/api/wages`)**: Production plans, task assignment, approval, duplicate-free attendance, and `DAILY` / `HOURLY` / `PIECE_RATE` wage calculation.
- **Quality, Finance & Reports (`/api/quality`, `/api/finance`, `/api/reports`)**: QC inspections releasing `FinishedGoods`, dispatch stock validation, duplicate-payment-protected wage payouts, expenses, and 7 CSV-exportable reports.
- **AI Intelligence (`/api/ai/*`)**: Demand forecasting (Ridge Regression), BOM material prediction, workload-aware production optimization, delay risk scoring, and Gemini Business Assistant.
- **Notifications & Audit Logs (`/api/notifications`, `/api/audit-logs`)**: Real-time alerts and immutable operation logs.

---

## Local Setup (PowerShell)

### 1. Backend
```powershell
cd backend
Copy-Item .env.example .env
npm install
npm run seed   # Optional: seeds Kutch Handloom Cluster (KUTCH-01)
npm run dev
```
Runs at `http://localhost:5000`. Run tests with `npm test`.

### 2. Frontend
```powershell
cd frontend
Copy-Item .env.example .env
npm install
npm run dev
```
Runs at `http://localhost:5173`.

### 3. AI Service
```powershell
cd ai-service
Copy-Item .env.example .env
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```
Runs at `http://localhost:8000`.

---

## Hackathon Demo Scenario (`KUTCH-01`)
After running `npm run seed` in `backend/`, log in with password `password123`:
1. **Cluster Admin** (`admin@kutch.org`): View live KPIs and `ORD-2026-1001`.
2. **Inventory Manager** (`inventory@kutch.org`): Inspect low-stock `YARN-01` and create/receive a PO.
3. **Production Supervisor** (`supervisor@kutch.org`): Create a Production Plan, assign tasks, approve work, and record QC Inspection.
4. **Artisan** (`artisan@kutch.org`): View mobile-friendly **My Workspace**, mark task complete, and view earned wages.
5. **Accountant** (`accountant@kutch.org`): Record artisan wage payment and view financial ledger.
6. **AI Intelligence**: Run Demand Forecast, Material Prediction, Delay Risk, and ask the Gemini Assistant.

See [docs/DEPLOYMENT.md](file:///c:/Users/manoj/projects/RuralERP/docs/DEPLOYMENT.md) for production deployment steps.
