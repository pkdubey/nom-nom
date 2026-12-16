"""Thermal Decay SLA & Food-Perishability Enforcement (BRL-026)."""

DEFAULT_DECAY_CAPS_MIN = {
    "CRISPY_FRIED": 12,
    "DOSA_CHAAT": 15,
    "DESSERT_COLD": 20,
    "BIRYANI_CURRY": 30,
}


def get_wave_decay_cap(items: list[dict]) -> int:
    """Returns the strictest (minimum) thermal decay limit across all items in a wave."""
    if not items:
        return 30
    return min(int(it.get("max_thermal_decay_min", DEFAULT_DECAY_CAPS_MIN.get(it.get("category", "BIRYANI_CURRY"), 30))) for it in items)


def is_route_thermally_valid(projected_transit_min: float, items: list[dict]) -> tuple[bool, int]:
    """Enforces BRL-026: route rejected if projected transit > strictest item decay cap."""
    cap = get_wave_decay_cap(items)
    return (projected_transit_min <= cap, cap)
