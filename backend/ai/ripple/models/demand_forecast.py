"""H3 Spatio-Temporal Demand Forecaster for Predictive Anchor Waves."""


def forecast_h3_demand(h3_cell: str, hour_of_day: int, day_of_week: int, historical_counts: dict) -> dict:
    """Predicts expected dish demand in an H3 Res-9 cell for proactive Ripple seeding."""
    base = historical_counts.get((h3_cell, hour_of_day), 2)
    weekend_boost = 1.35 if day_of_week in (4, 5, 6) else 1.0
    predicted_orders = round(base * weekend_boost, 1)
    return {
        "h3_cell": h3_cell,
        "hour": hour_of_day,
        "predicted_orders": predicted_orders,
        "should_seed_anchor": predicted_orders >= 2.5,
    }
