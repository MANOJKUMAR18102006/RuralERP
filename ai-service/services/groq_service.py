import os
import json
from pathlib import Path
from dotenv import load_dotenv


def ask_business_assistant(question: str, context: dict) -> dict:
    env_path = Path(__file__).resolve().parent.parent / ".env"
    load_dotenv(dotenv_path=env_path, override=True)
    api_key = os.getenv("GROQ_API_KEY", "").strip()

    system_context = (
        "You are RuralERP AI Business Assistant. Answer ONLY using the provided cluster business data. "
        "Be concise, cite exact numbers, dates, and order/material names from the data, and recommend practical actions. "
        "Do not invent any numbers.\n\n"
        f"Cluster Business Data:\n{json.dumps(context, default=str)}"
    )

    if api_key and api_key != "your_groq_api_key_here":
        try:
            from groq import Groq

            client = Groq(api_key=api_key)
            model_name = os.getenv("GROQ_MODEL", "").strip()
            if not model_name:
                models = client.models.list().data
                EXCLUDED = ("whisper", "guard", "canopylabs", "tts", "vision")
                chat_models = [
                    m.id for m in models
                    if not any(x in m.id.lower() for x in EXCLUDED)
                ]
                model_name = chat_models[0] if chat_models else "llama-3.1-8b-instant"

            completion = client.chat.completions.create(
                model=model_name,
                messages=[
                    {"role": "system", "content": system_context},
                    {"role": "user", "content": question},
                ],
                temperature=0.2,
            )
            return {
                "answer": completion.choices[0].message.content,
                "source": f"Groq API ({model_name} — Grounded in Cluster Data)",
            }
        except Exception as e:
            return {
                "answer": f"Groq API error: {str(e)}. Falling back to structured summary.",
                "source": "Fallback",
            }

    # Structured grounded fallback when GROQ_API_KEY is not configured
    inv = context.get("inventorySummary", {})
    fin = context.get("financeSummary", {})
    orders = context.get("activeOrders", [])
    return {
        "answer": (
            f"Based on your cluster's live data: You have {len(orders)} active order(s), "
            f"{inv.get('lowStockCount', 0)} low-stock material(s) out of {inv.get('totalMaterials', 0)}, "
            f"₹{fin.get('cashReceived', 0):,.0f} cash received, and ₹{fin.get('pendingWages', 0):,.0f} in pending artisan wages. "
            "(Configure GROQ_API_KEY in ai-service/.env for full natural-language Groq responses.)"
        ),
        "source": "Grounded Data Summary (No GROQ_API_KEY)",
    }
