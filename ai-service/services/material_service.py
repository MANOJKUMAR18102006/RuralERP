def predict_materials(orders: list, products: list, inventory: list, wastage_pct: float = 5.0) -> dict:
    product_map = {str(p.get("_id")): p for p in products}
    inv_map = {str(m.get("_id")): m for m in inventory}

    gross_needs = {}
    for order in orders:
        if order.get("status") not in ("CONFIRMED", "IN_PRODUCTION", "PENDING"):
            continue
        for item in order.get("items", []):
            pid = str(item.get("productId") or item.get("product", ""))
            qty = float(item.get("quantity", 0))
            prod = product_map.get(pid)
            if not prod:
                continue
            for rm in prod.get("requiredMaterials", []):
                mid = str(rm.get("materialId") or rm.get("material", ""))
                per_unit = float(rm.get("quantityPerUnit", 0))
                gross_needs[mid] = gross_needs.get(mid, 0.0) + (qty * per_unit)

    recommendations = []
    for mid, gross in gross_needs.items():
        mat = inv_map.get(mid, {})
        gross_with_wastage = round(gross * (1.0 + wastage_pct / 100.0), 2)
        available = float(mat.get("availableQuantity", 0))
        shortage = round(max(0.0, gross_with_wastage - available), 2)
        recommendations.append({
            "materialId": mid,
            "materialName": mat.get("materialName", "Unknown Material"),
            "materialCode": mat.get("materialCode", ""),
            "unit": mat.get("unit", "kg"),
            "grossRequirement": round(gross, 2),
            "withWastage": gross_with_wastage,
            "availableStock": available,
            "expectedShortage": shortage,
            "suggestedPurchaseQty": shortage,
            "estimatedCost": round(shortage * float(mat.get("unitPurchaseCost", 0)), 2),
        })

    recommendations.sort(key=lambda x: x["expectedShortage"], reverse=True)
    return {
        "wastagePercentage": wastage_pct,
        "totalMaterialsAnalyzed": len(recommendations),
        "shortageCount": sum(1 for r in recommendations if r["expectedShortage"] > 0),
        "recommendations": recommendations,
    }
