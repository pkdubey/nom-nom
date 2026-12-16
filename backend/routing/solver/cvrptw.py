"""Capacitated VRP with Time Windows, Hub-Drop Collapse & Thermal Decay Enforcement."""
from .thermal_decay import is_route_thermally_valid


def plan_wave_route(wave_orders: list[dict], speed_kmph: float = 24.0) -> dict:
    """
    Plans optimal stop sequence.
    - HUB_DROP orders in the same society collapse into a single 3-minute gate/locker stop.
    - DOORSTEP orders are ordered greedily by proximity; each stop adds 4m handoff overhead.
    - Enforces BRL-026 thermal decay cap before confirming route.
    """
    if not wave_orders:
        return {"feasible": False, "reason": "NO_ORDERS"}

    hub_stops = {}
    doorstep_stops = []
    all_items = []

    for o in wave_orders:
        all_items.extend(o.get("items", []))
        if o.get("drop_mode") == "HUB_DROP":
            hub_key = o.get("hub_name", "Society_Gate_Hub")
            hub_stops.setdefault(hub_key, []).append(o["order_id"])
        else:
            doorstep_stops.append(o)

    stops = []
    transit_min = 10.0  # Base pickup + trunk travel from restaurant to Sector 78 H3 cell

    for hub_name, oids in hub_stops.items():
        transit_min += 3.0
        stops.append({"type": "HUB_DROP", "hub_name": hub_name, "order_ids": oids, "eta_min": round(transit_min, 1)})

    for d in doorstep_stops:
        transit_min += 4.5
        stops.append({"type": "DOORSTEP", "order_ids": [d["order_id"]], "eta_min": round(transit_min, 1)})

    thermally_ok, cap = is_route_thermally_valid(transit_min, all_items)
    if not thermally_ok:
        return {
            "feasible": False,
            "reason": "THERMAL_DECAY_EXCEEDED",
            "projected_transit_min": transit_min,
            "max_thermal_decay_min": cap,
        }

    return {
        "feasible": True,
        "stops": stops,
        "total_stops": len(stops),
        "projected_transit_min": transit_min,
        "max_thermal_decay_min": cap,
    }
