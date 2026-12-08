import pandas as pd
import numpy as np
from sklearn.linear_model import Ridge
from sklearn.metrics import mean_absolute_error


def forecast_demand(orders: list, product_id: str | None = None, periods: int = 3) -> dict:
    if not orders:
        return {
            "insufficientData": True,
            "message": "No historical orders found for this cluster.",
            "historical": [],
            "forecast": [],
            "metrics": None,
        }

    rows = []
    for o in orders:
        order_date = o.get("orderDate") or o.get("createdAt")
        for item in o.get("items", []):
            pid = str(item.get("productId") or item.get("product", ""))
            if product_id and pid != product_id:
                continue
            rows.append({
                "date": pd.to_datetime(order_date, errors="coerce"),
                "quantity": float(item.get("quantity", 0)),
                "amount": float(item.get("subtotal", 0)),
            })

    if not rows:
        return {
            "insufficientData": True,
            "message": "No historical order items match the selected product.",
            "historical": [],
            "forecast": [],
            "metrics": None,
        }

    df = pd.DataFrame(rows).dropna(subset=["date"])
    df["month"] = df["date"].dt.to_period("M").astype(str)
    monthly = df.groupby("month", as_index=False)["quantity"].sum().sort_values("month")

    historical = [
        {"period": r["month"], "actual": round(float(r["quantity"]), 2)}
        for _, r in monthly.iterrows()
    ]

    if len(monthly) < 3:
        avg_val = float(monthly["quantity"].mean())
        last_period = pd.Period(monthly["month"].iloc[-1], freq="M")
        forecast = [
            {
                "period": str(last_period + i + 1),
                "predicted": round(avg_val, 2),
                "lower": round(max(0, avg_val * 0.8), 2),
                "upper": round(avg_val * 1.2, 2),
            }
            for i in range(periods)
        ]
        return {
            "insufficientData": True,
            "message": f"Only {len(monthly)} month(s) of data available. Using simple average baseline; at least 3 months required for ML forecasting.",
            "modelName": "Simple Average Baseline",
            "historical": historical,
            "forecast": forecast,
            "metrics": None,
        }

    X = np.arange(len(monthly)).reshape(-1, 1)
    y = monthly["quantity"].values

    model = Ridge(alpha=1.0)
    model.fit(X, y)
    preds_in = np.maximum(0, model.predict(X))
    baseline_pred = np.full_like(y, y.mean())

    mae_model = float(mean_absolute_error(y, preds_in))
    mae_baseline = float(mean_absolute_error(y, baseline_pred))
    std_err = float(np.std(y - preds_in)) if len(y) > 1 else 0.0

    last_period = pd.Period(monthly["month"].iloc[-1], freq="M")
    future_X = np.arange(len(monthly), len(monthly) + periods).reshape(-1, 1)
    future_y = np.maximum(0, model.predict(future_X))

    forecast = []
    for i, val in enumerate(future_y):
        v = round(float(val), 2)
        forecast.append({
            "period": str(last_period + i + 1),
            "predicted": v,
            "lower": round(max(0.0, v - 1.28 * std_err), 2),
            "upper": round(v + 1.28 * std_err, 2),
        })

    return {
        "insufficientData": False,
        "message": "Forecast generated using Ridge Regression on monthly aggregated orders.",
        "modelName": "Ridge Regression (Scikit-learn)",
        "historical": historical,
        "forecast": forecast,
        "metrics": {
            "modelMAE": round(mae_model, 2),
            "baselineMAE": round(mae_baseline, 2),
            "trainingMonths": int(len(monthly)),
        },
    }
