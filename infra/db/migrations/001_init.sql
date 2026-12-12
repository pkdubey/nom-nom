-- Nom Nom Control Plane Schema (PostgreSQL 16 + PostGIS)
CREATE EXTENSION IF NOT EXISTS postgis;

CREATE TABLE IF NOT EXISTS users (
    user_id UUID PRIMARY KEY,
    phone_hash VARCHAR(64) UNIQUE NOT NULL,
    food_mode VARCHAR(16) NOT NULL CHECK (food_mode IN ('VEG', 'NON_VEG', 'BOTH')),
    dietary_tags TEXT[] NOT NULL DEFAULT '{}',
    pure_veg_only BOOLEAN NOT NULL DEFAULT FALSE,
    consent_version VARCHAR(16) NOT NULL DEFAULT 'DPDP-2023-v1',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS meal_waves (
    wave_id UUID PRIMARY KEY,
    wave_type VARCHAR(20) NOT NULL CHECK (wave_type IN ('STANDARD','ANCHOR','CORRIDOR','SURPLUS')),
    h3_res9 VARCHAR(16) NOT NULL,
    tier_level SMALLINT NOT NULL DEFAULT 1,
    cutoff_at TIMESTAMPTZ NOT NULL,
    max_capacity SMALLINT NOT NULL DEFAULT 10,
    status VARCHAR(24) NOT NULL,
    temporal_workflow_id VARCHAR(128) UNIQUE NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_waves_h3_open ON meal_waves (h3_res9, status, cutoff_at);

CREATE TABLE IF NOT EXISTS orders (
    order_id UUID PRIMARY KEY,
    wave_id UUID REFERENCES meal_waves(wave_id),
    user_id UUID NOT NULL REFERENCES users(user_id),
    outlet_id UUID NOT NULL,
    drop_mode VARCHAR(16) NOT NULL CHECK (drop_mode IN ('DOORSTEP', 'HUB_DROP')),
    subtotal NUMERIC(10,2) NOT NULL,
    delivery_fee NUMERIC(10,2) NOT NULL,
    tier_discount NUMERIC(10,2) NOT NULL DEFAULT 0.00,
    final_payable NUMERIC(10,2) NOT NULL,
    idempotency_key VARCHAR(128) UNIQUE NOT NULL,
    status VARCHAR(24) NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS merchant_pricing_plans (
    plan_id UUID PRIMARY KEY,
    outlet_id UUID NOT NULL,
    onboarding_fee NUMERIC(10,2) NOT NULL DEFAULT 0.00,
    per_order_rate NUMERIC(10,2) NOT NULL DEFAULT 20.00, -- Configurable; never hard-coded
    effective_from TIMESTAMPTZ NOT NULL,
    effective_to TIMESTAMPTZ,
    approved_by UUID NOT NULL,
    version INT NOT NULL
);
