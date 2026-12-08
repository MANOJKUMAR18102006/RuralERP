from dotenv import load_dotenv
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from routers import (
    health,
    demand_forecast,
    material_prediction,
    production_optimizer,
    delay_prediction,
    assistant,
)

load_dotenv()

app = FastAPI(
    title="RuralERP AI Service",
    description="AI & Analytics Microservice for RuralERP (Demand Forecasting, Material Prediction, Optimization, Delay Risk, Gemini Assistant)",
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
app.include_router(demand_forecast.router, prefix="/api/ai", tags=["Demand Forecast"])
app.include_router(material_prediction.router, prefix="/api/ai", tags=["Material Prediction"])
app.include_router(production_optimizer.router, prefix="/api/ai", tags=["Production Optimization"])
app.include_router(delay_prediction.router, prefix="/api/ai", tags=["Delay Prediction"])
app.include_router(assistant.router, prefix="/api/ai", tags=["AI Assistant"])


@app.get("/")
def root():
    return {
        "service": "RuralERP AI Service",
        "status": "running",
        "version": "1.0.0",
    }
