"""Valhalla (OSM) Matrix & Corridor Detour Client (BRL-032)."""
import math


def haversine_meters(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    r = 6371000.0
    p1, p2 = math.radians(lat1), math.radians(lat2)
    dp = math.radians(lat2 - lat1)
    dl = math.radians(lon2 - lon1)
    a = math.sin(dp / 2) ** 2 + math.cos(p1) * math.cos(p2) * math.sin(dl / 2) ** 2
    return 2 * r * math.atan2(math.sqrt(a), math.sqrt(1 - a))


def is_corridor_compatible(outlet_a: tuple[float, float], outlet_b: tuple[float, float], max_detour_m: float = 500.0) -> bool:
    """BRL-032: Cross-restaurant corridor bundling allowed only if pickup detour <= 500m."""
    return haversine_meters(outlet_a[0], outlet_a[1], outlet_b[0], outlet_b[1]) <= max_detour_m
