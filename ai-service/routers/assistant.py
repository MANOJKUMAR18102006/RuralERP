from fastapi import APIRouter, Depends
from pydantic import BaseModel
from utils.auth import verify_internal_key
from services.gemini_service import ask_business_assistant

router = APIRouter(dependencies=[Depends(verify_internal_key)])


class AssistantRequest(BaseModel):
    question: str
    context: dict


@router.post("/assistant")
def run_assistant(payload: AssistantRequest):
    return ask_business_assistant(payload.question, payload.context)
