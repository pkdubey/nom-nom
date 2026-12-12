"""Semantic Dish Clustering for Batch & Corridor Compatibility."""

DISH_CLUSTERS = {
    "biryani": ["chicken biryani", "mutton biryani", "paneer dum biryani", "hyderabadi biryani"],
    "thali": ["jain special thali", "north indian thali", "deluxe veg thali"],
    "fries_snacks": ["crispy masala fries", "peri peri fries", "samosa"],
}


def get_dish_cluster(dish_name: str) -> str:
    d = dish_name.lower().strip()
    for cluster, terms in DISH_CLUSTERS.items():
        if any(t in d or d in t for t in terms):
            return cluster
    return "general"
