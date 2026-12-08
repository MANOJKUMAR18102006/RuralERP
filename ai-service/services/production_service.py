def optimize_production(plans: list, artisans: list, tasks: list) -> dict:
    # Count active tasks per artisan
    workload = {}
    for t in tasks:
        if t.get("status") in ("ASSIGNED", "IN_PROGRESS"):
            aid = str(t.get("artisanId") or t.get("artisan", ""))
            workload[aid] = workload.get(aid, 0) + 1

    available_artisans = [
        a for a in artisans if a.get("availability") in ("AVAILABLE", "BUSY")
    ]

    proposals = []
    for plan in plans:
        if plan.get("status") not in ("PLANNED", "IN_PROGRESS"):
            continue
        remaining = max(0, int(plan.get("requiredQuantity", 0)) - int(plan.get("completedQuantity", 0)))
        if remaining <= 0:
            continue

        # Rank artisans by lowest current workload and availability
        ranked = sorted(
            available_artisans,
            key=lambda a: (
                0 if a.get("availability") == "AVAILABLE" else 1,
                workload.get(str(a.get("_id")), 0),
                -int(a.get("experienceYears", 0)),
            ),
        )

        if not ranked:
            continue

        best = ranked[0]
        aid = str(best.get("_id"))
        proposals.append({
            "productionPlanId": str(plan.get("_id")),
            "planNumber": plan.get("planNumber", ""),
            "productName": plan.get("productName", ""),
            "recommendedArtisanId": aid,
            "recommendedArtisanName": best.get("name", ""),
            "specialization": best.get("specialization", ""),
            "currentActiveTasks": workload.get(aid, 0),
            "suggestedQuantity": remaining,
            "deadline": plan.get("expectedCompletionDate"),
            "wagePerUnit": float(best.get("wageRate", 0)),
            "reason": f"Lowest active workload ({workload.get(aid, 0)} tasks) and {best.get('availability', 'AVAILABLE')} status.",
        })
        workload[aid] = workload.get(aid, 0) + 1

    return {
        "proposalsCount": len(proposals),
        "proposals": proposals,
    }
