# NOM NOM — Community-Powered Hyperlocal Food Commerce Platform

[![Node.js](https://img.shields.io/badge/Node.js-v22%2B-339933?logo=node.js&logoColor=white)](https://nodejs.org/)
[![Python](https://img.shields.io/badge/Python-FastAPI%20%7C%203.10%2B-3776AB?logo=python&logoColor=white)](https://fastapi.tiangolo.com/)
[![React](https://img.shields.io/badge/Web-React%20%2F%20Next.js%2015-61DAFB?logo=react&logoColor=black)](https://react.dev/)
[![PostgreSQL](https://img.shields.io/badge/Database-PostgreSQL%2016%20%2B%20PostGIS-4169E1?logo=postgresql&logoColor=white)](https://www.postgresql.org/)
[![Mobile API](https://img.shields.io/badge/Mobile%20Apps-External%20Kotlin%20%26%20Swift%20Team%20(OpenAPI%203.1)-7F52FF)](#11-core-api--event-contracts)
[![Architecture](https://img.shields.io/badge/Architecture-Temporal.io%20%7C%20TigerBeetle%20%7C%20Uber%20H3-FF4D00)](#7-system--solution-architecture)
[![Compliance](https://img.shields.io/badge/Compliance-DPDP%202023%20%7C%20ONDC%20Ready-10B981)](#12-security-dpdp-2023-compliance--slas)
[![Global Features](https://img.shields.io/badge/Global%20Features-Live%20ETA%20%7C%20Allergens%20%7C%20Ghost%20Kitchen%20%7C%20Carbon%20Tracker-6366F1)](#14-worldwide-feature-additions)

> **Order together. Unlock kitchen batch savings. Pay fairly. Zero wasted trips.**  
> *Preference-Led Discovery • Uber H3 Spatial Matching • Temporal.io Durable Sagas • TigerBeetle Ledger • Corridor & Smart-Locker Fulfilment*

---

## Engineering Scope & Ownership

| Scope | Ownership | Deliverables |
| :--- | :--- | :--- |
| **Web Applications (In-House)** | Core Web Team | **Customer Web** (`/`), **Restaurant KDS** (`/restaurant`), **Delivery Partner Web** (`/rider`), **Enterprise RBAC Admin** (`/admin`) |
| **Backend & APIs (In-House)** | Core Backend Team | Commerce API, H3 Wave Matching, OR-Tools VRP & Thermal Solver, Temporal Sagas, Double-Entry Ledger, OpenAPI 3.1 + WebSockets |
| **Native Mobile Apps (External)** | Dedicated Mobile Team | **Android (Kotlin + Jetpack Compose)** & **iOS (Swift + SwiftUI)** built in separate repos consuming `backend/shared/contracts/openapi.yaml` |

---

## Live Portals & Local Demo Server

Start the zero-dependency local full-stack server:
```bash
node backend/api/src/server.mjs
```

| Portal | URL | Access / Demo Credentials |
| :--- | :--- | :--- |
| **Customer Web App** | `http://localhost:4000/` | Mobile OTP (`1234`) or 1-Click Demo Login |
| **Restaurant Partner & KDS** | `http://localhost:4000/restaurant` | Outlet Login (`out_paradise_78`, `out_satvik_78`) |
| **Delivery Partner Portal** | `http://localhost:4000/rider` | Rider ID (`rider_ravi_78`) |
| **Enterprise RBAC Admin** | `http://localhost:4000/admin` | `super_admin`, `ops_admin`, `admin_finops`, `support_admin`, `config_admin` (`PIN: 1234`) |
| **Mobile API Contract Preview** | `http://localhost:4000/mobile-preview` | Interactive `/v1/*` API & UI reference for the external Kotlin/Swift mobile team |

---

## Table of Contents

1. [Executive Summary & Competitive Moat](#1-executive-summary--competitive-moat)
2. [Core Differentiators (16 Capabilities)](#2-core-differentiators-16-capabilities)
3. [Core Business Logic & Domain Rules](#3-core-business-logic--domain-rules)
4. [Portal Capabilities (Customer, KDS, Rider, Admin)](#4-portal-capabilities-customer-kds-rider-admin)
5. [Business & Functional Requirements](#5-business--functional-requirements)
6. [Production Technology Stack](#6-production-technology-stack)
7. [System & Solution Architecture](#7-system--solution-architecture)
8. [Monorepo Project Structure](#8-monorepo-project-structure)
9. [Quickstart, Testing & GitHub Workflow](#9-quickstart-testing--github-workflow)
10. [Data Model & Production SQL Schema](#10-data-model--production-sql-schema)
11. [Core API & Event Contracts](#11-core-api--event-contracts)
12. [Security, DPDP 2023 Compliance & SLAs](#12-security-dpdp-2023-compliance--slas)
13. [Unit Economics, Roadmap & Acceptance Criteria](#13-unit-economics-roadmap--acceptance-criteria)
14. [Worldwide Feature Additions](#14-worldwide-feature-additions)

---

## 1. Executive Summary & Competitive Moat

**Nom Nom** (`NM-BRD-001`) is a community-powered, predictive hyperlocal food commerce platform built for dense urban micro-markets (gated societies, hostels, and tech parks). Unlike legacy 1-to-1 delivery apps that treat neighbouring orders as isolated trips with 25–35% restaurant commissions, inflated menu prices, and cold multi-drop food, Nom Nom aggregates compatible local demand into **Meal Waves**:

1. **Dietary Identity First:** Mandatory first-login preference (`Veg`, `Non-Veg`, `Both` + `Pure Veg Kitchen`, `Jain`, `Halal`, `Vegan`) filters discovery and enforces cross-contamination protection.
2. **Real-Time & Predictive Waves:** Uber H3 spatial matching detects compatible neighbour demand—or seeds an **Anchor Wave**—via an opt-in **Meal Wave Invitation** showing live counts, cutoff timers, and unlocked tier savings.
3. **Individual Ownership, Consolidated Fulfilment:** Every customer keeps an independent cart, UPI/card payment, refund, and invoice, while the kitchen receives **one consolidated batch ticket** and the rider executes a **thermal-safe corridor or ₹0 society-gate hub-drop route**.
4. **True-Menu Price Parity:** Instead of 25–35% commissions, restaurants pay a transparent, admin-configurable usage rental (illustrative **₹20 per fulfilled order**), eliminating 25–40% menu inflation.

### Competitive Moat Matrix

| Capability | Legacy Apps (Swiggy / Zomato) | **Nom Nom Platform** |
| :--- | :--- | :--- |
| **Menu Pricing** | Inflated 25–40% due to 25–35% commissions | **Dine-In Price Parity** (`₹20/order` flat configurable rental) |
| **Delivery Fee** | ₹40–₹75 per isolated neighbour order | **₹0** via Society Gate Hub Drop / Shared Wave Split |
| **Group Buying** | Manual shared cart; 1 person pays entire bill | **Individual UPI carts** + **Retroactive Tier 2/3 Cashback** |
| **Multi-Restaurant Cart** | Impossible in 1 cart (3× delivery fees) | **500m Corridor Feast Cart** (up to 3 outlets, 1 rider, 1 fee) |
| **Food Warmth SLA** | Blind batching; cold fries & soggy dosas | **Food-Decay VRP Caps + IoT 66°C Crate Telemetry** |
| **Dietary Trust** | Basic Veg/Non-Veg toggle only | **Pure Veg Kitchen Shield** (auto-suspended on violation) |
| **Failure Refunds** | Slow chatbot escalation | **Temporal Saga + IoT 60-Sec Auto-Refund** |
| **Live Order Tracking** | Basic status updates | **Real-time Rider GPS + Phase-wise ETA** (`/v1/orders/:id/track`) |
| **Allergen Info** | None / basic labels | **Per-item Allergen Tags + Calorie/Macro Nutrition** |
| **Ghost Kitchen** | Not supported | **GHOST_KITCHEN / CLOUD_KITCHEN outlet type** |
| **Surge Pricing** | Opaque surge | **Transparent Peak-Hour Dynamic Fee** (Hub Drop always ₹0) |
| **Carbon Tracking** | None | **CO₂ Saved per Wave/Hub-Drop + Eco Badge** |
| **Accessibility** | Minimal | **Screen Reader, High Contrast, Large Font preferences** |
| **i18n / Locale** | English only | **Multi-language locale + timezone per user** |

---

## 2. Core Differentiators (16 Capabilities)

### Pillar A — Community & Predictive Demand
1. **Predictive "Ripple" & AI-Seeded Anchor Waves:** First searcher in an H3 cell becomes a **Wave Anchor**; LightGBM demand models notify opted-in neighbours (capped at 2 nudges/day) to seed the wave.
2. **Dynamic Reverse-Auction Wave Tiers:**
   - **Tier 1 (2–3 orders):** Shared delivery fee (save ₹20–₹30).
   - **Tier 2 (4–6 orders):** Unlocks **5–8% Kitchen Batch Discount** for *all* participants.
   - **Tier 3 (7+ orders):** Unlocks **10–15% Discount** or free add-on.
3. **WhatsApp-Native 1-Tap Wave Joining:** Join active neighbourhood waves and pay via **WhatsApp Business Flows + UPI Intent** without opening a web/app session.
4. **MealPass & Tiffin Subscriptions:** Automated recurring weekday lunch/dinner waves for hostels, PGs, and corporate towers via `₹0` Gate Hub Drop.

### Pillar B — Logistics, Thermal SLA & Sustainability
5. **Cross-Restaurant Corridor Waves:** Bundles orders from outlets within a **500m / 3-min detour corridor** along the rider's vector to the same H3 drop cell.
6. **Multi-Restaurant Feast Cart:** 1 checkout across up to 3 corridor outlets with 1 rider and 1 delivery fee.
7. **Society-Gate / Tech-Park Hub Drop & Smart Heated Lockers:** 1-tap `₹0` delivery toggle using QR/6-digit OTP verification at society gates or heated smart lockers.
8. **IoT Food-Decay & Active Thermal Telemetry:** Item-level `max_thermal_decay_min` (*Fries/Dosa: 12–15m; Biryani/Curries: 30m*) enforced by OR-Tools VRP + live MQTT crate temperature & tamper-evident QR seals.
9. **Circular Zero-Plastic "Steel-Tiffin" Mesh:** Opt-in reusable steel dabbas with ₹0 packaging fee; riders collect rinsed dabbas on the next hub drop.

### Pillar C — Trust, Dietary Shield & Zero-Commission Economics
10. **Zero-Commission True-Menu Price Parity:** Versioned `₹20/order` usage rental enables the **Dine-In Price-Match Verified** badge.
11. **Granular Dietary & Cross-Contamination Shield:** Outlet attestations (*100% Pure Veg Kitchen*, *Dedicated Veg Tawa/Fryer*, *Jain Prep*, *Halal Certified*).
12. **10-Minute Hot-Zone Pre-Staged Micro-Waves:** Predicts top-5 dishes per H3 Res-9 cell 30 minutes ahead for ultra-fast hub drops.
13. **60-Second Proof-Based Auto-Refund:** Automated UPI/Wallet refund within 60 seconds if IoT crate temp drops below `55°C` or an item is flagged OOS.

### Pillar D — Autonomous & Enterprise Core
14. **Flash Surplus Waves ("Wave Roulette"):** Shift-end 40–50% off surplus batches (15-min cutoff) protected by **Redis Redlock** inventory locks.
15. **Durable Workflow Sagas (Temporal.io) + TigerBeetle Ledger:** Zero lost cutoffs, two-phase pending holds without RDBMS row locks, and deterministic compensation sagas.
16. **Agentic AI Voice-to-Wave (LangGraph + MCP):** Planner Agent validates dietary shield, H3 wave state & thermal SLA; Executor Agent stages cart for 1-tap UPI confirmation.

### Pillar E — Worldwide Standard Features (Added)
17. **Live Order ETA & Rider GPS Tracking:** Phase-wise ETA (`Preparing → Dispatched → Delivered`) with simulated rider coordinates and IoT crate temp — `/v1/orders/:id/track`.
18. **Restaurant Operating Hours:** Per-outlet weekly schedule (`open`/`close` per day); `isOutletOpen()` auto-checks current time — `/v1/outlets/:id/is-open`.
19. **Allergen & Nutrition Info:** Per-menu-item `allergens[]` (GLUTEN, DAIRY, NUTS, SOY, EGGS) + calorie/macro fields — `/v1/outlets/:id/menu/:itemId/nutrition`.
20. **Favorites / Wishlist:** Toggle-save favourite dishes and outlets per user — `/v1/favorites/toggle`, `/v1/favorites/:userId`.
21. **Full Order History with Pagination:** Paginated order history per user — `/v1/orders/history/:userId?page=1&limit=10`.
22. **Ghost Kitchen / Cloud Kitchen Outlet Type:** `DINE_IN` | `DELIVERY_ONLY` | `GHOST_KITCHEN` | `CLOUD_KITCHEN` outlet classification — `/v1/outlets/:id/type`.
23. **Surge / Dynamic Delivery Fee:** Peak-hour (12–14h, 19–22h) transparent surge multiplier (1.5×) when wave density is low; Hub Drop always ₹0 — `/v1/delivery/fee`.
24. **Multi-Language i18n Locale:** Per-user `locale` (`en-IN`, `hi-IN`, `ta-IN`, `te-IN`, etc.) and `timezone` preference — `/v1/users/locale`.
25. **Accessibility Mode:** Per-user `screenReader`, `highContrast`, `largeFonts` flags for WCAG 2.1 AA compliance — `/v1/users/accessibility`.
26. **Carbon Footprint Tracker:** CO₂ saved per Hub Drop (0.05 kg), Wave order (0.12 kg), Steel Tiffin return (0.08 kg); Eco Badge (`🌱 Green Rider`, `🌳 Eco Champion`) — `/v1/users/:id/carbon-footprint`.

---

## 3. Core Business Logic & Domain Rules

### 3.1 8-Dimension Wave Compatibility Engine
A Meal Wave forms or accepts a joiner **only if all 8 constraints pass**:
1. **H3 Spatial Bucket:** Customer drop location shares `h3_res9` (~174m edge) or falls within `h3_res8` (~461m) hub-drop cluster.
2. **Restaurant / Corridor:** Same outlet OR outlets within `detour_distance <= 500m` AND `detour_time <= 3 min`.
3. **Time Window:** `now < wave.cutoff_at` (default 10 mins; max 1 extension of 5 mins).
4. **Dietary Shield:** Item & kitchen hygiene tier strictly satisfy customer's `food_mode` and `pure_veg_only` flag.
5. **Kitchen Capacity:** Active batch slots `< outlet.max_wave_capacity`.
6. **Thermal Decay SLA:** `projected_transit_min <= min(item.max_thermal_decay_min for item in wave)`.
7. **Inventory Lock:** Flash Surplus SKUs hold an atomic Redis Redlock key (`5s` TTL) before payment capture.
8. **Margin Floor:** `net_contribution >= configured_floor` after Tier discount and rider payout.

### 3.2 Retroactive Tier Cashback & Ledger Logic
- Early joiners authorize/hold at the current Tier price using **TigerBeetle Two-Phase Pending Transfers**:
  $$\text{Cashback} = \text{Amount}_{\text{paid\_at\_join}} - \text{Amount}_{\text{final\_unlocked\_tier}}$$
- When `wave.status` transitions `Closing -> Confirmed`, if `final_tier > join_tier`, the exact difference is **automatically voided from pending capture or credited to the user's Nom Nom Wallet**—zero manual claims.

### 3.3 Versioned ₹20/Order Billing & Maker-Checker Logic
- **Zero Hard-Coding:** Per-order rental rates live in `merchant_pricing_plans` (`plan_id`, `version`, `per_order_rate`, `effective_from`, `effective_to`, `approved_by`).
- **Eligibility:** Metered **only** on `Fulfilled` orders (`Cancelled` / `Refunded` orders are excluded).
- **Immutability:** Maker-checker rate updates create a **new future-dated version** (`v+1`); historical monthly invoices remain permanently locked to the rate version active at `order.fulfilled_at`.

### 3.4 Key Validation Rules (`BRL-001`–`BRL-032`)
| Rule ID | Rule Summary |
| :--- | :--- |
| `BRL-001`–`006` | Mandatory first-login dietary selection; search intent (`15m` Redis TTL) never auto-orders; explicit opt-in only. |
| `BRL-007`–`014` | Individual cart, order ID, payment, refund & invoice per user; zero peer PII exposed; all admin overrides audit-logged. |
| `BRL-015`–`025` | Online save-and-resume onboarding; one-time fee separate from `₹20/order` rental; strict multi-tenant outlet isolation. |
| `BRL-026` | **Thermal Decay Cap:** VRP rejects any route exceeding an item's `max_thermal_decay_min`. |
| `BRL-027` | **Retroactive Cashback:** Automatic Wallet/UPI credit on Tier 2/3 unlock at wave confirmation. |
| `BRL-028` | **Nudge Cap:** Max `2` proactive Anchor Wave nudges/day per user with 1-tap mute. |
| `BRL-029` | **Hub-Drop PoD:** `HUB_DROP` orders require 6-digit OTP or QR scan before `Fulfilled`. |
| `BRL-030` | **Pure Veg Integrity:** `Pure Veg Kitchen` outlets with any active non-veg SKU have the badge auto-suspended. |
| `BRL-031`–`032` | **Surplus & Corridor:** Surplus waves auto-expire at cutoff; corridor pickup detour `<= 500m / 3 mins`. |

---

## 4. Portal Capabilities (Customer, KDS, Rider, Admin & AI)

- **Customer Web (`/`):** Responsive multi-device UI, cinematic dish-reel guest landing page, Swiggy/Zomato-style dual location & dish search with live browser GPS detection, Mobile OTP login (`1234`), mandatory Dietary Shield (`Veg`, `Non-Veg`, `Both`, `Pure Veg Kitchen`, `Jain`), 15+ category discovery, Discovery Sort & Quick Filters (`Rating 4.3+`, `Fastest`, `Low to High`, `❤️ Favorites`), clickable **Restaurant Storefront & Menu Modal**, **Dish Customization & Add-ons** (Portion, Spice, Extras), Meal Wave invitation with **🔗 Share Wave** invite link & Tier 2/3 cashback, multi-restaurant Feast Cart, MealPass Gold, **Scheduled Delivery (`ASAP` / Future Slots)**, **Contactless Leave-at-Door**, 1-tap selectable coupons (`NOMNOM50`, `WELCOME30`, `UPI20`), Delivery Partner Tip (`₹10–₹50`), **Customer Wallet UPI Top-Up**, UPI/Card/Cash checkout, downloadable GST PDF Invoice (`pdfInvoice.js`), **Self-Service Order Cancel + Instant Wallet Refund**, 1-tap `🔁 Reorder`, interactive 1–5★ Star Rating modal, **Live Order ETA & Rider GPS Tracking**, **Allergen & Nutrition Info per dish**, **Favorites (Dishes & Restaurants)**, **Full Order History**, **Carbon Footprint Badge**, **Accessibility Mode**, support tickets with photo evidence upload, and floating icon-only **Nom Nom AI Chatbot (`EN | Hinglish`)**.
- **Restaurant Partner & KDS (`/restaurant`):** Cinematic food-video partner login & 3-step KYC onboarding, Consolidated Meal Wave Batch Tickets (`✓ Accept`, `🔥 Preparing`, `📦 Ready & Dispatch`, `OOS Auto-Refund`), 80mm thermal **KOT Print & Preview Modal**, Menu CRUD with **Allergen & Nutrition fields**, **Operating Hours Schedule**, **Ghost/Cloud Kitchen type**, 45% Flash Surplus launcher, and commercial `₹20/order` usage rental invoice.
- **Delivery Partner Web (`/rider`):** Cinematic fleet login & 3-step KYC onboarding, Corridor & Gate Hub-Drop route manifest, QR batch pickup scan, decay-aware stop sequencing, live IoT crate temperature monitor (`66.2°C`), instant UPI payouts, and 6-digit OTP/QR Proof of Delivery.
- **Enterprise RBAC Admin (`/admin`):** Cinematic Ops Console login (PIN & OTP), 5-role RBAC (`SUPER_ADMIN`, `OPS_ADMIN`, `FINANCE_ADMIN`, `SUPPORT_ADMIN`, `CONFIG_ADMIN`), full CRUD across Users, Outlets, Menus, Waves & Riders, Rider KYC & Restaurant Onboarding approvals, Support Ticket resolution with photo preview, Maker-Checker `₹20/order` Pricing Engine, Double-Entry Ledger CSV Export, H3 Rule Builder, **Surge Fee Monitor**, **Outlet Type & Hours Management**, and live **AI Ripple Demand Forecaster & MCP Tools** overview.
- **Agentic AI & Ripple Intelligence (`/v1/ai/*`):** Bilingual **EN/Hinglish AI Concierge Chatbot** (`/v1/ai/chat`), Voice-to-Wave Planner (`/v1/ai/voice-order`) + Human-in-the-Loop UPI Executor (`/v1/ai/voice-order/execute`, BRL-004), H3 Spatio-Temporal Demand Forecaster (`/v1/ai/demand-forecast`), Semantic Dish Clustering (`/v1/ai/dish-cluster`), AI Insights (`/v1/ai/insights`), and MCP Tool Registry (`/v1/ai/mcp/tools`, `/v1/ai/mcp/call`).

---

## 5. Business & Functional Requirements

| ID | Domain | Requirement |
| :--- | :--- | :--- |
| `BR-001`–`004` | **Discovery & Intent** | Mandatory dietary shield persistence; H3 Res-9/8 serviceable zone filtering; privacy-consented ephemeral intent capture. |
| `BR-005`–`009` | **Waves & Batching** | Same-outlet, AI Anchor & 500m Corridor matching; opt-in Tier popup; independent user orders; consolidated KDS batch ticket. |
| `BR-010`–`012` | **Routing & Fallbacks** | Decay-aware VRP routing; full Wave state machine; graceful solo fallback, outlet re-route, or 60-sec auto-refund. |
| `BR-013`–`018` | **Commerce & Audit** | Online KYC onboarding; versioned `₹20/order` billing; retroactive cashback; ₹0 hub-drop; immutable double-entry ledger. |
| `FR-001`–`016` | **Platform Modules** | Auth/DPDP, Typesense+pgvector Search, Redis Streams Intent, Go H3 Matcher, WebSocket/WhatsApp UI, Idempotent UPI, OR-Tools VRP, Maker-Checker Billing, Support Disputes. |

---

## 6. Production Technology Stack

> **Recommended Core Stack for Our Web + Backend Team:** **React 19 / Next.js 15 (TypeScript + Tailwind)** + **Python 3.12 (FastAPI Async + SQLAlchemy 2.0)** + **PostgreSQL 16 (`PostGIS` + `pgvector`)** + **Redis Cluster**.  
> **Why FastAPI over Django?** Since we use a custom React RBAC Admin (`/admin`), we don't need Django's built-in admin/templates. FastAPI gives native `async/await` for WebSockets & `<50ms` H3 APIs, auto-generated **OpenAPI 3.1 / Swagger** contracts for the external Android (Kotlin) & iOS (Swift) team, and direct integration with Python OR-Tools & AI/ML.

| Layer | Technology | Ownership & Rationale |
| :--- | :--- | :--- |
| **Web Portals (Customer, KDS, Rider, Admin)** | **React 19 / Next.js 15 (TypeScript, Tailwind)** | **In-House Web Team:** SSR/RSC speed, shared UI tokens, responsive KDS & FinOps dashboards. |
| **Primary Commerce & Billing API** | **Python 3.12 (FastAPI, Pydantic v2, SQLAlchemy 2.0)** | **In-House Backend Team:** Async REST + WebSockets, auto OpenAPI 3.1 docs for mobile devs, unified Python stack. |
| **Native Mobile Apps** | **Android (Kotlin + Compose) & iOS (Swift + SwiftUI)** | **External Mobile Team (Out of Repo):** Consumes `/v1/*` REST & WebSocket APIs via `backend/shared/contracts/openapi.yaml`. |
| **API Gateway & Real-Time** | **Kong / Envoy + WebSockets / SSE** | Rate limiting, JWT auth, mTLS, sub-second live wave tier updates. |
| **Spatial Matching & VRP** | **Go (Uber H3) + Python (Google OR-Tools) + Valhalla** | `<15ms` H3 matching; CVRPTW routing with thermal decay caps & self-hosted OSM routing. |
| **Primary & Analytical DBs** | **PostgreSQL 16 (PostGIS + pgvector) + ClickHouse** | ACID commerce + spatial zones + semantic dish embeddings; ClickHouse for FinOps BI. |
| **Event Backbone & Cache** | **Redpanda (Kafka-compatible) + Redis Cluster** | Durable event streaming; Redis Streams for 15-min intents & Redlock for flash surplus. |
| **Workflow & Financial Ledger** | **Temporal.io + TigerBeetle** | Durable wave cutoff timers/sagas; microsecond double-entry ledger with two-phase holds. |
| **AI, Voice & IoT** | **Python (LightGBM, LangGraph, MCP) + MQTT + TimescaleDB** | Demand ripple forecasting, Voice-to-Wave agents, live crate temperature & smart-locker unlocks. |
| **Payments, Messaging & ONDC** | **Razorpay / Cashfree + WhatsApp Cloud API + Beckn** | Idempotent UPI Intent, 1-tap WhatsApp waves, ONDC open-network interoperability. |

---

## 7. System & Solution Architecture

### 7.1 System Context & Web / Backend / Mobile API Boundary
```mermaid
flowchart LR
    subgraph InHouseWeb["In-House Web Portals (React / Next.js)"]
        CW["Customer Web (/)"]
        RW["Restaurant KDS (/restaurant)"]
        DW["Delivery Partner Web (/rider)"]
        AW["Enterprise RBAC Admin (/admin)"]
    end

    subgraph ExternalMobile["External Mobile Team (Separate Repos)"]
        MA["Android (Kotlin / Compose)\n& iOS (Swift / SwiftUI)"]
    end

    subgraph Core["In-House Backend Platform (Kubernetes)"]
        GW["API Gateway & WS Hub\n(OpenAPI 3.1 / JWT)"]
        API["Commerce & Billing API\n(Python FastAPI)"]
        MATCH["H3 Matching Engine\n(Go + Uber H3 + Redis)"]
        VRP["Routing & Thermal Solver\n(OR-Tools + Valhalla)"]
        LEDGER["Temporal Sagas &\nTigerBeetle Ledger"]
    end

    subgraph External["External Integrations"]
        PG["Razorpay / Cashfree UPI"]
        WA["WhatsApp Cloud API"]
        ONDC["ONDC / Beckn"]
    end

    InHouseWeb <-->|"Web / WS"| GW
    MA <-->|"Versioned /v1/* REST & WS"| GW
    GW --> API
    GW --> MATCH
    API <--> MATCH
    API --> VRP
    API --> LEDGER
    API <--> PG
    API <--> WA
    VRP <--> ONDC
```

### 7.2 End-to-End Meal Wave Sequence Flow
```mermaid
sequenceDiagram
    autonumber
    actor CustA as Customer A (Anchor)
    actor CustB as Neighbour B (WhatsApp/Web)
    participant API as FastAPI Commerce API
    participant H3 as Go H3 Match Engine
    participant AI as AI Ripple Engine
    participant PG as UPI / Payment Gateway
    participant KDS as Restaurant KDS
    participant VRP as OR-Tools + Valhalla

    CustA->>API: Login + Select Dietary Shield (Non-Veg)
    CustA->>API: Search "Chicken Biryani" (Sector 78, H3 Res-9)
    API->>H3: Emit Search Intent (Redis 15m TTL)
    H3-->>API: No active wave -> Propose Anchor Wave (Tier 1)
    API-->>CustA: Show Popup (Est. Save ₹25, Cutoff 10m)
    CustA->>API: Join Wave & Pay ₹280 (Idempotent UPI)
    API->>PG: Authorise Hold ₹280
    H3->>AI: Trigger Predictive Ripple for H3 Cell
    AI-->>CustB: WhatsApp 1-Tap Card ("1 neighbour anchored Biryani Wave")
    CustB->>API: Tap Join (Gate Hub Drop ₹0 Delivery) + Pay ₹260
    Note over H3: 3 more neighbours join -> Tier 2 (8% OFF) Unlocked!
    H3->>API: Cutoff Reached -> Wave Confirmed
    API-->>CustA: Credit ₹21 Retroactive Wave Cashback to Wallet
    API->>KDS: Send 1 Consolidated Batch Ticket (5x Biryani + 5 QR Seals)
    KDS-->>VRP: 80% Prep Ready -> Trigger Rider Dispatch
    VRP-->>CustB: Drop Hub-Crate at Society Gate (QR/OTP PoD)
```

### 7.3 Meal Wave State Machine
```mermaid
stateDiagram-v2
    [*] --> Proposed : Compatible H3 Intent / Anchor
    Proposed --> Open : Eligibility & Thermal SLA Pass
    Open --> Closing : Cutoff Timer OR Max Capacity
    Open --> Cancelled : Anchor / All Members Leave

    Closing --> Confirmed : Min Participants + Payments Valid
    Closing --> SoloFallback : Below Min Participants (User Opt-In)
    Closing --> Expired : Timeout / Unviable Route

    Confirmed --> RestaurantAccepted : KDS Accepts Batch
    Confirmed --> Cancelled : Restaurant Rejects (60s Auto-Refund)

    RestaurantAccepted --> Preparing : Kitchen Starts Prep
    Preparing --> ReadyForPickup : QR Seals Bound (80% Rider Ping)
    ReadyForPickup --> Dispatched : Rider Scans Batch QR
    Dispatched --> PartiallyDelivered : Some Stops Completed
    PartiallyDelivered --> Fulfilled : All Stops + Hub QR PoD Verified
    Dispatched --> Fulfilled : Single Hub-Drop Verified

    Fulfilled --> [*] : Trigger ₹20/Order Ledger + Settlement
    Cancelled --> [*] : Instant Refund Pipeline
    Expired --> [*] : Instant Refund Pipeline
```

### 7.4 Event-Driven Data & Microservices Flow
```mermaid
flowchart TD
    IN["Search / Order Request"] --> TS["Typesense + pgvector\n(<20ms Preference-Filtered Search)"]
    TS --> RS["Redis Streams\n(Ephemeral Intent, 15m TTL)"]
    RS --> GO["Go Matching Engine\n(Uber H3 Res-9 / Res-8)"]
    GO -->|"Wave Event"| RP["Redpanda / Kafka\nEvent Backbone"]
    RP --> WS["WebSocket / WhatsApp\nLive Tier & Countdown"]
    RP --> SOLVER["OR-Tools + Valhalla\nDecay-Aware CVRPTW"]
    RP --> LED["TigerBeetle + ₹20/Order\nDouble-Entry Ledger"]
    RP --> CH["ClickHouse\nReal-Time Ops & FinOps BI"]
    LED --> PGSQL["PostgreSQL 16 + PostGIS\nACID Commerce & Plans"]
```

### 7.5 Temporal.io + TigerBeetle Durable Wave Saga
```mermaid
sequenceDiagram
    autonumber
    participant GW as API Gateway
    participant TEMP as Temporal.io Cluster
    participant LOCK as Redis Redlock
    participant TB as TigerBeetle Ledger
    participant PG as PostgreSQL (Control Plane)

    GW->>TEMP: Start MealWaveWorkflow(wave_id)
    GW->>TEMP: Signal JoinWave(user_id, order_id, ₹280)
    TEMP->>LOCK: Acquire Slot Lock (Flash/Capacity Key, 5s TTL)
    LOCK-->>TEMP: Slot Reserved
    TEMP->>TB: CreatePendingTransfer(Customer -> Escrow, ₹280)
    TB-->>TEMP: Pending Hold Confirmed (Zero RDBMS Row Lock)
    TEMP->>PG: Persist Order Metadata + Wave Member
    Note over TEMP: Wave Cutoff Timer Fires (Durable Sleep)
    alt Tier 2 Unlocked (5+ Participants)
        TEMP->>TB: PostPendingTransfer(₹259) + VoidExcess(₹21 Cashback)
        TEMP->>PG: Mark Wave Confirmed & Emit KDS Batch
    else Restaurant Rejects / Timeout
        TEMP->>TB: VoidPendingTransfer (Instant Compensation Saga)
        TEMP->>PG: Mark Wave Cancelled + Notify Users
    end
```

### 7.6 Restaurant Online Onboarding & ₹20/Order Billing Flow
```mermaid
flowchart LR
    START["Owner Starts Online\nOnboarding (Save & Resume)"] --> KYC["OTP + Legal/FSSAI/Bank KYC\n+ Hygiene Shield Attestation"]
    KYC --> PLAN["View Commercial Terms\n(One-Time Fee + ₹20/Order Plan)"]
    PLAN --> SIGN["E-Sign Agreement &\nPay Onboarding Fee"]
    SIGN --> VERIFY["Ops Verification\n(Approved -> Active)"]
    VERIFY --> METER["Order Fulfilled Event\n(Eligible Status Check)"]
    METER --> RATE["Lookup Versioned Rate\n(merchant_pricing_plans)"]
    RATE --> INV["Monthly Usage Invoice\n(Eligible Orders × ₹20 + Tax)"]
    ADMIN["Finance Admin\n(Maker-Checker Simulation)"] -.->|"Effective-Dated Update"| RATE
```

### 7.7 Double-Entry Financial Ledger Flow
```mermaid
flowchart LR
    PAY["Customer UPI Payment\n(Order ID + Idempotency Key)"] --> ESC["Nom Nom Escrow\nClearing Account"]
    ESC -->|"Food Subtotal - Batch Disc"| MERCH["Merchant Payable\nAccount (T+1)"]
    ESC -->|"Net Delivery Fee"| RIDER["Rider Payout\nAccount"]
    ESC -->|"Tier 2/3 Unlock Diff"| WALLET["Customer Wallet\n(Wave Cashback)"]
    MERCH -->|"₹20 / Fulfilled Order"| RENTAL["Nom Nom Platform\nUsage Rental Revenue"]
    ESC -->|"GST / TDS"| TAX["Statutory Tax\nLiability Account"]
```

---

## 8. Monorepo Project Structure

Crystal-clear **Frontend vs. Backend** separation (native Android/iOS apps live in separate external mobile repositories and integrate via `backend/shared/contracts/openapi.yaml`):

```text
nom-nom/
├── frontend/                            # PURE REACT SPA (Customer /, KDS /restaurant, Rider /rider, Admin /admin)
│   ├── index.html                       # Vite React SPA root entry
│   ├── vite.config.js                   # Vite dev proxy -> :4000 & production bundler
│   ├── package.json
│   ├── public/images/                   # Transparent Nom Nom logo & curated food assets
│   └── src/
│       ├── main.jsx & App.jsx           # React Router (/, /restaurant, /rider, /admin, /mobile-preview)
│       ├── api/client.js                # Shared /v1/* API client
│       ├── hooks/useLiveLocation.js     # Live GPS & reverse-geocoded address hook
│       ├── utils/pdfInvoice.js          # GST-compliant downloadable PDF invoice generator
│       └── pages/
│           ├── CustomerPortal.jsx       # Customer Web Portal & Voice AI Agent
│           ├── RestaurantPortal.jsx     # Restaurant Partner, KDS & 80mm KOT Printer
│           ├── RiderPortal.jsx          # Delivery Partner & IoT Telemetry Portal
│           ├── AdminPortal.jsx          # Enterprise 5-Role RBAC, Full CRUD & AI Insights
│           ├── InfoPage.jsx             # Privacy, Security, Terms, Support, Fraud & Blog
│           └── MobilePreview.jsx        # API Contract Preview for External Mobile Team
│
├── backend/                             # ALL Backend Microservices, APIs, AI, Ledger & Shared Contracts
│   ├── api/                             # Primary Commerce & Billing Server (Node.js src/server.mjs + engine.mjs & Python fastapi_app/)
│   ├── ledger/                          # Double-Entry Financial Ledger & ₹20/Order Billing Engine
│   ├── matching/                        # Go (Golang) — Uber H3 Res-9/8 Spatial Index & Wave Tier Calculator
│   ├── routing/                         # Python — Google OR-Tools CVRPTW, Thermal Decay & Valhalla Client
│   ├── ai/
│   │   ├── agents/                      # Python — Agentic AI Voice-to-Wave (Planner + Executor + MCP)
│   │   └── ripple/                      # Python — LightGBM Demand Forecasting & Anchor Nudge Pipeline
│   ├── workflows/
│   │   ├── orchestrator/                # Go — Temporal.io MealWave & Order Compensation Sagas
│   │   └── iot-telemetry/               # Go — MQTT Crate Thermal Stream & Smart Locker Controller
│   ├── ondc/                            # ONDC / Beckn Protocol Adapter (search, select, init, confirm)
│   └── shared/                          # Shared OpenAPI 3.1 Specs (contracts/openapi.yaml), Protobufs, H3 & UI Tokens
│
├── infra/                               # Docker Compose, SQL Migrations, Terraform, Helm & OpenTelemetry configs
├── tests/
│   ├── e2e_acceptance_test.mjs          # Node.js E2E Suite (AC-001 to AC-007 + RBAC + Full Admin CRUD)
│   └── test_vrp_and_agents.py           # Python Unit Suite (VRP, Thermal Decay, 500m Corridor, AI Ripple & Agents)
├── NomNom_Comprehensive_BRD_v9.docx     # Comprehensive Word BRD Specification
├── requirements.txt                     # Root Python dependencies (FastAPI, OR-Tools, LightGBM, Pytest)
├── Makefile / package.json / turbo.json
└── README.md
```

---

## 9. Quickstart, Testing & GitHub Workflow

### Prerequisites
- **Node.js `>= 20`** (verified on `v22.18.0`)
- **Python `>= 3.10`** (verified on `3.14.5`)

```bash
# Install Python dependencies for FastAPI, OR-Tools VRP & AI Ripple modules
pip install -r requirements.txt
```

### 1. Run All Automated Tests
```bash
# Node.js E2E Acceptance Suite (Auth, Dietary Shield, Tier 2 Cashback, KDS, QR/OTP PoD, ₹20/Order Billing, Full Admin CRUD)
node tests/e2e_acceptance_test.mjs

# Python VRP, Thermal Decay, 500m Corridor, AI Ripple & Agentic AI Suite
python tests/test_vrp_and_agents.py
```

### 2. Build Frontend (React) & Start Full-Stack Server
```bash
cd frontend && npm run build && cd ..
node backend/api/src/server.mjs
```
*(For React HMR hot-reload during development: run `cd frontend && npm run dev` on `http://localhost:5173` alongside the backend on `:4000`.)*
Runtime state persists locally in `data/nomnom_state.json` (git-ignored).

### 3. Push to GitHub
```bash
git add .
git commit -m "feat: Nom Nom Web + Backend platform, RBAC admin, VRP & clean architecture"
git push -u origin main
```

---

## 10. Data Model & Production SQL Schema

| Entity | Key Attributes & Storage |
| :--- | :--- |
| `users` & `preferences` | `user_id` (UUIDv7), `phone_hash`, `food_mode` (`VEG`/`NON_VEG`/`BOTH`), `dietary_tags[]`, `pure_veg_only`, `consent_version` *(PostgreSQL)* |
| `addresses` | `address_id`, `user_id`, `geom` (PostGIS Point), `h3_res9`, `h3_res8`, `is_hub_drop_eligible`, `hub_name` *(PostgreSQL + PostGIS)* |
| `search_intents` | `intent_id`, `user_id`, `dish_cluster_id`, `outlet_id`, `h3_res9`, `expires_at` *(Redis Streams, 15m TTL)* |
| `meal_waves` | `wave_id`, `wave_type` (`STANDARD`/`ANCHOR`/`CORRIDOR`/`SURPLUS`), `h3_res9`, `tier_level`, `cutoff_at`, `status` *(PostgreSQL + Redis)* |
| `orders` & `order_lines` | `order_id`, `wave_id`, `user_id`, `outlet_id`, `subtotal`, `delivery_fee`, `tier_discount`, `final_payable`, `idempotency_key` *(PostgreSQL)* |
| `ledger_entries` | `entry_id`, `account_id`, `order_id`, `debit`, `credit`, `entry_type` (`ORDER_PAY`/`CASHBACK`/`USAGE_RENTAL_20`) *(TigerBeetle / Ledger)* |
| `merchant_pricing_plans` | `plan_id`, `outlet_id`, `onboarding_fee`, `per_order_rate` (`20.00`), `effective_from`, `effective_to`, `approved_by`, `version` *(PostgreSQL)* |
| `delivery_routes` | `route_id`, `rider_id`, `wave_id`, `stop_sequence_json`, `max_thermal_decay_min`, `qr_seal_ids[]`, `status` *(PostgreSQL + TimescaleDB)* |

```sql
CREATE EXTENSION IF NOT EXISTS postgis;

CREATE TABLE meal_waves (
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
CREATE INDEX idx_waves_h3_open ON meal_waves (h3_res9, status, cutoff_at);

CREATE TABLE merchant_pricing_plans (
    plan_id UUID PRIMARY KEY,
    outlet_id UUID NOT NULL,
    onboarding_fee NUMERIC(10,2) NOT NULL DEFAULT 0.00,
    per_order_rate NUMERIC(10,2) NOT NULL DEFAULT 20.00, -- Admin-configurable; never hard-coded
    effective_from TIMESTAMPTZ NOT NULL,
    effective_to TIMESTAMPTZ,
    approved_by UUID NOT NULL,
    version INT NOT NULL
);
```

---

## 11. Core API & Event Contracts

All Web Portals and External Native Mobile Apps (Kotlin / Swift) consume the same versioned `/v1/*` contracts:

### `GET /v1/waves/match` & WebSocket `wave.invited`
```json
{
  "wave_id": "wv_01JF9X8K2M7N",
  "wave_type": "ANCHOR",
  "h3_cell": "893da10b4c7ffff",
  "restaurant": {
    "outlet_id": "out_paradise_78",
    "name": "Paradise Biryani House",
    "rating": 4.4,
    "hygiene_shield": "DEDICATED_VEG_FRYER"
  },
  "participants": {
    "confirmed_count": 3,
    "interested_count": 2,
    "current_tier": 1,
    "next_tier": { "tier": 2, "needed": 1, "discount_pct": 8 }
  },
  "pricing_estimate": {
    "item_price_inr": 260.00,
    "solo_delivery_inr": 45.00,
    "wave_delivery_inr": 20.00,
    "hub_drop_delivery_inr": 0.00,
    "estimated_saving_inr": 25.00
  },
  "cutoff_at": "2026-12-16T13:15:00+05:30",
  "disclaimer": "Estimates only until checkout. Orders and payments remain 100% individual."
}
```
*(Zero peer PII: no names, phone numbers, or flat numbers are ever returned.)*

### `order.fulfilled` Metering Event
```json
{
  "event_id": "evt_994812",
  "idempotency_key": "idem_ord_77120_wv_01JF9X",
  "order_id": "ord_77120",
  "wave_id": "wv_01JF9X8K2M7N",
  "outlet_id": "out_paradise_78",
  "drop_mode": "HUB_DROP",
  "billing_meter": {
    "eligible": true,
    "plan_id": "plan_std_2026",
    "plan_version": 3,
    "applied_per_order_rate_inr": 20.00
  }
}
```

---

## 12. Security, DPDP 2023 Compliance & SLAs

- **India DPDP Act 2023:** Explicit consent for location, intent matching, and Anchor nudges; 1-tap withdrawal & right-to-erasure (anonymising PII while preserving statutory tax/ledger records).
- **Zero Peer PII & PCI-DSS:** Wave cards show anonymised counts only; payment gateway tokenisation only; immutable RBAC audit logs.
- **Target SLAs:** Search `< 50 ms` (p95) • H3 Wave Match `< 120 ms` (p95) • Checkout Availability `99.95%` • WCAG 2.1 AA dietary accessibility • OpenTelemetry `trace_id` across `intent_id -> wave_id -> route_id -> ledger_entry_id`.

---

---

## 14. Worldwide Feature Additions

The following 10 globally standard food-delivery features were identified as missing and have been implemented across `backend/api/src/engine.mjs` and `backend/api/src/server.mjs`:

| # | Feature | API Endpoint | Engine Method |
| :--- | :--- | :--- | :--- |
| **WF-001** | **Live Order ETA & Rider GPS Tracking** — Phase-wise ETA with simulated rider coordinates and IoT crate temp | `GET /v1/orders/:id/track` | `getLiveOrderTracking(orderId)` |
| **WF-002** | **Restaurant Operating Hours** — Weekly open/close schedule; real-time `isOpen` check | `PUT /v1/outlets/:id/hours` · `GET /v1/outlets/:id/is-open` | `setOutletHours()` · `isOutletOpen()` |
| **WF-003** | **Allergen & Nutrition Info** — Per-item `allergens[]` (GLUTEN, DAIRY, NUTS, SOY, EGGS) + calories/macros | `PUT /v1/outlets/:id/menu/:itemId/nutrition` | `updateMenuItemNutrition()` |
| **WF-004** | **Favorites / Wishlist** — Toggle-save favourite dishes and outlets; zero PII in wave APIs | `POST /v1/favorites/toggle` · `GET /v1/favorites/:userId` | `toggleFavorite()` · `getFavorites()` |
| **WF-005** | **Full Order History with Pagination** — Sorted, paginated order history per user | `GET /v1/orders/history/:userId?page=1&limit=10` | `getOrderHistory()` |
| **WF-006** | **Ghost Kitchen / Cloud Kitchen Outlet Type** — `DINE_IN` \| `DELIVERY_ONLY` \| `GHOST_KITCHEN` \| `CLOUD_KITCHEN` | `PUT /v1/outlets/:id/type` | `setOutletType()` |
| **WF-007** | **Surge / Dynamic Delivery Fee** — Transparent 1.5× peak-hour multiplier when wave density is low; Hub Drop always ₹0 | `GET /v1/delivery/fee?h3Cell=&dropMode=` | `computeDynamicDeliveryFee()` |
| **WF-008** | **Multi-Language i18n Locale** — Per-user `locale` (`en-IN`, `hi-IN`, `ta-IN`, `te-IN`, `en-US`, etc.) + `timezone` | `PUT /v1/users/locale` | `setUserLocale()` |
| **WF-009** | **Accessibility Mode** — Per-user `screenReader`, `highContrast`, `largeFonts` flags for WCAG 2.1 AA | `PUT /v1/users/accessibility` | `setAccessibilityPreferences()` |
| **WF-010** | **Carbon Footprint Tracker** — CO₂ saved per Hub Drop (0.05 kg), Wave order (0.12 kg), Steel Tiffin return (0.08 kg); Eco Badge | `GET /v1/users/:id/carbon-footprint` | `getCarbonFootprintSummary()` |

### Why These Were Missing

| Gap Area | Global Standard (DoorDash / Uber Eats / Grab / Deliveroo) | Nom Nom Before |
| :--- | :--- | :--- |
| **Order Tracking** | Real-time map with rider GPS + ETA phases | Status field only, no ETA |
| **Restaurant Hours** | Open/Closed badge, schedule-based search filtering | No schedule, assumed always open |
| **Allergen Info** | Mandatory in EU (FIC Regulation), UK, US | No allergen or calorie data |
| **Favorites** | Core retention feature on every global app | No wishlist/save feature |
| **Order History** | Paginated history, reorder from history | Orders existed but no history API |
| **Ghost Kitchen** | Major growth segment (Rebel Foods, Faasos model) | No outlet type classification |
| **Surge Pricing** | Transparent surge shown to user before checkout | No dynamic fee logic |
| **i18n / Locale** | Multi-language mandatory for Tier-2/3 India cities | English/Hinglish chatbot only |
| **Accessibility** | WCAG 2.1 AA required for enterprise & govt contracts | No accessibility preference store |
| **Carbon Tracking** | Deliveroo, Grab, Swiggy Instamart all have eco badges | Steel Tiffin existed but no CO₂ metric |

---

## 13. Unit Economics, Roadmap & Acceptance Criteria

### Revenue Streams & North Star KPI
- **Revenue:** (1) One-Time Restaurant Onboarding Fee, (2) Configurable Monthly Usage Rental (`₹20` per eligible fulfilled order), (3) Corporate/Campus Scheduled Waves, (4) Labelled Sponsored Discovery, (5) Optional Doorstep Priority Fee (`Hub Drop` stays `₹0`).
- **North Star Metric:** **Weekly Fulfilled Wave Participant Orders** meeting **Thermal & On-Time SLA** with **Positive Contribution Margin**.

### Phased Delivery Roadmap
| Phase | Scope | Exit Criteria |
| :--- | :--- | :--- |
| **Phase 1 — Foundation** | Auth, Dietary Shield, H3 Discovery, Solo Checkout, Online Onboarding + `₹20/Order` Billing | Solo order + automated monthly invoice verified |
| **Phase 2 — Meal Wave & Tiers** | H3 Intent Matching, Invitation Popup, Wave Lifecycle, Tier 2/3 Cashback, Consolidated KDS | Retroactive cashback & individual order isolation verified |
| **Phase 3 — Corridor, Hub Drop & VRP** | OR-Tools + Valhalla Routing, Thermal Decay Caps, Society-Gate Hub Drop (`₹0`), QR PoD | `<30m` thermal SLA with higher rider orders/hour |
| **Phase 4 — AI Ripple, WhatsApp & Surplus** | LightGBM Anchor Seeding, WhatsApp 1-Tap Join, Flash Surplus Waves, ONDC Beckn | Off-peak density lift `>25%`; zero-waste surplus live |

### Automated Acceptance Criteria (`AC-001`–`AC-007`)
- **AC-001 (Preference):** Mandatory `Veg`/`Non-Veg`/`Both` selection; `Pure Veg Kitchen Only` excludes outlets with any active non-veg SKU.
- **AC-002 (Intent Isolation):** Redis search intents expire after TTL and never create orders without explicit `Join` + payment.
- **AC-003 (Retroactive Cashback):** Early joiners receive exact Tier 2/3 difference as Wallet/UPI cashback at wave confirmation.
- **AC-004 (Privacy):** Zero customer names, phones, or flat numbers returned in peer-facing wave APIs.
- **AC-005 (Thermal & Hub Drop):** VRP rejects routes exceeding `max_thermal_decay_min`; Hub Drop applies `₹0` delivery and requires QR/OTP PoD.
- **AC-006 (KDS Batching):** KDS displays consolidated SKU totals plus individual participant packing stickers.
- **AC-007 (₹20/Order Billing):** At `₹20` rate and `500` fulfilled orders, monthly rental subtotal equals `₹10,000` before tax; future rate changes never alter historical invoices.
