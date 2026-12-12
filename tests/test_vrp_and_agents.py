import sys
import os
import unittest

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
sys.path.insert(0, os.path.join(ROOT, 'services', 'routing-vrp'))
sys.path.insert(0, os.path.join(ROOT, 'services', 'ai-ripple'))
sys.path.insert(0, os.path.join(ROOT, 'services', 'ai-agents'))

from solver.cvrptw import plan_wave_route
from solver.valhalla_client import is_corridor_compatible
from pipelines.anchor_nudge import score_anchor_nudge_candidates
from planner_agent import planner_agent, executor_agent


class TestNomNomPythonServices(unittest.TestCase):
    def test_thermal_decay_blocks_slow_fries_route(self):
        # Crispy Fries have 12-min thermal cap -> 19 min multi-stop route must be rejected (BRL-026)
        orders = [
            {"order_id": "o1", "drop_mode": "DOORSTEP", "items": [{"category": "CRISPY_FRIED"}]},
            {"order_id": "o2", "drop_mode": "DOORSTEP", "items": [{"category": "CRISPY_FRIED"}]},
        ]
        res = plan_wave_route(orders)
        self.assertFalse(res["feasible"])
        self.assertEqual(res["reason"], "THERMAL_DECAY_EXCEEDED")

    def test_hub_drop_collapses_stops_and_passes_biryani_sla(self):
        # 4 Hub-Drop Biryani orders collapse into 1 stop (13 mins <= 30 min Biryani cap)
        orders = [
            {"order_id": f"o{i}", "drop_mode": "HUB_DROP", "hub_name": "Sec78_Gate", "items": [{"category": "BIRYANI_CURRY"}]}
            for i in range(4)
        ]
        res = plan_wave_route(orders)
        self.assertTrue(res["feasible"])
        self.assertEqual(res["total_stops"], 1)
        self.assertLessEqual(res["projected_transit_min"], 30)

    def test_corridor_500m_detour_rule(self):
        # Two outlets ~250m apart -> compatible; ~2km apart -> incompatible (BRL-032)
        self.assertTrue(is_corridor_compatible((28.5670, 77.3880), (28.5690, 77.3885)))
        self.assertFalse(is_corridor_compatible((28.5670, 77.3880), (28.5870, 77.3880)))

    def test_ai_ripple_nudge_daily_cap(self):
        candidates = [
            {"user_id": "u1", "nudge_opt_in": True, "nudges_sent_today": 2, "cuisine_affinity": {"Biryani": 0.9}},
            {"user_id": "u2", "nudge_opt_in": True, "nudges_sent_today": 0, "cuisine_affinity": {"Biryani": 0.85}},
        ]
        picked = score_anchor_nudge_candidates("893da10b4c7ffff", "Biryani", candidates)
        self.assertEqual(len(picked), 1)
        self.assertEqual(picked[0]["user_id"], "u2")

    def test_agentic_ai_voice_to_wave_requires_human_upi_confirm(self):
        waves = [{"wave_id": "wv_1", "dish": "Jain Special Thali", "item_price_inr": 220, "is_veg": True, "is_jain": True, "estimated_saving_inr": 25}]
        plan = planner_agent("Join a Jain thali wave under ₹250", {"food_mode": "VEG", "dietary_tags": ["JAIN"]}, waves)
        self.assertEqual(plan["status"], "PLAN_READY")
        self.assertFalse(executor_agent(plan, user_confirmed_upi=False)["executed"])
        self.assertTrue(executor_agent(plan, user_confirmed_upi=True)["executed"])


if __name__ == "__main__":
    unittest.main(verbosity=2)
