# RuralERP

**Tagline:** *Empowering Rural Artisans Through Intelligent Manufacturing.*

RuralERP is a modern, scalable, AI-powered Rural Manufacturing ERP platform designed for village-level manufacturing businesses, artisan groups, rural industries, and small-scale manufacturing clusters.

---

## Project Structure

```
RuralERP/
├── frontend/          # React + Vite + Tailwind CSS + Recharts + Lucide
├── backend/           # Node.js + Express + MongoDB + Mongoose + JWT
├── ai-service/        # Python + FastAPI + Pandas + Scikit-learn + Gemini API
├── docs/              # Architecture & phase documentation
└── uploads/           # Uploaded assets & documents
```

---

## Running Each Service

### 1. Frontend (React + Vite)
```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```
Runs at `http://localhost:5173`.

### 2. Backend (Node.js + Express)
```bash
cd backend
cp .env.example .env
npm install
npm run dev
```
Runs at `http://localhost:5000`.

### 3. AI Service (Python + FastAPI)
```bash
cd ai-service
cp .env.example .env
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```
Runs at `http://localhost:8000`.

---

## Phase 1 Scope
- Complete monorepo folder structure
- Functional React frontend with collapsible sidebar, top navbar, search, notifications, and profile dropdown
- Executive manufacturing dashboard with 6 KPI cards, 3 Recharts visualizations, recent orders table, production activities, low-stock alerts, upcoming deadlines, and artisan performance
- Placeholder pages and routing for all 13 ERP modules
- Authentication screens (Login, Register) and `AuthContext` / `ProtectedRoute` preparation
- Express backend & FastAPI AI service skeletons
