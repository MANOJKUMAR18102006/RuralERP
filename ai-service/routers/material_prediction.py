from fastapi import APIRouter, Depends
from pydantic import BaseModel
from utils.auth import verify_internal_key
from services.material_service import predict_materials

router = APIRouter(dependencies=[Depends(verify_internal_key)])


class MaterialRequest(BaseModel):
    orders: list
    products: list
    inventory: list
    wastagePct: float = 5.0


@router.post("/material-prediction")
def run_material_prediction(payload: MaterialRequest):
    return predict_materials(payload.orders, payload.products, payload.inventory, payload.wastagePct)
