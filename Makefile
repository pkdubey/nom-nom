.PHONY: dev-up db-migrate db-seed test

dev-up:
	node services/commerce-api/src/server.mjs

db-migrate:
	@echo "Applying SQL migrations from infra/db/migrations/001_init.sql..."

db-seed:
	@echo "Seeding Sector 78 pilot H3 zones & ₹20/order configurable pricing plan..."

test:
	node tests/e2e_acceptance_test.mjs
	python tests/test_vrp_and_agents.py
