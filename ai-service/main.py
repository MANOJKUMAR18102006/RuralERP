from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from routers import health

app = FastAPI(
    title="RuralERP AI Service",
    description="AI & Analytics Microservice for RuralERP (Demand Forecasting, Material Prediction, Optimization)",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(health.router, prefix="/api/ai", tags=["Health"])


@app.get("/")
def root():
    return {
        "service": "RuralERP AI Service",
        "status": "running",
        "version": "1.0.0",
    }
