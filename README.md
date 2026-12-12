# NOM NOM — Community-Powered Hyperlocal Food Commerce Platform (v9.0)

[![Node.js](https://img.shields.io/badge/Node.js-v22%2B-339933?logo=node.js&logoColor=white)](https://nodejs.org/)
[![Python](https://img.shields.io/badge/Python-3.10%2B-3776AB?logo=python&logoColor=white)](https://www.python.org/)
[![Flutter](https://img.shields.io/badge/Flutter-3.x-02569B?logo=flutter&logoColor=white)](https://flutter.dev/)
[![Architecture](https://img.shields.io/badge/Architecture-Temporal.io%20%7C%20TigerBeetle%20%7C%20Uber%20H3-FF4D00)](#21-production-technology-stack--solution-architecture)
[![Compliance](https://img.shields.io/badge/Compliance-DPDP%202023%20%7C%20ONDC%20Ready-10B981)](#26-security-privacy--dpdp-act-2023-compliance)

> **Community-Powered, Predictive & Autonomous-Ready Hyperlocal Food Commerce Platform**  
> *Preference-Led Discovery | H3 Spatial Matching | Temporal.io Sagas | TigerBeetle Ledger | Agentic AI | Corridor & Smart-Locker Fulfilment*

### Live Portals & Demo Access (Zero-Dependency Local Server)

| Portal | URL | Demo Credentials / Access |
| :--- | :--- | :--- |
| **Customer Web, KDS & Rider** | `http://localhost:4000/` | Mobile OTP (`1234`) or 1-Click Role Login |
| **Enterprise RBAC Admin** | `http://localhost:4000/admin` | `super_admin`, `ops_admin`, `admin_finops`, `support_admin`, `config_admin` (`PIN: 1234`) |
| **Mobile Apps Simulator** | `http://localhost:4000/mobile-preview` | Live Flutter-mirror Customer & Rider phones connected to `/v1/*` |

---

## Document Control & Revision History

| Document Control | Value |
| :--- | :--- |
| **BRD Number** | `NM-BRD-001` |
| **Version** | `9.0 — Futuristic Implementation Blueprint (Temporal.io, TigerBeetle, Agentic AI & Smart Locker Mesh)` |
| **Status** | `Ready for Architecture, Engineering & Business Sign-Off` |
| **Product Suite** | Nom Nom Customer App (iOS/Android/Web/WhatsApp), Restaurant Portal/KDS App, Delivery Partner App, Admin & FinOps Command Center |
| **Target Market** | India — Pilot in Dense Urban Micro-Markets (e.g., Noida Sector 78, Bengaluru HSR/Bellandur, Pune Hinjewadi) with ONDC/Global Readiness |
| **Prepared For** | Product, Engineering, AI/Data, Business, Finance, Operations & Compliance Teams |
| **Document Date** | 13 December 2026 |
| **Supersedes** | `MealMitra_Comprehensive_BRD_v6.docx` & `v7.0` |

### Revision History

| Version | Description | Date | Status |
| :--- | :--- | :--- | :--- |
| **1.0** | Initial concept BRD covering Meal Waves, onboarding, ordering, payments and operations. | October 2026 | Reference |
| **2.0 (v6)** | Expanded customer preference journey, locality-based dish intent matching, invitation popup, DFDs, use cases, business rules, acceptance criteria, and ₹20/order restaurant commercial model. | 12 Dec 2026 | Superseded |
| **7.0** | Added 8 World-First Innovations, 2026 Production Tech Stack, Uber H3 + OR-Tools VRP Architecture, Double-Entry Financial Ledger, and DPDP Act 2023 Compliance. | 13 Dec 2026 | Superseded |
| **8.0** | Rebranded platform to `Nom Nom` (`NM-BRD-001`); redesigned 6 Mermaid diagrams; added Monorepo structure and API contracts. | 13 Dec 2026 | Superseded |
| **9.0** | **Futuristic Implementation Upgrade:** Integrated **Temporal.io** durable wave sagas, **TigerBeetle** microsecond double-entry ledger (two-phase pending holds), **CQRS + Redlock** flash-crowd resilience, **Agentic AI Voice-to-Wave Ordering**, **IoT Thermal Crate Telemetry**, and **Autonomous Drone/Locker-Ready VRP**, plus **SQL Schema Preview & Day-1 Dev Quickstart**. | 13 Dec 2026 | **Current** |

---

## Table of Contents

1. [Executive Summary](#1-executive-summary)
2. [Product Vision & Strategic Objectives](#2-product-vision--strategic-objectives)
3. [Problem Statement](#3-problem-statement)
4. [Product Concept — Preference-Led & Predictive Meal Waves](#4-product-concept--preference-led-predictive-meal-waves)
5. [World-First Innovations (Global Differentiators)](#5-world-first-innovations-global-differentiators)
6. [Scope & Boundaries](#6-scope--boundaries)
7. [Stakeholders & User Roles](#7-stakeholders--user-roles)
8. [Business Requirements (`BR-001`–`BR-018`)](#8-business-requirements)
9. [Functional Requirements (`FR-001`–`FR-016`)](#9-functional-requirements)
10. [Customer Journey & Detailed User Experience](#10-customer-journey--detailed-user-experience)
11. [Local Demand Matching, H3 Spatial Engine & Invitation Popup](#11-local-demand-matching-h3-spatial-engine--invitation-popup)
12. [Meal Wave, Tiered Cashback & Group Order Management](#12-meal-wave-tiered-cashback--group-order-management)
13. [Restaurant Onboarding & Kitchen Operations](#13-restaurant-onboarding--kitchen-operations)
14. [Delivery Partner Operations, Corridor Routing & Thermal SLA](#14-delivery-partner-operations-corridor-routing--thermal-sla)
15. [Payment, Pricing, Wave Cashback & Double-Entry Settlement](#15-payment-pricing-wave-cashback--double-entry-settlement)
16. [Notifications, WhatsApp Flows, Support & Exception Handling](#16-notifications-whatsapp-flows-support--exception-handling)
17. [Admin, Configuration & FinOps Command Center](#17-admin-configuration--finops-command-center)
18. [System, Flow & Architecture Diagrams (Redesigned)](#18-system-flow--architecture-diagrams)
19. [Use Case Model](#19-use-case-model)
20. [Conceptual & Physical Data Model](#20-conceptual--physical-data-model)
21. [Production Technology Stack & Solution Architecture (2026 Standard)](#21-production-technology-stack--solution-architecture)
22. [Production Project Folder Structure (Monorepo Blueprint)](#22-production-project-folder-structure)
23. [Core API & Event Contracts](#23-core-api--event-contracts)
24. [Business Rules & Validation (`BRL-001`–`BRL-032`)](#24-business-rules--validation)
25. [Non-Functional Requirements & SLAs](#25-non-functional-requirements--slas)
26. [Security, Privacy & DPDP Act 2023 Compliance](#26-security-privacy--dpdp-act-2023-compliance)
27. [Reports, Real-Time Analytics & Observability](#27-reports-real-time-analytics--observability)
28. [External Integrations & ONDC Readiness](#28-external-integrations--ondc-readiness)
29. [Business Model, Unit Economics & North Star KPIs](#29-business-model-unit-economics--north-star-kpis)
30. [MVP & Phased Product Roadmap & Risks](#30-mvp--phased-product-roadmap--risks)
31. [Acceptance Criteria (`AC-001`–`AC-010`)](#31-acceptance-criteria)
32. [Restaurant Online Onboarding & Configurable Commercial Pricing Model](#32-restaurant-online-onboarding--configurable-commercial-pricing-model)
33. [Appendix — End-to-End Workflows & Sign-Off Decisions](#33-appendix--end-to-end-workflows--sign-off-decisions)

---

## 1. Executive Summary

**Nom Nom** is a next-generation, community-powered, predictive food commerce and delivery platform that aggregates compatible food demand from customers located within the same hyperlocal micro-zone and delivery window.

Unlike conventional 1-to-1 food delivery apps (Swiggy, Zomato, Uber Eats, DoorDash) that treat every neighbour's order as an isolated trip with redundant delivery fees, packaging waste, and fragmented kitchen tickets, **Nom Nom** introduces **Preference-Led Discovery**, **AI-Seeded Meal Waves**, **Dynamic Reverse-Auction Wave Tiers**, and **Corridor/Hub-Drop Fulfilment**:

1. **Dietary Identity First**: At first login, customers select their food preference (**Vegetarian**, **Non-Vegetarian**, or **Both**, plus optional granular tags like **Jain**, **Eggetarian**, **Halal**, **Vegan**, or **High-Protein**). This governs discovery and cross-contamination filtering while remaining editable anytime.
2. **Real-Time & Predictive Demand Matching**: When a customer searches for a dish (e.g., *Chicken Biryani* in *Sector 78*), Nom Nom evaluates live Uber H3 hexagonal demand signals and historical spatio-temporal patterns. If compatible demand exists—or if an **Anchor Customer** initiates a wave—eligible neighbours receive a transparent opt-in **Meal Wave Invitation** showing restaurant rating, item price, live interested/joined count, cutoff timer, estimated delivery saving, and **unlocked Wave Tier perks**.
3. **Individual Ownership, Consolidated Fulfilment**: Every participant maintains their own cart, add-ons, delivery address, payment, refund, and order history. Once the wave closes, the restaurant receives **one consolidated preparation batch ticket** (with customer-wise breakdown), and the rider executes an **optimised multi-drop, corridor, or society-gate hub-drop route**.
4. **Transparent, Configurable Commercial Model**: Restaurants onboard 100% online with a configurable one-time onboarding fee and a recurring monthly usage rental (e.g., illustrative **₹20 per eligible order**, fully admin-configurable via a versioned pricing engine—zero hard-coding).

### 1.1 Core Proposition
> **Order together. Unlock kitchen batch savings. Pay fairly. Zero wasted trips.**

---

## 2. Product Vision & Strategic Objectives

### 2.1 Vision
To build the world's first **predictive neighbourhood food commerce mesh** where consumers save money through collective local demand, restaurants gain predictable batch-cooked margins, and delivery partners earn more per kilometre through high-density routes.

### 2.2 Strategic Objectives
- Capture and persist granular dietary preferences immediately after authentication with kitchen cross-contamination transparency.
- Eliminate the "cold-start" problem of group ordering using **AI-Seeded Anchor Waves** and **Cross-Restaurant Corridor Waves**.
- Reward collective local demand not just with shared delivery fees, but with **Reverse-Auction Kitchen Batch Discounts** (Wave Cashback).
- Maintain strict **individual order, payment, and privacy isolation** (zero exposure of neighbour identities, phone numbers, or exact addresses).
- Operate a **zero-hardcode, versioned billing & pricing engine** for restaurant onboarding and monthly per-order usage metering.

---

## 3. Problem Statement

### 3.1 Customer Problems
| Problem | Business / Customer Impact | Nom Nom v8 Solution |
| :--- | :--- | :--- |
| **Undifferentiated, cluttered menus** | Decision fatigue & accidental non-veg/allergy exposure. | Preference-first discovery + Kitchen Cross-Contamination Shield. |
| **Redundant delivery & platform fees** | Neighbours in the same tower pay ₹40–₹70 each for the same restaurant. | Shared route economics + ₹0 Society-Gate Hub Drop option. |
| **Zero visibility into neighbour demand** | Missed opportunity to pool compatible orders naturally. | Real-time H3 Demand Matching + Privacy-preserving Wave Popups. |
| **Manual group ordering friction** | One person must collect items, track preferences, and split bills. | Individual carts, individual UPI/card payments, consolidated fulfilment. |
| **Food arrives cold on multi-drop** | Conventional apps bundle blindly, ruining crispy/hot items. | **Food-Decay Thermal Scoring** in VRP routing + thermal bag seals. |

### 3.2 Restaurant & Delivery Partner Problems
| Actor | Core Pain Point | Nom Nom v8 Solution |
| :--- | :--- | :--- |
| **Restaurant** | Fragmented tickets, unpredictable demand, 25–35% commissions, shift-end food waste. | **Consolidated Wave Batch Ticket**, transparent **₹20/order configurable usage rental**, and **Flash Surplus Waves**. |
| **Delivery Partner** | Low earnings per km on single trips; long unpaid restaurant wait times. | **Corridor Waves**, **Society-Gate Hub Drops** (4–6 orders in 1 stop), and **Readiness-Synchronised Dispatch**. |

---

## 4. Product Concept — Preference-Led & Predictive Meal Waves

A **Meal Wave** is a time-and-location-bounded group of compatible customer orders. Compatibility is evaluated across **8 dimensions**: Restaurant/Corridor, Item/Batch Compatibility, Food Preference, H3 Serviceable Zone, Time Window, Kitchen Capacity, Thermal Decay SLA, and Commercial Feasibility.

### 4.1 Food Catalogue Preference & Dietary Shield
| Preference | Default Catalogue Behaviour | Rules & Cross-Contamination Shield |
| :--- | :--- | :--- |
| **Vegetarian** | Shows vegetarian items & eligible outlets only. | Excludes all non-veg items. Optional sub-filter: **Pure Veg Kitchen Only** (zero meat cooked on premises) or **Jain (No Onion/Garlic)**. |
| **Non-Vegetarian** | Shows non-veg items & eligible outlets by default. | Includes non-veg items; veg items accessible via toggle. |
| **Both** | Shows both veg and non-veg items with clear colour-independent icons. | Clear veg/non-veg/egg/vegan badges on every SKU. |

---

## 5. World-First & Futuristic Innovations (Global Differentiators)

> [!IMPORTANT]
> The following **10 capabilities** combine proven high-density social commerce (inspired by Meituan *Pin Hao Fan* & Uber H3) with **2026–2030 futuristic autonomous systems**—solving cold-start, unit economics, last-mile society friction, thermal integrity, and hands-free ordering.

1. **Predictive "Ripple" & AI-Seeded Anchor Waves**: The *first* customer searching in an H3 cell becomes a **Wave Anchor**. An ML model (LightGBM on H3 historical orders) identifies nearby opted-in neighbours with high affinity for that cuisine/time-slot and sends a capped micro-nudge to seed the wave.
2. **Dynamic Reverse-Auction "Wave Tiers" (Retroactive Cashback via TigerBeetle Two-Phase Holds)**:
   - **Tier 1 (2–3 Participants)**: Shared Delivery Fee (save ₹20–₹30).
   - **Tier 2 (4–6 Participants)**: Unlocks **5–8% Kitchen Batch Discount** for *everyone*.
   - **Tier 3 (7+ Participants)**: Unlocks **10–15% Discount or Free Add-On**.
   - **Retroactive Fairness**: Early joiners' payments use **TigerBeetle Two-Phase Pending Transfers**—final capture settles at the unlocked Tier, or credits instant **Nom Nom Wave Cashback** upon wave closure.
3. **Cross-Restaurant "Corridor Waves"**: Bundles orders from *different* restaurants located within a **500m pickup corridor** along the rider's natural delivery vector to the same H3 drop cell.
4. **Society-Gate / Tech-Park "Wave Drop" Hub & Smart Heated Locker Mesh**: 1-tap **"Gate / Lobby Hub Drop"** toggle at checkout for **₹0 delivery fee**; orders arrive in colour-coded, QR-verified thermal crates or **computerized smart heated/chilled lockers** ready for both human riders and future autonomous bots/BVLOS drones.
5. **Agentic AI Voice-to-Wave Commerce (Planner + Executor Multi-Agent)**: Customers speak naturally (*"Join a Jain Biryani wave near Sector 78 under ₹250 before 1:30 PM"*). A **Planner Agent** validates dietary shield, H3 wave state & thermal SLA; an **Executor Agent** stages the cart and triggers human-in-the-loop 1-tap UPI confirmation.
6. **Granular Dietary Identity & Kitchen Cross-Contamination Shield**: Restaurants attest to **Kitchen Hygiene Tier** (*100% Pure Veg Kitchen*, *Dedicated Veg Tawa/Fryer*, *Jain Prep*, *Halal Certified*).
7. **"Wave Roulette" — Flash Surplus Waves**: Restaurants publish shift-end **Surplus Batch Waves** (40–50% off, 15-min cutoff) protected by **Redis Redlock** inventory locks to turn potential food waste into pure margin.
8. **WhatsApp-Native 1-Tap Wave Joining**: Customers join waves and pay via **WhatsApp Business Interactive Flows + UPI Intent** without opening the app.
9. **IoT Food-Decay & Active Thermal Telemetry**: Every menu category has a **Thermal Decay Score** (e.g., *Fries/Dosa = 12 min max*; *Biryani = 30 min max*). VRP blocks routes that violate decay limits, while **IoT Thermal Sensors (MQTT)** stream live crate temperatures and **Tamper-Evident QR Seals** verify chain-of-custody.
10. **Durable Workflow Sagas (Zero-Failure Cutoff & Refunds)**: Every Meal Wave executes as a durable **Temporal.io Workflow**, guaranteeing zero lost cutoffs, zero stuck payments, and deterministic compensation sagas even during server restarts or Friday-night traffic spikes.

---

## 6. Scope & Boundaries

- **In Scope**: Customer auth & dietary shield, Uber H3 discovery & semantic intent capture, AI-seeded & corridor Meal Waves, Tiered Cashback, Hub-Drop mode, Flash Surplus Waves, WhatsApp Flows, idempotent UPI/card payments, double-entry ledger, KDS batching, OR-Tools + Valhalla VRP, QR PoD, online restaurant onboarding with configurable ₹20/order billing, Admin/FinOps Command Center, and ONDC/Beckn readiness.
- **Out of Scope (MVP)**: Autonomous ordering without opt-in, full restaurant ERP/inventory procurement replacement, peer-to-peer chat or exposing customer PII to neighbours.

---

## 7. Stakeholders & User Roles

| Actor / Role | Core Responsibilities |
| :--- | :--- |
| **Customer** | Set dietary preference, search dishes, anchor or join Meal Waves (doorstep or hub-drop), pay individually, track route, earn Wave Cashback. |
| **Restaurant Owner / Admin** | Complete online KYC onboarding, accept commercial terms, manage menu & cross-contamination tags, configure Wave Tiers & Flash Surplus Waves, view invoices. |
| **Restaurant Staff** | Accept/reject consolidated wave batches, manage prep timers, pack participant-labelled orders, scan tamper-seal QR at handoff. |
| **Delivery Partner** | Accept single/corridor/hub-drop routes, scan QR pickup, follow decay-aware stop sequence, capture QR PoD. |
| **Operations Admin** | Verify restaurant KYC, configure H3 service zones, monitor live wave health, intervene on SLA breaches. |
| **Finance Admin** | Manage versioned pricing plans (₹20/order default), approve maker-checker rate changes, reconcile double-entry ledgers. |
| **Customer Support / Config / Super Admin** | Resolve order/wave tickets, tune H3/cutoff/tier rules, govern RBAC & audit logs. |

---

## 8. Business Requirements

| ID | Requirement | Description / Expected Outcome |
| :--- | :--- | :--- |
| `BR-001` | **Food Preference Capture** | Mandatory first-login selection of Veg, Non-Veg, or Both (plus optional granular dietary tags) before entering discovery. |
| `BR-002` | **Preference Persistence** | Saved to customer profile and applied as default catalogue & matching filter until updated. |
| `BR-003` | **H3 Location-Aware Discovery** | Search and matching restricted to serviceable Uber H3 hexagonal zones and verified delivery radii. |
| `BR-004` | **Dish Intent Capture** | Captures search intent (dish, outlet, H3 cell, timestamp, delivery window) with explicit privacy consent. |
| `BR-005` | **Local Demand & Corridor Matching** | Identifies same-restaurant, AI-seeded anchor, and cross-restaurant corridor wave opportunities. |
| `BR-006` | **Opt-In Wave Invitation** | Contextual popup/WhatsApp card with transparent data; never auto-enrols or auto-charges. |
| `BR-007` | **Transparent Savings & Wave Tiers** | Displays estimated delivery saving + Tier 2/3 batch discount rules; recalculates and discloses final price before payment. |
| `BR-008` | **Independent Customer Orders** | Separate cart, order ID, payment, refund, and invoice per participant. |
| `BR-009` | **Consolidated Restaurant Batching** | Single batch ticket with aggregated SKU counts + participant-wise packing breakdown. |
| `BR-010` | **Decay-Aware Delivery Consolidation** | Multi-drop, corridor, or hub-drop routing only when rider capacity, thermal decay, and SLA rules pass. |
| `BR-011` | **Wave Lifecycle Management** | Supports full state machine from `Proposed` through `Fulfilled` or `Cancelled/Expired`. |
| `BR-012` | **Exception & Fallback Handling** | Graceful handling of insufficient participants, restaurant rejection, item OOS, payment failure, or route infeasibility. |
| `BR-013` | **Online Restaurant Onboarding** | Guided self-serve/assisted onboarding with save-and-resume, KYC, and electronic commercial acceptance. |
| `BR-014` | **Configurable Per-Order Billing** | Zero-hardcode versioned pricing engine supporting one-time onboarding fee + monthly usage rental (illustrative ₹20/order). |
| `BR-015` | **Wave Cashback Fairness** | Retroactive wallet/UPI cashback if higher Wave Tiers unlock after an early participant has already paid. |
| `BR-016` | **Society-Gate Hub Drop** | Opt-in ₹0 delivery hub-drop mode for gated societies, hostels, and tech parks with QR verification. |
| `BR-017` | **Flash Surplus Waves** | Time-boxed restaurant surplus clearing waves with automated local H3 broadcast. |
| `BR-018` | **Audit & Financial Traceability** | Immutable double-entry ledger and audit trail for every payment, refund, cashback, override, and rate change. |

---

## 9. Functional Requirements

| ID | Module | Functional Requirement |
| :--- | :--- | :--- |
| `FR-001` | **Auth & Identity** | Mobile OTP, Google/Apple Sign-In, WhatsApp OTP, JWT rotation, DPDP consent capture. |
| `FR-002` | **Dietary Preference** | Mandatory Veg/Non-Veg/Both + optional Jain/Halal/Vegan/Allergen & Pure-Veg-Kitchen shield. |
| `FR-003` | **Profile & Addresses** | Saved addresses with H3 cell mapping, society/tower hub-drop flag, notification & quiet-hour settings. |
| `FR-004` | **Search & Discovery** | Sub-20ms typo-tolerant search (Typesense) + semantic dish matching (pgvector), filtered by preference & availability. |
| `FR-005` | **Intent & Anchor Engine** | Ephemeral Redis Streams intent capture (15-min TTL); triggers Anchor Wave seeding when no active wave exists. |
| `FR-006` | **Match & Corridor Engine** | Go-based H3 matching engine evaluating same-outlet waves, corridor pickup pairs, and thermal decay compatibility. |
| `FR-007` | **Invitation & Tier UI** | Real-time WebSocket/SSE popup showing live count, Tier progress bar, ETA, cutoff countdown, and Join/Solo/Dismiss. |
| `FR-008` | **WhatsApp Wave Flow** | Interactive WhatsApp Business API card allowing 1-tap Wave Join + UPI Intent payment. |
| `FR-009` | **Group Cart & Checkout** | Independent participant cart, variant/add-on validation, hub-drop toggle, dynamic fee/tier calculation. |
| `FR-010` | **Idempotent Payments** | UPI Intent, UPI Autopay, Cards, Wallets via Razorpay/Cashfree with strict idempotency keys & webhook reconciliation. |
| `FR-011` | **Wave Cashback Engine** | Automatically credits Tier 2/3 unlocked savings to early participants' Nom Nom Wallet upon wave confirmation. |
| `FR-012` | **Restaurant KDS & Batching** | Live wave demand preview, consolidated batch ticket, prep-time estimator, item OOS flagging, QR seal binding. |
| `FR-013` | **Flash Surplus Portal** | 2-click restaurant flow to launch a 15-min discounted surplus wave with quantity cap. |
| `FR-014` | **VRP & Rider Dispatch** | OR-Tools + Valhalla CVRPTW solver with Food-Decay weights; readiness-synced rider assignment; offline-capable PoD. |
| `FR-015` | **Billing & Metering** | Versioned pricing plans, effective-dated rate changes, maker-checker approval, monthly ₹20/order invoice generation. |
| `FR-016` | **Support & Disputes** | Order/wave-linked ticketing, automated SLA-breach partial refunds, reason-coded admin overrides. |

---

## 10. Customer Journey & Detailed User Experience

### 10.1 First Login — Dietary Preference & Shield
1. Customer authenticates via Mobile OTP / Social Login / WhatsApp.
2. First-run screen asks: **"What kind of food would you like to see?"** (`Veg`, `Non-Veg`, `Both`) with an expandable **"Dietary & Hygiene Shield"** (`Pure Veg Kitchen Only`, `Jain`, `Eggetarian`, `Halal`, `High-Protein`).
3. Saved with timestamp and consent record; home screen loads immediately filtered.

### 10.2 Invitation Popup — Wireframe Content
| UI Element | Illustrative Content |
| :--- | :--- |
| **Headline** | `4 neighbours in Sector 78 are ordering Chicken Biryani` |
| **Wave Tier Bar** | `Tier 1 Unlocked (Save ₹25 delivery) • 1 more person unlocks Tier 2 (Extra 8% OFF!)` |
| **Restaurant & Shield** | `Paradise Biryani House • 4.4 ★ (1.2k) • Dedicated Veg/Non-Veg Prep` |
| **Item Price** | `₹260` *(Tier 2 unlocks ₹239)* |
| **Estimated Delivery** | `28–35 mins` *(or `22 mins` via Society Gate Hub Drop)* |
| **Cutoff Timer** | `Join within 06:42` |
| **Actions** | `Join Meal Wave` • `Join via Gate Hub Drop (₹0 Delivery)` • `Continue Solo` • `Dismiss` |
| **Disclaimer** | `Savings and ETA are estimates until checkout. Orders & payments remain 100% individual.` |

---

## 11. Local Demand Matching, H3 Spatial Engine & Invitation Popup

- **Uber H3 Indexing**: Resolution 9 (~174m edge) for micro-locality matching; Resolution 8 (~461m edge) for corridor pickup & neighbourhood fallback.
- **8-Dimension Match Rules**: (1) Item/Batch Compatibility, (2) Restaurant / 500m Corridor, (3) H3 Proximity, (4) Time Window (8–12m), (5) Dietary Preference & Shield, (6) Live Availability & Prep Capacity, (7) Thermal Decay SLA, (8) Commercial Contribution Floor.

---

## 12. Meal Wave, Tiered Cashback & Group Order Management

- **Retroactive Cashback**: If Customer A pays at Tier 1 (`₹260 + ₹20 = ₹280`) and 4 more neighbours join before cutoff to unlock Tier 2 (`8% off = ₹21`), the **Wave Cashback Engine** automatically credits `₹21` to Customer A's Nom Nom Wallet at wave confirmation.

---

## 13. Restaurant Onboarding & Kitchen Operations

- **Channels**: Self-Service Web/App, Assisted Digital, Bulk/Chain API, Partner Referral Link.
- **KDS Features**: Live Wave Demand Preview, Consolidated Batch Ticket (`5× Chicken Biryani`) + Participant Sub-Tickets with QR packing stickers, Readiness-Synced Rider Ping (at 80% prep).

---

## 14. Delivery Partner Operations, Corridor Routing & Thermal SLA

- **Routing Modes**: Standard Multi-Drop, Cross-Restaurant Corridor Wave, Society-Gate / Tech-Park Hub Drop.
- **Thermal & Tamper Controls**: Item-level `max_thermal_decay_minutes` enforced by OR-Tools; QR Tamper-Evident Seals scanned at pickup and drop.

---

## 15. Payment, Pricing, Wave Cashback & Double-Entry Settlement

- **Lifecycle**: `Cart` → `Revalidation` → `UPI Intent / Auth (Idempotent)` → `Order Created` → `Wave Closure & Tier Recalc` → `Capture & Cashback` → `Immutable Ledger` → `T+1 Settlement`.
- **Double-Entry Ledger**: Records balanced debit/credit entries for customer payments, delivery splits, Tier cashback, **₹20/eligible order usage rental**, GST, and refunds.

---

## 16. Notifications, WhatsApp Flows, Support & Exception Handling

- **Fallbacks**: Insufficient participants → Continue Solo (with fee confirmation) / Extend 5 mins / Auto-refund. Restaurant rejection → Equivalent outlet fallback or 60-sec auto-refund. Payment failure → Excluded from wave count; retry allowed until cutoff.

---

## 17. Admin, Configuration & FinOps Command Center

- **H3 & Wave Rule Builder**: Zero-deploy configuration of H3 resolution, cutoffs, tier rules, corridor radius, and nudge caps.
- **Versioned Pricing & Maker-Checker**: Effective-dated ₹20/order plans, 30-day revenue simulation, dual-admin approval for overrides.

---

## 18. System, Flow & Architecture Diagrams

> [!TIP]
> All diagrams below are redesigned using clean, modular Mermaid specifications for **System Context**, **End-to-End Sequence Flow**, **Wave State Machine**, **Event-Driven Microservices**, **Onboarding & ₹20/Order Billing**, and **Double-Entry Financial Ledger**.

### 18.1 Diagram 1 — System Context & Multi-Actor Architecture
```mermaid
flowchart LR
    subgraph Actors["External Actors & Channels"]
        C["Customer\n(Flutter App / Next.js / WhatsApp)"]
        R["Restaurant\n(KDS Tablet / Portal / POS)"]
        D["Delivery Partner\n(Offline-First Flutter App)"]
        A["Admin & FinOps\n(Command Center)"]
    end

    subgraph Core["Nom Nom Core Platform (Kubernetes)"]
        GW["API Gateway & WS Hub\n(Kong / Envoy)"]
        MATCH["Matching & Wave Engine\n(Go + Uber H3 + Redis)"]
        COMM["Commerce & Checkout\n(NestJS / FastAPI)"]
        VRP["Routing & Thermal Engine\n(OR-Tools + Valhalla)"]
        LEDGER["Billing & Double-Entry Ledger\n(₹20/Order Metering)"]
    end

    subgraph External["External Services"]
        PG["Payment Gateway\n(Razorpay / Cashfree / UPI)"]
        WA["WhatsApp Cloud API & FCM"]
        ONDC["ONDC / Beckn Network"]
    end

    C <-->|"Preferences, H3 Search, Wave Join"| GW
    R <-->|"KYC, Menu, Tiers, Batch KDS"| GW
    D <-->|"Corridor Route, QR PoD"| GW
    A <-->|"H3 Rules, ₹20 Plans, Audit"| GW

    GW --> MATCH
    GW --> COMM
    MATCH <--> COMM
    COMM --> VRP
    COMM --> LEDGER

    COMM <-->|"Idempotent UPI / Refunds"| PG
    COMM <-->|"1-Tap Flows / Alerts"| WA
    VRP <-->|"Supply / Logistics"| ONDC
```

### 18.2 Diagram 2 — End-to-End Customer & Meal Wave Sequence Flow
```mermaid
sequenceDiagram
    autonumber
    actor CustA as Customer A (Anchor)
    actor CustB as Neighbour B (WhatsApp/App)
    participant API as Commerce & Search API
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
    API->>PG: Authorise & Capture ₹280
    H3->>AI: Trigger Predictive Ripple for H3 Cell
    AI-->>CustB: WhatsApp 1-Tap Card ("1 neighbour anchored Biryani Wave")
    CustB->>API: Tap Join (Gate Hub Drop ₹0 Delivery) + Pay ₹260
    Note over H3: 3 more neighbours join -> Tier 2 (8% OFF) Unlocked!
    H3->>API: Cutoff Reached -> Wave Confirmed
    API-->>CustA: Credit ₹21 Retroactive Wave Cashback to Wallet
    API->>KDS: Send 1 Consolidated Batch Ticket (5x Biryani + 5 QR Seals)
    KDS-->>VRP: 80% Prep Ready -> Trigger Rider Dispatch
    VRP-->>CustB: Drop Hub-Crate at Society Gate (QR PoD)
```

### 18.3 Diagram 3 — Meal Wave State Machine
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
    Confirmed --> Cancelled : Restaurant Rejects (Auto-Refund)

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

### 18.4 Diagram 4 — Event-Driven Data & Microservices Flow
```mermaid
flowchart TD
    IN["Search / Order Request"] --> TS["Typesense + pgvector\n(<20ms Preference-Filtered Search)"]
    TS --> RS["Redis Streams\n(Ephemeral Intent, 15m TTL)"]
    RS --> GO["Go Matching Engine\n(Uber H3 Res-9 / Res-8)"]
    GO -->|"Wave Event"| RP["Redpanda / Kafka\nEvent Backbone"]
    RP --> WS["WebSocket / WhatsApp\nLive Tier & Countdown"]
    RP --> SOLVER["OR-Tools + Valhalla\nDecay-Aware CVRPTW"]
    RP --> LED["Double-Entry Ledger\nCashback + ₹20/Order Billing"]
    RP --> CH["ClickHouse\nReal-Time Ops & FinOps BI"]
    LED --> PGSQL["PostgreSQL 16 + PostGIS\nACID Commerce & Plans"]
```

### 18.5 Diagram 5 — Restaurant Online Onboarding & ₹20/Order Billing Flow
```mermaid
flowchart LR
    START["Owner Starts Online\nOnboarding (Save & Resume)"] --> KYC["OTP + Legal/FSSAI/Bank KYC\n+ Pure-Veg/Hygiene Attestation"]
    KYC --> PLAN["View Commercial Terms\n(One-Time Fee + ₹20/Order Plan)"]
    PLAN --> SIGN["E-Sign Agreement &\nPay Onboarding Fee"]
    SIGN --> VERIFY["Ops Verification\n(Approved -> Active)"]
    VERIFY --> METER["Order Fulfilled Event\n(Eligible Status Check)"]
    METER --> RATE["Lookup Versioned Rate\n(merchant_pricing_plans)"]
    RATE --> INV["Monthly Usage Invoice\n(Eligible Orders × ₹20 + Tax)"]
    ADMIN["Finance Admin\n(Maker-Checker Simulation)"] -.->|"Effective-Dated Update"| RATE
```

### 18.6 Diagram 6 — Double-Entry Financial Ledger Flow
```mermaid
flowchart LR
    PAY["Customer UPI Payment\n(Order ID + Idempotency Key)"] --> ESC["Nom Nom Escrow\nClearing Account"]
    ESC -->|"Food Subtotal - Batch Disc"| MERCH["Merchant Payable\nAccount (T+1)"]
    ESC -->|"Net Delivery Fee"| RIDER["Rider Payout\nAccount"]
    ESC -->|"Tier 2/3 Unlock Diff"| WALLET["Customer Wallet\n(Wave Cashback)"]
    MERCH -->|"₹20 / Fulfilled Order"| RENTAL["Nom Nom Platform\nUsage Rental Revenue"]
    ESC -->|"GST / TDS"| TAX["Statutory Tax\nLiability Account"]
```

### 18.7 Diagram 7 — Temporal.io + TigerBeetle Durable Wave Saga (Zero Lock Contention)
```mermaid
sequenceDiagram
    autonumber
    participant GW as API Gateway
    participant TEMP as Temporal.io Cluster
    participant LOCK as Redis Redlock
    participant TB as TigerBeetle Ledger
    participant PG as PostgreSQL (Control Plane)
    participant CQRS as ClickHouse / Redis Read

    GW->>TEMP: Start MealWaveWorkflow(wave_id)
    GW->>TEMP: Signal JoinWave(user_id, order_id, ₹280)
    TEMP->>LOCK: Acquire Slot Lock (Flash/Capacity Key, 5s TTL)
    LOCK-->>TEMP: Slot Reserved
    TEMP->>TB: CreatePendingTransfer(Customer -> Escrow, ₹280, 128-bit ID)
    TB-->>TEMP: Pending Hold Confirmed (Zero RDBMS Row Lock)
    TEMP->>PG: Persist Order Metadata + Wave Member
    TEMP->>CQRS: Async Materialize Live Tier Count
    Note over TEMP: Wave Cutoff Timer Fires (Durable Sleep)
    alt Tier 2 Unlocked (5+ Participants)
        TEMP->>TB: PostPendingTransfer(₹259) + VoidExcess(₹21 Cashback)
        TEMP->>PG: Mark Wave Confirmed & Emit KDS Batch
    else Restaurant Rejects / Timeout
        TEMP->>TB: VoidPendingTransfer (Instant Compensation Saga)
        TEMP->>PG: Mark Wave Cancelled + Notify Users
    end
```

### 18.8 Diagram 8 — Futuristic Agentic AI & Smart Locker / Autonomous Fulfilment
```mermaid
flowchart LR
    V["Voice / Wearable / App\n'Join Jain Biryani wave < ₹250'"] --> PA["Planner Agent\n(Dietary Shield + H3 + Thermal Check)"]
    PA --> EA["Executor Agent\n(Cart + 1-Tap UPI Human-in-Loop)"]
    EA --> KDS["Restaurant KDS\n(Automated / QR Thermal Crate)"]
    KDS --> DISPATCH["OR-Tools + Valhalla\n(Human Rider OR Autonomous Drone/Bot)"]
    IOT["IoT Crate Telemetry\n(MQTT Temp + Tamper QR)"] -.->|"Live Temp Alert"| DISPATCH
    DISPATCH --> LOCKER["Society Smart Heated Locker\n(NFC / 6-Digit QR Hatch Open)"]
```

---

## 19. Use Case Model

| Use Case ID | Use Case | Primary Actor | Key Outcome |
| :--- | :--- | :--- | :--- |
| `UC-001` | Register / Login & Consent | Customer | Authenticated session + DPDP consent recorded. |
| `UC-002` | Set Dietary Preference & Shield | Customer | Veg/Non-Veg/Both + optional Jain/Pure-Veg filter saved. |
| `UC-003` | Search Dish & Emit H3 Intent | Customer | Sub-20ms filtered results + ephemeral H3 intent logged. |
| `UC-004` | Receive Wave / Anchor Invitation | Customer | Live popup or WhatsApp card with Tier & saving info. |
| `UC-005` | Join Wave (Doorstep or Hub Drop) | Customer | Individual cart & payment linked to Wave ID. |
| `UC-006` | Unlock Tier & Credit Cashback | System | Retroactive Wallet/UPI cashback on Tier 2/3 unlock. |
| `UC-007` | Launch Flash Surplus Wave | Restaurant | 15-min discounted surplus wave broadcast to H3 cell. |
| `UC-008` | Accept & Prepare Batch Ticket | Restaurant | Consolidated prep + participant QR-sealed bags. |
| `UC-009` | Execute Corridor / Hub-Drop Route | Delivery Partner | Decay-safe multi-stop or single gate-drop delivery. |
| `UC-010` | Manage Versioned ₹20/Order Plan | Finance Admin | Effective-dated pricing, simulation & monthly invoice. |

---

## 20. Conceptual & Physical Data Model

| Entity | Key Attributes & Storage Engine |
| :--- | :--- |
| `users` & `preferences` | `user_id` (UUIDv7), `phone_hash`, `food_mode` (`VEG`/`NON_VEG`/`BOTH`), `dietary_tags[]`, `pure_veg_only` (bool), `consent_version` *(PostgreSQL)* |
| `addresses` | `address_id`, `user_id`, `geom` (PostGIS Point), `h3_res9`, `h3_res8`, `is_hub_drop_eligible`, `hub_name` *(PostgreSQL + PostGIS)* |
| `search_intents` | `intent_id`, `user_id`, `dish_cluster_id`, `outlet_id`, `h3_res9`, `expires_at` *(Redis Streams, 15m TTL)* |
| `meal_waves` | `wave_id`, `wave_type` (`STANDARD`/`ANCHOR`/`CORRIDOR`/`SURPLUS`), `h3_res9`, `outlet_ids[]`, `tier_level`, `cutoff_at`, `capacity`, `status` *(PostgreSQL + Redis)* |
| `wave_members` | `wave_id`, `user_id`, `order_id`, `drop_mode` (`DOORSTEP`/`HUB_DROP`), `joined_at`, `cashback_credited` *(PostgreSQL)* |
| `orders` & `order_lines` | `order_id`, `wave_id`, `user_id`, `outlet_id`, `subtotal`, `delivery_fee`, `tier_discount`, `final_payable`, `idempotency_key`, `status` *(PostgreSQL)* |
| `ledger_entries` | `entry_id`, `account_id`, `order_id`, `wave_id`, `debit`, `credit`, `currency`, `entry_type` (`ORDER_PAY`/`CASHBACK`/`USAGE_RENTAL_20`/`SETTLEMENT`), `created_at` *(Immutable Ledger)* |
| `merchant_pricing_plans` | `plan_id`, `outlet_id`, `onboarding_fee`, `per_order_rate` (default `20.00`), `effective_from`, `effective_to`, `approved_by`, `version` *(PostgreSQL)* |
| `delivery_routes` | `route_id`, `rider_id`, `wave_id`, `stop_sequence_json`, `max_thermal_decay_min`, `qr_seal_ids[]`, `status` *(PostgreSQL + TimescaleDB)* |

### 20.2 Production SQL Schema Preview (Control Plane — PostgreSQL 16 + PostGIS)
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
    per_order_rate NUMERIC(10,2) NOT NULL DEFAULT 20.00, -- Configurable; never hard-coded
    effective_from TIMESTAMPTZ NOT NULL,
    effective_to TIMESTAMPTZ,
    approved_by UUID NOT NULL,
    version INT NOT NULL
);
```

---

## 21. Production Technology Stack & Solution Architecture

| Layer | Recommended Technology | Why This Choice? |
| :--- | :--- | :--- |
| **Customer & Rider Mobile Apps** | **Flutter 3.x (Dart)** | Single codebase for iOS, Android & PWA; 60fps animations for live wave countdowns; offline-first SQLite for riders. |
| **Web, Restaurant KDS & Admin** | **Next.js 15 (React 19, TypeScript, Tailwind)** | SSR/RSC performance, instant web ordering, and responsive KDS/FinOps dashboards. |
| **API Gateway & Real-Time** | **Kong / Envoy + WebSockets / SSE** | Rate limiting, JWT auth, mTLS, and sub-second live wave participant/tier updates. |
| **Matching & VRP Engine** | **Go (Golang) + Uber H3 + Google OR-Tools** | Go handles 50k+ concurrent goroutines for H3 matching in `<15ms`; OR-Tools solves multi-drop/corridor CVRPTW with thermal decay constraints. |
| **Maps & Routing Engine** | **Valhalla (OpenStreetMap) + Mapbox/Google Fallback** | Self-hosted Valhalla cuts routing API costs by 80%+ while supporting custom bike/scooter speeds. |
| **Commerce, Billing & Ledger API** | **TypeScript (NestJS / Fastify) + Python (FastAPI)** | Clean domain-driven modules for onboarding, checkout, webhooks, and versioned ₹20/order billing. |
| **Search & Semantic Discovery** | **Typesense + pgvector / Qdrant** | Sub-20ms typo-tolerant menu search + vector embeddings for dish compatibility matching. |
| **Event Backbone & Cache** | **Redpanda (Kafka-compatible) + Redis Cluster** | Redpanda gives Kafka durability in a single C++ binary; Redis Streams powers 15-min ephemeral intents. |
| **Primary & Analytical DBs** | **PostgreSQL 16 (PostGIS) + ClickHouse** | Postgres for ACID commerce & spatial zones; ClickHouse for real-time wave conversion & unit-economics dashboards. |
| **AI / ML Stack** | **Python (PyTorch / LightGBM / Ray)** | Predicts H3 demand ripples for Anchor Waves and dynamically tunes cutoff windows. |
| **Payments & India Stack** | **Razorpay / Cashfree + NPCI UPI Intent + ONDC (Beckn)** | Native 1-tap UPI, Route split settlements, and open-network readiness. |
| **Messaging** | **WhatsApp Business Cloud API + FCM / APNs** | Enables 1-tap WhatsApp Wave Joining + reliable push notifications. |
| **Workflow & Saga Orchestrator** | **Temporal.io** | Durable execution for Wave cutoff timers, restaurant SLAs, and zero-failure compensation sagas. |
| **Financial Data Plane (OLTP)** | **TigerBeetle** | Microsecond double-entry ledger with 128-bit IDs, zero row-lock contention, and two-phase pending holds. |
| **Concurrency & CQRS** | **Redis Redlock + CQRS Materializer** | Protects Flash Surplus & last-slot Tier capacity; separates read-heavy H3 browsing from transactional writes. |
| **Agentic AI & Voice** | **Python (LangGraph / MCP Server) + Whisper** | Planner & Executor multi-agent voice-to-wave ordering with human-in-the-loop UPI confirmation. |
| **IoT & Smart Lockers** | **MQTT (EMQX) + TimescaleDB** | Streams live thermal crate temperatures and triggers Society Smart Heated Locker hatch unlocks. |
| **Cloud, IaC & Observability** | **Kubernetes (EKS/GKE) + Terraform + OpenTelemetry + Grafana/Loki/Tempo** | Reproducible infra, distributed tracing across `intent_id -> wave_id -> order_id`, and proactive SLA alerting. |

---

## 22. Production Project Folder Structure

Nom Nom uses a **clean, scalable Polyglot Monorepo** (`nom-nom/`) separating client apps, backend microservices, shared contracts, and infrastructure-as-code:

```text
nom-nom/
├── apps/
│   ├── customer-mobile/                 # Flutter 3.x (iOS / Android Customer App)
│   │   ├── lib/
│   │   │   ├── core/                    # Theme, network, auth, analytics, DPDP consent
│   │   │   ├── features/
│   │   │   │   ├── dietary_shield/      # First-login Veg/Non-Veg/Jain/Pure-Veg filter
│   │   │   │   ├── discovery/           # H3 location picker, Typesense search UI
│   │   │   │   ├── meal_wave/           # Live wave popup, Tier bar, countdown, hub-drop
│   │   │   │   ├── checkout/            # Individual cart, UPI Intent, wallet cashback
│   │   │   │   └── tracking/            # Live route map, QR PoD / Gate Hub pickup code
│   │   └── pubspec.yaml
│   ├── rider-mobile/                    # Flutter 3.x (Offline-First Delivery Partner App)
│   │   ├── lib/
│   │   │   ├── features/
│   │   │   │   ├── route_offers/        # Single, Corridor, & Hub-Drop job cards
│   │   │   │   ├── navigation/          # Valhalla turn-by-turn + thermal SLA timer
│   │   │   │   ├── qr_scanner/          # Tamper-seal pickup & Hub-Drop PoD scanner
│   │   │   │   └── earnings/            # Route payouts & density incentives
│   │   └── pubspec.yaml
│   └── web-portal/                      # React 18 + Tailwind + Next.js 15 App Router
│       ├── public/
│       │   ├── index.html               # Customer App (Login/Logout, Dietary Shield, Wave Cart), KDS & Rider
│       │   ├── admin.html               # Full-Control RBAC Enterprise Admin (CRUD, Pricing, Ledger, IoT)
│       │   ├── mobile-preview.html      # Interactive Customer & Rider Mobile App Simulators
│       │   └── images/paneer_biryani.jpg
│       ├── src/app/                     # Next.js 15 App Router pages ((customer), (restaurant), (admin))
│       └── package.json
│
├── services/
│   ├── matching-engine/                 # Go (Golang) — Ultra-low-latency H3 & Wave Core
│   │   ├── cmd/server/main.go
│   │   ├── internal/
│   │   │   ├── h3index/                 # Uber H3 Res-9 / Res-8 spatial bucketing
│   │   │   ├── intent_consumer/         # Redis Streams consumer (15m TTL intents)
│   │   │   ├── wave_matcher/            # Same-outlet, Anchor, & 500m Corridor matching
│   │   │   ├── tier_calculator/         # Dynamic Tier 1/2/3 & margin floor validator
│   │   │   └── ws_hub/                  # Real-time WebSocket broadcaster
│   │   └── go.mod
│   ├── routing-vrp/                     # Python + Go — OR-Tools CVRPTW & Thermal Solver
│   │   ├── solver/
│   │   │   ├── cvrptw.py                # Capacitated VRP with Time Windows
│   │   │   ├── thermal_decay.py         # Item-level decay score enforcement
│   │   │   └── valhalla_client.py       # Self-hosted OSM matrix & ETA client
│   │   └── requirements.txt
│   ├── commerce-api/                    # NestJS (TypeScript) — Core Commerce & Channels
│   │   ├── src/modules/
│   │   │   ├── auth/                    # OTP, JWT, DPDP consent ledger
│   │   │   ├── catalog/                 # Menu sync, Typesense indexer, hygiene tags
│   │   │   ├── cart_checkout/           # Individual carts, revalidation, idempotency
│   │   │   ├── payments/                # Razorpay/Cashfree, UPI Intent, webhooks
│   │   │   └── whatsapp_flows/          # WhatsApp Business 1-tap wave join handler
│   │   └── package.json
│   ├── billing-ledger/                  # TypeScript / Go — TigerBeetle + ₹20/Order Engine
│   │   ├── src/
│   │   │   ├── tigerbeetle_client/      # 128-bit IDs, Pending Holds & Two-Phase Transfers
│   │   │   ├── pricing_engine/          # Versioned, effective-dated plans (₹20 default)
│   │   │   ├── cashback/                # Retroactive Tier 2/3 wallet credit jobs
│   │   │   └── invoicing/               # Monthly merchant PDF/JSON statement generator
│   ├── workflow-orchestrator/           # Go / TypeScript — Temporal.io Durable Sagas
│   │   ├── workflows/
│   │   │   ├── meal_wave_workflow.go    # Durable cutoff timer, Tier recalc & closure
│   │   │   └── order_saga.go            # Payment hold -> KDS -> VRP -> Compensation
│   │   └── activities/
│   ├── ai-agents/                       # Python — Agentic AI Voice-to-Wave (LangGraph + MCP)
│   │   ├── planner_agent.py             # Dietary shield, H3 wave & thermal validation
│   │   ├── executor_agent.py            # Cart staging + 1-tap UPI human-in-loop
│   │   └── mcp_server.py                # Model Context Protocol tool bindings
│   ├── iot-telemetry/                   # Go / MQTT — Thermal Crate & Smart Locker Mesh
│   │   ├── mqtt_ingestor.go             # Crate temp stream -> TimescaleDB alerts
│   │   └── locker_controller.go         # Society Smart Heated Locker QR/NFC unlock
│   ├── ai-ripple/                       # Python (PyTorch / LightGBM)
│   │   ├── models/demand_forecast.py    # H3 spatio-temporal demand predictor
│   │   ├── pipelines/anchor_nudge.py    # Capped neighbour affinity scorer
│   │   └── embeddings/dish_cluster.py   # pgvector semantic dish compatibility
│   └── ondc-adapter/                    # Beckn Protocol (search, select, init, confirm)
│
├── packages/
│   ├── contracts/                       # Protobufs, OpenAPI 3.1 specs & Redpanda Avro schemas
│   ├── h3-shared/                       # Shared H3 geometry & zone constants
│   └── ui-tokens/                       # Shared Nom Nom brand colours, dietary icons & typography
│
├── infra/
│   ├── docker/                          # docker-compose.yml (Postgres, Redis, Redpanda, Temporal, TigerBeetle, Valhalla, ClickHouse)
│   ├── terraform/                       # EKS/GKE, VPC, RDS, ElastiCache, S3 IaC modules
│   ├── k8s/helm/                        # Helm charts & HPA autoscaling per H3 city shard
│   └── observability/                   # OpenTelemetry Collector, Grafana dashboards, Prometheus alerts
│
├── tests/
│   ├── e2e_acceptance_test.mjs          # Node.js E2E Acceptance Suite (AC-001 to AC-007 + Full Admin CRUD)
│   └── test_vrp_and_agents.py           # Python VRP, Thermal Decay, 500m Corridor, AI Ripple & Agentic AI Tests
├── NomNom_Comprehensive_BRD_v9.docx     # Formatted Word BRD Specification
├── package.json / turbo.json / Makefile / .gitignore
```

### 22.1 Step-by-Step Local Run, Testing & GitHub Push Guide

#### Prerequisites
- **Node.js `>= 20`** (verified on `v22.18.0`)
- **Python `>= 3.10`** (verified on `3.14.5`)

#### Step 1: Clone / Open Project Directory
```bash
git clone <your-github-repo-url>
cd nom-nom
```

#### Step 2: Run All Automated Acceptance & Unit Tests
```bash
# 1. Node.js E2E Acceptance Suite (Auth, Dietary Shield, Tier 2 Cashback, KDS, QR/OTP PoD, ₹20/Order Billing, Full Admin CRUD, ONDC, DPDP)
node tests/e2e_acceptance_test.mjs

# 2. Python VRP, Thermal Decay, 500m Corridor, AI Ripple & Agentic AI Tests
python tests/test_vrp_and_agents.py
```

#### Step 3: Start the Live Nom Nom Server & All Web Portals
```bash
node services/commerce-api/src/server.mjs
```
- **`http://localhost:4000/`** — Customer App (Login/OTP `1234`, First-Login Dietary Shield, Dish Search, Quantity Stepper, Wave Join, WhatsApp 1-Tap, Orders & Support) + Restaurant KDS + Delivery Partner.
- **`http://localhost:4000/admin`** — Enterprise RBAC Admin (`PIN: 1234`) with 5 roles (`SUPER_ADMIN`, `OPS_ADMIN`, `FINANCE_ADMIN`, `SUPPORT_ADMIN`, `CONFIG_ADMIN`), full Add/Edit/Delete CRUD, `₹20/order` Maker-Checker Pricing, Double-Entry Ledger CSV Export, and IoT Thermal Telemetry.
- **`http://localhost:4000/mobile-preview`** — Interactive Customer & Rider Mobile App Simulators.
- Runtime state persists automatically to `data/nomnom_state.json` (git-ignored).

#### Step 4: Push to GitHub
```bash
git init
git add .
git commit -m "feat: Nom Nom v9.0 full-stack hyperlocal Meal Wave platform, RBAC admin & BRD"
git branch -M main
git remote add origin <your-github-repo-url>
git push -u origin main
```

#### Step 5: Optional Full Production Infrastructure (Docker + Postgres + Temporal + TigerBeetle + Valhalla)
```bash
docker compose -f infra/docker/docker-compose.yml up -d
make db-migrate && make db-seed
```

---

## 23. Core API & Event Contracts

### 23.1 Wave Invitation Payload (`GET /v1/waves/match` / WebSocket `wave.invited`)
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
  "cutoff_at": "2026-12-13T13:15:00+05:30",
  "disclaimer": "Estimates only until checkout. Orders and payments remain 100% individual."
}
```
*(Notice: Zero peer PII—no names, phone numbers, or flat numbers are ever included.)*

### 23.2 Idempotent Checkout & ₹20/Order Ledger Event (`order.fulfilled`)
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

## 24. Business Rules & Validation

| Rule ID | Business Rule |
| :--- | :--- |
| `BRL-001`–`BRL-014` | *(Preserved from v6)* Mandatory first-login preference; search intent ≠ order; explicit opt-in only; separate cart/order/payment/refund per participant; consolidated restaurant batch with participant breakdown; no PII shared across participants; all overrides audit-logged. |
| `BRL-015`–`BRL-025` | *(Preserved from v6)* Online save-and-resume onboarding; one-time fee separate from monthly usage rental; ₹20/order configurable & never hard-coded; historical invoices locked to effective rate version; no double-counting across parent/child outlets; strict tenant isolation. |
| `BRL-026` | **Thermal Decay Cap**: No multi-drop or corridor route may be formed if projected transit exceeds an item's `max_thermal_decay_minutes`. |
| `BRL-027` | **Retroactive Tier Cashback**: If a wave reaches a higher discount tier after an early participant has paid, the difference is credited to their wallet/UPI upon wave confirmation. |
| `BRL-028` | **Anchor Nudge Frequency Cap**: Max `2` proactive Anchor Wave nudges/day per user, with 1-tap mute. |
| `BRL-029` | **Hub-Drop Verification**: Hub-drop orders require a 6-digit OTP or QR scan at the society gate/locker before `Fulfilled`. |
| `BRL-030` | **Cross-Contamination Integrity**: `Pure Veg Kitchen` outlets must have zero active non-veg SKUs; violations auto-suspend the tag. |
| `BRL-031` | **Surplus Wave Expiry**: Flash Surplus Waves cannot exceed shift-end quantity caps and auto-expire at cutoff. |
| `BRL-032` | **Corridor Pickup Vector**: Cross-restaurant corridor bundling is permitted only when pickup detour ≤ 500m / 3 mins. |

---

## 25. Non-Functional Requirements & SLAs

| Category | Target SLA / Requirement |
| :--- | :--- |
| **Search & Match Latency** | Dish search `< 50 ms` (p95); H3 Wave Match evaluation `< 120 ms` (p95). |
| **Availability** | `99.95%` uptime for Checkout, Payment Webhooks, and Active Wave Closure. |
| **Scalability** | Horizontal auto-scaling by H3 city/zone shard; supports 10,000+ concurrent active waves. |
| **Reliability** | Zero lost payments or double-charges via transactional outbox + Redpanda idempotent consumers. |
| **Accessibility** | WCAG 2.1 AA; colour-independent Veg/Non-Veg/Jain symbols + screen-reader labels. |

---

## 26. Security, Privacy & DPDP Act 2023 Compliance

- **India DPDP Act 2023**: Granular consent for location, search-intent matching, and proactive Anchor nudges; 1-tap consent withdrawal & right-to-erasure (anonymising PII while retaining statutory tax/ledger records).
- **Zero Peer PII**: Wave popups show only anonymised counts, never names, flat numbers, or phone numbers.
- **PCI-DSS & RBAC**: Gateway tokenisation only; immutable audit logs for every pricing change, manual refund, and KYC approval.

---

## 27. Reports, Real-Time Analytics & Observability

- **Funnel & Innovation KPIs**: Intent → Invite → Join → Pay → Fulfilment; Anchor Conversion, Tier 2/3 Unlock Rate, Hub-Drop %, Corridor Share %, Surplus Waste Saved (kg).
- **Financial & Rider KPIs**: Realised Delivery Saving (₹), Net Contribution per Wave, Orders/Rider/Hour, Thermal SLA %, ₹20/Order Monthly Accrual.
- **Distributed Tracing**: OpenTelemetry `trace_id` linking `intent_id -> wave_id -> batch_id -> route_id -> ledger_entry_id`.

---

## 28. External Integrations & ONDC Readiness

| Integration | Purpose | Architecture Notes |
| :--- | :--- | :--- |
| **UPI / Payment Gateway** | UPI Intent, Cards, Wallets, Split Settlements | Razorpay / Cashfree with webhook signature verification & idempotency. |
| **WhatsApp Business Cloud** | 1-Tap Wave Join Flows & Order Alerts | Approved Meta templates + interactive UPI payment links. |
| **Maps & Routing** | Geocoding, H3, Turn-by-Turn, ETA | Self-hosted Valhalla (OSM) + Google/Mapbox fallback. |
| **POS / Aggregator Sync** | Menu, Stock & Batch Ticket Sync | Petpooja / UrbanPiper / Posist webhook adapters. |
| **ONDC (Beckn Protocol)** | Open-Network Supply & Logistics | Adapter layer exposing Nom Nom demand/fulfilment via Beckn APIs. |

---

## 29. Business Model, Unit Economics & North Star KPIs

- **Revenue Streams**: (1) One-Time Restaurant Onboarding Fee, (2) Configurable Monthly Usage Rental (illustrative **₹20 per eligible fulfilled order**), (3) Corporate & Campus Scheduled Waves, (4) Clearly labelled Sponsored Discovery, (5) Optional Doorstep Priority Fee (Hub Drop stays ₹0).
- **North Star Metric**: **Weekly Fulfilled Wave Participant Orders** meeting **Thermal & On-Time SLA** with **Positive Contribution Margin**.

---

## 30. MVP & Phased Product Roadmap & Risks

| Phase | Scope | Exit Criteria |
| :--- | :--- | :--- |
| **Phase 1 — Foundation** | Auth, Dietary Shield, H3 Discovery, Solo Checkout, Online Onboarding + ₹20/Order Billing Engine. | End-to-end solo order + automated monthly invoice verified. |
| **Phase 2 — Meal Wave & Tiers** | H3 Intent Matching, Invitation Popup, Wave Lifecycle, Tier 2/3 Cashback, Consolidated KDS Batch Ticket. | Opt-in waves convert cleanly; retroactive cashback & separate order ownership verified. |
| **Phase 3 — Corridor, Hub Drop & VRP** | OR-Tools + Valhalla Routing, Thermal Decay Scoring, Society-Gate Hub Drop (₹0), QR PoD. | Multi-drop & hub-drop routes meet `<30m` thermal SLA with measurable rider density gain. |
| **Phase 4 — AI Ripple, WhatsApp & Surplus** | LightGBM Anchor Seeding, WhatsApp 1-Tap Join, Flash Surplus Waves, ONDC Beckn Adapter. | Predictive waves lift off-peak density by `>25%`; zero-waste surplus waves live. |

- **Key Risks & Mitigations**: Cold-start sparsity → *AI Anchor Waves + Corridor Waves*; Food warmth degradation → *Thermal Decay VRP weights + QR seals*; Margin erosion on cashback → *Kitchen-funded batch tiers + margin floor check*.

---

## 31. Acceptance Criteria

- **AC-001 (Preference)**: First-time users must select `Veg`, `Non-Veg`, or `Both` before discovery; `Pure Veg Kitchen Only` excludes outlets with any active non-veg SKU.
- **AC-002 (Intent Isolation)**: Redis search intents expire after TTL and never create orders/charges without explicit `Join` + payment.
- **AC-003 (Retroactive Cashback)**: When a wave unlocks Tier 2/3 after Participant A has paid, Participant A receives the exact Tier difference as Wallet/UPI cashback at wave confirmation.
- **AC-004 (Privacy)**: No customer name, phone, or exact flat address is ever returned in peer-facing wave APIs.
- **AC-005 (Thermal & Hub Drop)**: VRP rejects any route exceeding `max_thermal_decay_minutes`; Hub-Drop orders apply ₹0 delivery and require QR/OTP PoD.
- **AC-006 (KDS Batching)**: KDS displays both consolidated SKU totals and individual participant packing stickers.
- **AC-007 (₹20/Order Billing)**: At `₹20` rate and `500` fulfilled orders, monthly rental subtotal equals `₹10,000` before tax; future-dated rate changes never alter historical invoices.

---

## 32. Restaurant Online Onboarding & Configurable Commercial Pricing Model

| Charge Component | Charging Basis | Illustrative Rule | Configuration Requirement |
| :--- | :--- | :--- | :--- |
| **One-Time Onboarding Fee** | Charged once per merchant/outlet. | Payable during onboarding or pre-activation. | Amount, tax, waiver, refundability & timing fully configurable. |
| **Monthly Usage Rental** | `Eligible Orders × Active Per-Order Rate` | **₹20 × eligible orders** (illustrative only). | Rate, eligible status, slabs/tiers, floor/cap, billing cycle & effective dates configurable via Admin UI. |
| **Wave Tier Batch Incentives** | Optional restaurant-funded Tier 2/3 discount. | Opt-in per restaurant/category. | Independently configurable; netted transparently on settlement statement. |

- **Onboarding Lifecycle**: `Draft` → `Submitted` → `Pending Information` / `Under Verification` → `Commercial Acceptance Pending` → `Onboarding Fee Pending` → `Approved – Pending Activation` → `Active` *(or `Suspended` / `Rejected`)*.
- **Controls**: Zero hard-coding (`merchant_pricing_plans`), effective-dated versioning, maker-checker approval, 30-day volume simulation, and order-level drill-down in the Restaurant Commercial Dashboard.

---

## 33. Appendix — End-to-End Workflows & Sign-Off Decisions

### 33.1 End-to-End Scenario: Sector 78 Predictive Biryani Wave + Tier 2 Cashback
1. **Anchor**: Customer A (Sector 78 Tower B) searches *Chicken Biryani* at 1:05 PM, becomes **Wave Anchor**, and pays `₹260 + ₹20 = ₹280` (Tier 1).
2. **AI Ripple + Multi-Channel Joins**: LightGBM nudges 4 opted-in neighbours; Customers B & C join in-app; D joins via **WhatsApp 1-Tap Flow**; E toggles **Society Gate Hub Drop** (`₹0` delivery).
3. **Tier 2 Unlock & Cashback**: At 5 participants, **Tier 2 (8% off = ₹21)** unlocks; A receives `₹21` **Nom Nom Wave Cashback** automatically.
4. **Fulfilment & Ledger**: KDS prints `1 Batch Ticket (5× Biryani)` with 5 QR-sealed bags; OR-Tools + Valhalla routes 1 rider within the 28-min thermal window; double-entry ledger records all 5 payments, `₹21` cashback, and `5 × ₹20 = ₹100` accrued usage rental.

### 33.2 Key Decisions Requiring Business Sign-Off
| Decision Area | Proposed Default for Sign-Off |
| :--- | :--- |
| **H3 Cell & Cutoff** | H3 Res-9 (~174m), 10-minute default wave cutoff, max 1 extension (5 mins). |
| **Wave Tiers** | Tier 1 (2+ orders: shared delivery); Tier 2 (5+ orders: 8% batch discount). |
| **Thermal Decay Caps** | Crispy/Fried: 15 mins; Biryani/Curries: 30 mins; Desserts/Cold: 20 mins. |
| **Hub-Drop Incentive** | ₹0 delivery fee for Society-Gate / Tech-Park Hub Drop; ₹20–₹25 for doorstep. |
| **Restaurant Rental** | ₹20 per `Fulfilled` order; calendar month billing; onboarding fee pre-activation. |
| **DPDP Consent & Nudges** | Max 2 Anchor Wave nudges/day; 15-min Redis TTL on search intents. |
