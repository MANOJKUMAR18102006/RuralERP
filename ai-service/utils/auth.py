import os
from fastapi import Header, HTTPException


def verify_internal_key(x_internal_key: str = Header(default="")):
    expected = os.getenv("AI_INTERNAL_KEY", "ruralerp_internal_ai_key")
    if x_internal_key != expected:
        raise HTTPException(status_code=403, detail="Unauthorized internal AI service access.")
