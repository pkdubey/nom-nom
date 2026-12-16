"""Pydantic v2 contracts matching packages/contracts/openapi.yaml."""
from __future__ import annotations
from typing import List, Literal, Optional
from pydantic import BaseModel, Field


class DietaryPreferenceIn(BaseModel):
    user_id: str
    food_mode: Literal["VEG", "NON_VEG", "BOTH"]
    dietary_tags: List[str] = Field(default_factory=list)
    pure_veg_only: bool = False


class FeastCartItemIn(BaseModel):
    outlet_id: str
    item_id: str
    qty: int = Field(default=1, ge=1)


class FeastCartCheckoutIn(BaseModel):
    user_id: str
    items: List[FeastCartItemIn] = Field(min_length=1)
    drop_mode: Literal["HUB_DROP", "DOORSTEP"] = "HUB_DROP"
    steel_tiffin_opt_in: bool = False
    idempotency_key: str


class MealPassSubscribeIn(BaseModel):
    user_id: str
    plan_type: Literal["WEEKDAY_LUNCH", "WEEKDAY_COMBO"] = "WEEKDAY_LUNCH"
    slot_time: str = "13:05"
    outlet_id: str = "out_satvik_78"


class ThermalReadingIn(BaseModel):
    route_id: str
    temp_celsius: float


class PricingPlanIn(BaseModel):
    outlet_id: str
    onboarding_fee: float = 999.0
    per_order_rate: float = 20.0
    approved_by: str
