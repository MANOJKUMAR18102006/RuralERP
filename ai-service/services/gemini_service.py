import os
import json


def ask_business_assistant(question: str, context: dict) -> dict:
    api_key = os.getenv("GEMINI_API_KEY", "").strip()

    system_context = (
        "You are RuralERP AI Business Assistant. Answer ONLY using the provided cluster business data. "
        "Be concise, cite exact numbers, dates, and order/material names from the data, and recommend practical actions. "
        "Do not invent any numbers.\n\n"
        f"Cluster Business Data:\n{json.dumps(context, default=str)}"
    )

    if api_key and api_key != "your_gemini_api_key_here":
        try:
            import google.generativeai as genai
            genai.configure(api_key=api_key)
            model = genai.GenerativeModel("gemini-2.0-flash")
            response = model.generate_content(f"{system_context}\n\nUser Question: {question}")
            return {
                "answer": response.text,
                "source": "Gemini API (Grounded in Cluster Data)",
            }
        except Exception as e:
            return {
                "answer": f"Gemini API error: {str(e)}. Falling back to structured summary.",
                "source": "Fallback",
            }

    # Structured grounded fallback when GEMINI_API_KEY is not configured
    inv = context.get("inventorySummary", {})
    fin = context.get("financeSummary", {})
    orders = context.get("activeOrders", [])
    return {
        "answer": (
            f"Based on your cluster's live data: You have {len(orders)} active order(s), "
            f"{inv.get('lowStockCount', 0)} low-stock material(s) out of {inv.get('totalMaterials', 0)}, "
            f"₹{fin.get('cashReceived', 0):,.0f} cash received, and ₹{fin.get('pendingWages', 0):,.0f} in pending artisan wages. "
            "(Configure GEMINI_API_KEY in ai-service/.env for full natural-language Gemini responses.)"
        ),
        "source": "Grounded Data Summary (No GEMINI_API_KEY)",
    }
