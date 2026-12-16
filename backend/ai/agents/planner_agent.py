"""Agentic AI Voice-to-Wave Planner & Executor Agents (LangGraph / MCP style)."""
import re


def planner_agent(voice_prompt: str, user_profile: dict, active_waves: list[dict]) -> dict:
    """Parses natural language craving, enforces Dietary Shield, and finds best matching Wave."""
    prompt_l = voice_prompt.lower()
    budget_match = re.search(r"(?:under|below|<|₹|rs\.?)\s*(\d+)", prompt_l)
    max_budget = float(budget_match.group(1)) if budget_match else 500.0
    wants_jain = "jain" in prompt_l or "JAIN" in user_profile.get("dietary_tags", [])
    food_mode = "VEG" if (wants_jain or user_profile.get("food_mode") == "VEG") else user_profile.get("food_mode", "BOTH")

    candidates = []
    for w in active_waves:
        if w.get("item_price_inr", 9999) > max_budget:
            continue
        if food_mode == "VEG" and not w.get("is_veg", False):
            continue
        if wants_jain and not w.get("is_jain", False):
            continue
        candidates.append(w)

    if not candidates:
        return {"status": "NO_MATCH_PROPOSE_ANCHOR", "food_mode": food_mode, "max_budget": max_budget}

    best = sorted(candidates, key=lambda x: x.get("estimated_saving_inr", 0), reverse=True)[0]
    return {
        "status": "PLAN_READY",
        "selected_wave_id": best["wave_id"],
        "dish": best["dish"],
        "price_inr": best["item_price_inr"],
        "requires_human_upi_confirm": True,
    }


def executor_agent(plan: dict, user_confirmed_upi: bool) -> dict:
    """Executes checkout only after explicit human-in-the-loop UPI confirmation (BRL-004)."""
    if plan.get("status") != "PLAN_READY":
        return {"executed": False, "reason": plan.get("status")}
    if not user_confirmed_upi:
        return {"executed": False, "reason": "AWAITING_HUMAN_UPI_CONFIRMATION"}
    return {
        "executed": True,
        "wave_id": plan["selected_wave_id"],
        "payment_method": "UPI_INTENT",
        "status": "JOINED_AND_PAID",
    }
