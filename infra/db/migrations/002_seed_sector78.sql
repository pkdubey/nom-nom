-- Seed Sector 78 Noida Pilot Data & Configurable ₹20/Order Pricing Plan
INSERT INTO merchant_pricing_plans (plan_id, outlet_id, onboarding_fee, per_order_rate, effective_from, approved_by, version)
VALUES ('11111111-1111-1111-1111-111111111111', '22222222-2222-2222-2222-222222222222', 999.00, 20.00, NOW(), '99999999-9999-9999-9999-999999999999', 1)
ON CONFLICT DO NOTHING;
