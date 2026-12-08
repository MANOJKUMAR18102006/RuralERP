from fastapi import APIRouter, Depends
from pydantic import BaseModel
from typing import Optional
from utils.auth import verify_internal_key
from services.demand_service import forecast_demand

router = APIRouter(dependencies=[Depends(verify_internal_key)])


class DemandRequest(BaseModel):
    orders: list
    productId: Optional[str] = None
    periods: int = 3


@router.post("/demand-forecast")
def run_demand_forecast(payload: DemandRequest):
    return forecast_demand(payload.orders, payload.productId, payload.periods)
