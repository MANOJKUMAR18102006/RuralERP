from fastapi import APIRouter, Depends
from pydantic import BaseModel
from utils.auth import verify_internal_key
from services.delay_service import predict_order_delays

router = APIRouter(dependencies=[Depends(verify_internal_key)])


class DelayRequest(BaseModel):
    orders: list
    plans: list
    materialShortages: dict = {}


@router.post("/delay-prediction")
def run_delay_prediction(payload: DelayRequest):
    return predict_order_delays(payload.orders, payload.plans, payload.materialShortages)
