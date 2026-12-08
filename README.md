# RuralERP

**Tagline:** *Empowering Rural Artisans Through Intelligent Manufacturing.*

RuralERP is a full-stack, multi-cluster, AI-powered Rural Manufacturing ERP platform built for village-level manufacturing businesses, artisan groups, rural industries, and small-scale manufacturing clusters.

---

## Technology Stack

- **Frontend:** React 18, Vite, Tailwind CSS, React Router DOM, Axios, Recharts, Lucide React
- **Backend:** Node.js, Express.js, MongoDB, Mongoose, JWT (HTTP-only cookies + Bearer), bcrypt
- **AI Service:** Python, FastAPI, Pandas, Scikit-learn, Google Gemini API

---

## Project Structure

```
RuralERP/
├── frontend/          # React + Vite + Tailwind CSS application
├── backend/           # Node.js + Express + MongoDB REST API
├── ai-service/        # Python + FastAPI AI & Predictive Analytics microservice
├── docs/              # Documentation
└── uploads/           # Uploaded assets & documents
```

---

## Implemented Modules (Phases 1 – 6)

1. **Authentication, Multi-Cluster & RBAC**
   - 5 roles: `CLUSTER_ADMIN`, `PRODUCTION_SUPERVISOR`, `INVENTORY_MANAGER`, `ARTISAN`, `ACCOUNTANT`
   - Role-specific dashboards and role-filtered sidebar navigation
   - Cluster isolation on all backend queries, user management, and profile/password management
2. **Core ERP Operations**
   - **Products & BOM:** Product catalogue, categories, pricing, and raw material recipes
   - **Customers & Orders:** Customer directory, multi-item orders, and raw material feasibility checks before confirmation
   - **Inventory & Procurement:** Raw material stock, immutable `InventoryTransaction` audit trail, low-stock alerts, suppliers, and purchase order receiving
3. **Production, Artisans & Attendance**
   - Production plans from confirmed orders, task assignment, progress tracking, approval, and reassignment audit trail
   - Artisan profiles, skills, daily attendance (with duplicate prevention), and configurable wage calculation (`DAILY`, `HOURLY`, `PIECE_RATE`)
4. **Quality Control, Finance & Reports**
   - Quality inspections, defect tracking, and `FinishedGoods` stock release (only approved quantities) with dispatch validation
   - Financial dashboard (cash received vs. outstanding receivables), duplicate-payment-protected wage payouts, expenses, and financial ledger
   - 7 operational/financial reports with date filters and CSV export
5. **AI Intelligence & Predictive Analytics**
   - **Demand Forecasting:** Scikit-learn Ridge Regression on monthly aggregated orders
   - **Material Prediction:** BOM-based net requirement & purchase suggestions with configurable wastage %
   - **Production Optimization:** Workload-aware artisan assignment proposals with supervisor approval
   - **Order Delay Risk:** Explainable risk scoring (`LOW` / `MEDIUM` / `HIGH`)
   - **Gemini AI Assistant:** Natural-language Q&A grounded in authorized cluster data

---

## Running Each Service (PowerShell)

### 1. Backend (Node.js + Express + MongoDB)
```powershell
cd backend
Copy-Item .env.example .env
npm install
npm run dev
```
Runs at `http://localhost:5000`. Ensure MongoDB is running locally (`mongodb://localhost:27017/ruralerp`) or update `MONGODB_URI` in `backend/.env`.

### 2. Frontend (React + Vite)
```powershell
cd frontend
Copy-Item .env.example .env
npm install
npm run dev
```
Runs at `http://localhost:5173`.

### 3. AI Service (Python + FastAPI)
```powershell
cd ai-service
Copy-Item .env.example .env
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```
Runs at `http://localhost:8000` (API docs at `http://localhost:8000/docs`).
Add `GEMINI_API_KEY` to `ai-service/.env` to enable live Gemini responses.
