from fastapi import APIRouter, Depends
from pydantic import BaseModel
from utils.auth import verify_internal_key
from services.production_service import optimize_production

router = APIRouter(dependencies=[Depends(verify_internal_key)])


class OptimizationRequest(BaseModel):
    plans: list
    artisans: list
    tasks: list


@router.post("/production-optimization")
def run_production_optimization(payload: OptimizationRequest):
    return optimize_production(payload.plans, payload.artisans, payload.tasks)
