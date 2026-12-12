"""AI Ripple Engine: H3 Spatio-Temporal Demand Forecasting & Anchor Nudges (BRL-028)."""


def score_anchor_nudge_candidates(h3_cell: str, cuisine: str, candidates: list[dict], daily_cap: int = 2) -> list[dict]:
    """Selects opted-in neighbours with affinity >= 0.65 who haven't hit the daily nudge cap (BRL-028)."""
    selected = []
    for c in candidates:
        if not c.get("nudge_opt_in", True):
            continue
        if c.get("nudges_sent_today", 0) >= daily_cap:
            continue
        affinity = float(c.get("cuisine_affinity", {}).get(cuisine, 0.0))
        if affinity >= 0.65:
            selected.append({"user_id": c["user_id"], "h3_cell": h3_cell, "affinity": affinity})
    return sorted(selected, key=lambda x: x["affinity"], reverse=True)
