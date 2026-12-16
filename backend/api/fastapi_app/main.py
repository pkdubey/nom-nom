"""
Nom Nom Production Commerce & Billing API (Python FastAPI + PostgreSQL 16/PostGIS + Redis).
Mirrors the OpenAPI 3.1 contract in packages/contracts/openapi.yaml for both
In-House Web Portals and the External Kotlin/Swift Mobile Team.
"""
from __future__ import annotations
from datetime import datetime, timezone
from pathlib import Path
import sys
from typing import Any, Dict, List
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel

_REPO_ROOT = Path(__file__).resolve().parents[3]
for _sub in ("backend/ai/agents", "backend/ai/ripple/embeddings", "backend/ai/ripple/models", "backend/ai/ripple/pipelines"):
    _p = str(_REPO_ROOT / _sub)
    if _p not in sys.path:
        sys.path.insert(0, _p)

from planner_agent import planner_agent, executor_agent  # noqa: E402
from mcp_server import list_mcp_tools, call_mcp_tool  # noqa: E402
from dish_cluster import get_dish_cluster  # noqa: E402
from demand_forecast import forecast_h3_demand  # noqa: E402
from anchor_nudge import score_anchor_nudge_candidates  # noqa: E402
from .schemas import (
    DietaryPreferenceIn,
    FeastCartCheckoutIn,
    MealPassSubscribeIn,
    PricingPlanIn,
    ThermalReadingIn,
)

app = FastAPI(
    title="Nom Nom Hyperlocal Meal Wave API",
    version="10.0.0",
    docs_url="/docs",
    openapi_url="/openapi.json",
)

# Production uses PostgreSQL 16 (asyncpg + SQLAlchemy 2.0) & Redis Cluster;
# lightweight in-memory stores keep this module import-safe and testable standalone.
_PREFERENCES: Dict[str, dict] = {}
_MEAL_PASSES: List[dict] = []
_PRICING_PLANS: Dict[str, dict] = {}


@app.get("/health")
async def health() -> dict:
    return {"status": "ok", "service": "nom-nom-fastapi", "version": "10.0.0"}


@app.put("/v1/preferences")
async def set_preferences(payload: DietaryPreferenceIn) -> dict:
    _PREFERENCES[payload.user_id] = payload.model_dump()
    return {"updated": True, "preference": _PREFERENCES[payload.user_id]}


@app.post("/v1/feast-cart/checkout", status_code=201)
async def feast_cart_checkout(payload: FeastCartCheckoutIn) -> dict:
    distinct_outlets = {item.outlet_id for item in payload.items}
    if len(distinct_outlets) > 3:
        raise HTTPException(status_code=400, detail="Feast Cart supports up to 3 corridor outlets")
    delivery_fee = 0.0 if payload.drop_mode == "HUB_DROP" else 20.0
    packaging_fee = 0.0 if payload.steel_tiffin_opt_in else 10.0
    return {
        "status": "ConfirmedInWave",
        "outlets_count": len(distinct_outlets),
        "delivery_fee_inr": delivery_fee,
        "packaging_fee_inr": packaging_fee,
        "steel_tiffin_opt_in": payload.steel_tiffin_opt_in,
        "idempotency_key": payload.idempotency_key,
    }


@app.post("/v1/mealpass/subscribe", status_code=201)
async def subscribe_mealpass(payload: MealPassSubscribeIn) -> dict:
    price = 179.0 if payload.plan_type == "WEEKDAY_COMBO" else 99.0
    sub = {
        **payload.model_dump(),
        "drop_mode": "HUB_DROP",
        "delivery_fee_inr": 0.0,
        "price_per_meal_inr": price,
        "status": "ACTIVE",
        "created_at": datetime.now(timezone.utc).isoformat(),
    }
    _MEAL_PASSES.append(sub)
    return sub


@app.post("/v1/iot/thermal-reading")
async def iot_thermal_reading(payload: ThermalReadingIn) -> dict:
    thermal_alert = payload.temp_celsius < 55.0
    return {
        "route_id": payload.route_id,
        "temp_celsius": payload.temp_celsius,
        "thermal_alert": thermal_alert,
        "auto_refund_triggered": thermal_alert,
    }


@app.post("/v1/admin/pricing-plans", status_code=201)
async def create_pricing_plan(payload: PricingPlanIn) -> dict:
    prev = _PRICING_PLANS.get(payload.outlet_id, {"version": 0})
    plan = {**payload.model_dump(), "version": prev["version"] + 1}
    _PRICING_PLANS[payload.outlet_id] = plan
    return plan


class VoiceOrderPlanIn(BaseModel):
    voice_prompt: str
    user_profile: Dict[str, Any]
    active_waves: List[Dict[str, Any]] = []


class VoiceOrderExecuteIn(BaseModel):
    plan: Dict[str, Any]
    user_confirmed_upi: bool = False


class McpCallIn(BaseModel):
    name: str
    args: Dict[str, Any] = {}


class AnchorNudgeScoreIn(BaseModel):
    h3_cell: str
    cuisine: str
    candidates: List[Dict[str, Any]]
    daily_cap: int = 2


@app.post("/v1/ai/voice-order")
async def ai_voice_order_plan(payload: VoiceOrderPlanIn) -> dict:
    return planner_agent(payload.voice_prompt, payload.user_profile, payload.active_waves)


@app.post("/v1/ai/voice-order/execute")
async def ai_voice_order_execute(payload: VoiceOrderExecuteIn) -> dict:
    return executor_agent(payload.plan, payload.user_confirmed_upi)


@app.get("/v1/ai/demand-forecast")
async def ai_demand_forecast(h3_cell: str = "8960145a23fffff", hour: int = 20, day_of_week: int = 5) -> dict:
    return forecast_h3_demand(h3_cell, hour, day_of_week, {(h3_cell, hour): 3})


@app.get("/v1/ai/dish-cluster")
async def ai_dish_cluster(dish: str = "") -> dict:
    return {"dish": dish, "cluster": get_dish_cluster(dish)}


@app.post("/v1/ai/anchor-nudges/score")
async def ai_anchor_nudges_score(payload: AnchorNudgeScoreIn) -> dict:
    return {"selected": score_anchor_nudge_candidates(payload.h3_cell, payload.cuisine, payload.candidates, payload.daily_cap)}


@app.get("/v1/ai/mcp/tools")
async def ai_mcp_tools() -> dict:
    return {"tools": list_mcp_tools()}


@app.post("/v1/ai/mcp/call")
async def ai_mcp_call(payload: McpCallIn) -> dict:
    try:
        return {"result": call_mcp_tool(payload.name, payload.args)}
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
