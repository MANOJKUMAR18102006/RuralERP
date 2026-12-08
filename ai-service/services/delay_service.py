from datetime import datetime, timezone


def predict_order_delays(orders: list, plans: list, material_shortages: dict) -> dict:
    plan_by_order = {}
    for p in plans:
        oid = str(p.get("orderId") or p.get("order", ""))
        plan_by_order[oid] = p

    now = datetime.now(timezone.utc)
    predictions = []

    for o in orders:
        if o.get("status") in ("DELIVERED", "CANCELLED"):
            continue

        oid = str(o.get("_id"))
        deadline_str = o.get("deliveryDeadline")
        try:
            deadline = datetime.fromisoformat(str(deadline_str).replace("Z", "+00:00"))
            if deadline.tzinfo is None:
                deadline = deadline.replace(tzinfo=timezone.utc)
            days_left = (deadline - now).days
        except Exception:
            days_left = 7

        plan = plan_by_order.get(oid)
        progress = 0.0
        if plan and plan.get("requiredQuantity", 0) > 0:
            progress = float(plan.get("completedQuantity", 0)) / float(plan["requiredQuantity"])

        factors = []
        score = 15

        if days_left < 0:
            score += 55
            factors.append(f"Overdue by {abs(days_left)} day(s)")
        elif days_left <= 3:
            score += 35
            factors.append(f"Only {days_left} day(s) remaining")
        elif days_left <= 7:
            score += 15
            factors.append(f"{days_left} days remaining")

        if progress < 0.3 and days_left <= 5:
            score += 25
            factors.append(f"Low production progress ({round(progress * 100)}%)")

        if not plan and o.get("status") in ("PENDING", "CONFIRMED"):
            score += 20
            factors.append("No production plan created yet")

        if material_shortages.get("shortageCount", 0) > 0:
            score += 15
            factors.append("Cluster has raw material shortages")

        score = min(100, score)
        risk_level = "HIGH" if score >= 65 else "MEDIUM" if score >= 35 else "LOW"

        actions = []
        if not plan:
            actions.append("Create a production plan immediately")
        if days_left <= 3 and progress < 0.8:
            actions.append("Assign additional artisans or prioritize batch")
        if material_shortages.get("shortageCount", 0) > 0:
            actions.append("Expedite raw material purchase orders")
        if not actions:
            actions.append("Continue monitoring current schedule")

        predictions.append({
            "orderId": oid,
            "orderNumber": o.get("orderNumber", ""),
            "customerName": o.get("customerName", ""),
            "daysRemaining": days_left,
            "progressPct": round(progress * 100, 1),
            "riskScore": score,
            "riskLevel": risk_level,
            "contributingFactors": factors if factors else ["On track"],
            "recommendedActions": actions,
        })

    predictions.sort(key=lambda x: x["riskScore"], reverse=True)
    return {
        "modelType": "RULE_BASED_BASELINE",
        "note": "Explainable rule-based baseline used (insufficient historical completed/delayed order labels for ML training).",
        "predictions": predictions,
    }
