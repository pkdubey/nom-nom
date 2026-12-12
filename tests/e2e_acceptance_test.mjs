import assert from 'node:assert/strict';
import { NomNomEngine } from '../services/commerce-api/src/engine.mjs';
import { createServer } from '../services/commerce-api/src/server.mjs';
import { toBecknSearchResponse } from '../services/ondc-adapter/src/index.mjs';

console.log('Running Nom Nom E2E Acceptance Suite (AC-001 to AC-007)...');

const eng = new NomNomEngine();

// AC-001: First-login preference prompt & Pure Veg Kitchen Shield (BRL-030)
const authA = eng.authenticate({ userId: 'cust_A', phone: '9999000001', consentAccepted: true });
assert.equal(authA.requiresPreferencePrompt, true, 'First login must prompt preference');
assert.throws(() => eng.searchDishes({ userId: 'cust_A', query: 'Biryani' }), /PREFERENCE_REQUIRED/);

eng.setDietaryPreference('cust_A', { foodMode: 'VEG', dietaryTags: ['JAIN'], pureVegOnly: true });
const vegSearch = eng.searchDishes({ userId: 'cust_A', query: '' });
assert.equal(vegSearch.results.length, 1);
assert.equal(vegSearch.results[0].outletId, 'out_satvik_78', 'Pure Veg Kitchen must exclude mixed kitchens');

// AC-002 & AC-004: Search intent does not create order; Zero peer PII in invitation
eng.setDietaryPreference('cust_A', { foodMode: 'BOTH', dietaryTags: [], pureVegOnly: false });
const discA = eng.searchDishes({ userId: 'cust_A', query: 'Biryani' });
assert.ok(discA.activeWaveMatch, 'Anchor wave should be proposed');
assert.equal(eng.orders.size, 0, 'Search intent must never create an order');
const inviteJson = JSON.stringify(discA.activeWaveMatch);
assert.ok(!inviteJson.includes('9999000001') && !inviteJson.includes('cust_A'), 'Zero peer PII in wave payload');

// AC-003: Sector 78 5-Customer Biryani Wave -> Tier 2 Unlock -> Retroactive Cashback
const waveId = discA.activeWaveMatch.wave_id;
const ordA = eng.joinAndCheckout({ waveId, userId: 'cust_A', quantity: 1, dropMode: 'DOORSTEP', idempotencyKey: 'idem_A_1' });
// Idempotent retry check
const ordARetry = eng.joinAndCheckout({ waveId, userId: 'cust_A', quantity: 1, dropMode: 'DOORSTEP', idempotencyKey: 'idem_A_1' });
assert.equal(ordA.orderId, ordARetry.orderId, 'Idempotency key must prevent duplicate orders');
assert.equal(ordA.finalPayable, 280, 'Tier 1: 260 + 20 delivery');

for (let i = 2; i <= 5; i++) {
  const uid = `cust_${i}`;
  eng.authenticate({ userId: uid, phone: `999900000${i}`, consentAccepted: true });
  eng.setDietaryPreference(uid, { foodMode: 'BOTH' });
  eng.joinAndCheckout({
    waveId, userId: uid, quantity: 1,
    dropMode: i === 5 ? 'HUB_DROP' : 'DOORSTEP',
    hubName: i === 5 ? 'Sector78_TowerB_Gate' : null,
    idempotencyKey: `idem_${uid}_1`,
  });
}

const closeRes = eng.closeWave(waveId);
assert.equal(closeRes.status, 'Confirmed');
assert.equal(closeRes.finalTier.tier, 2, '5 participants unlocks Tier 2 (8% off)');
assert.equal(closeRes.cashbackCredited.length, 3, 'First 3 early joiners receive retroactive cashback; 4th & 5th got Tier 2 upfront');
assert.equal(closeRes.cashbackCredited[0].cashbackInr, 20.8, '8% of ₹260 = ₹20.80 cashback');

// AC-006: Consolidated KDS Batch Ticket
const kds = eng.getKdsBatchTicket(waveId);
assert.equal(kds.consolidatedSummary[0].totalQuantity, 5);
assert.equal(kds.participantTickets.length, 5);

// AC-005 & AC-007: QR PoD Verification + Configurable ₹20/Order Billing (500 orders = ₹10,000)
const podRes = eng.verifyPodAndFulfill(ordA.orderId, { qrSeal: ordA.qrSeal });
assert.equal(podRes.order.status, 'Fulfilled');
assert.equal(podRes.billingMeter.amountInr, 20);

// Simulate 499 more fulfilled orders at ₹20/order -> total 500 = ₹10,000
for (let k = 0; k < 499; k++) {
  eng.ledger.meterFulfilledOrder({
    orderId: `sim_ord_${k}`, waveId, outletId: 'out_paradise_78', fulfilledAt: '2026-12-13T14:00:00Z',
  });
}
const invoice = eng.ledger.generateMonthlyInvoice('out_paradise_78', { includeOnboarding: true });
assert.equal(invoice.eligibleOrderCount, 500);
assert.equal(invoice.usageRentalSubtotalInr, 10000, '500 * ₹20 = ₹10,000');
assert.equal(invoice.oneTimeOnboardingFeeInr, 999);

// One-time fee must NEVER recur on second invoice!
const invoice2 = eng.ledger.generateMonthlyInvoice('out_paradise_78', { includeOnboarding: true });
assert.equal(invoice2.oneTimeOnboardingFeeInr, 0, 'One-time onboarding fee must not recur');

// Future-dated rate change must NOT alter historical billing
eng.ledger.setPricingPlan({
  outletId: 'out_paradise_78', perOrderRate: 25, effectiveFrom: '2027-01-01T00:00:00Z', approvedBy: 'fin_admin',
});
assert.equal(eng.ledger.getActivePlanAt('out_paradise_78', '2026-12-13T14:00:00Z').perOrderRate, 20);
assert.equal(eng.ledger.getActivePlanAt('out_paradise_78', '2027-01-05T00:00:00Z').perOrderRate, 25);

// ONDC Beckn adapter check
const beckn = toBecknSearchResponse(eng.outlets.get('out_paradise_78'), eng.outlets.get('out_paradise_78').menu);
assert.equal(beckn.context.action, 'on_search');

// Corridor Wave (500m check) + KDS Accept/Ready -> Rider Route
const corrWave = eng.createCorridorWave({ primaryOutletId: 'out_paradise_78', secondaryOutletId: 'out_satvik_78' });
assert.equal(corrWave.waveType, 'CORRIDOR');
assert.ok(corrWave.corridorDetourMeters <= 500);

// WhatsApp 1-Tap Flow & Agentic AI Voice-to-Wave
const waRes = eng.handleWhatsAppWaveJoin({ phone: '9876543210', waveId: corrWave.waveId, dropMode: 'HUB_DROP' });
assert.equal(waRes.channel, 'WHATSAPP_FLOW');
assert.ok(waRes.upiIntentUrl.startsWith('upi://pay'));

const voiceRes = eng.planVoiceWave({ userId: 'cust_A', voicePrompt: 'Join a Biryani wave under ₹300' });
assert.ok(voiceRes.recommendedWave);

// KDS Accept -> Preparing -> Ready -> Dispatches Rider Route
eng.closeWave(corrWave.waveId, { allowSoloFallback: true });
eng.kdsAction(corrWave.waveId, 'accept', { prepMinutes: 15 });
const readyRes = eng.kdsAction(corrWave.waveId, 'ready');
assert.ok(readyRes.route.routeId);
assert.equal(readyRes.route.mode, 'CORRIDOR');

// Online Restaurant Onboarding (Draft -> Active -> Searchable)
const draft = eng.saveOnboardingDraft({ restaurantName: 'Noida Spice', ownerName: 'Raj', fssaiNo: 'FSSAI-1' });
const activeRest = eng.completeOnboardingAndActivate(draft.caseId, { acceptedCommercialTerms: true, payOnboardingFee: true });
assert.equal(activeRest.status, 'Active');
assert.ok(eng.outlets.has(activeRest.outletId));

// Maker-Checker 30-Day Simulation
const sim = eng.ledger.simulatePricingImpact('out_paradise_78', 25);
assert.equal(sim.deltaInr, 2500);

// Hub-Drop 6-Digit Locker OTP PoD verification (BRL-029)
assert.ok(waRes.order.lockerOtp && waRes.order.lockerOtp.length === 6);
const otpPod = eng.verifyPodAndFulfill(waRes.order.orderId, { lockerOtp: waRes.order.lockerOtp });
assert.equal(otpPod.order.status, 'Fulfilled');

// KDS Item OOS auto-refunds affected wave orders (FR-012)
const oosWave = eng.createWave({ outletId: 'out_paradise_78', itemId: 'itm_fries', h3Cell: '893da10b4c7ffff' });
const oosOrd = eng.joinAndCheckout({ waveId: oosWave.waveId, userId: 'cust_A', idempotencyKey: 'idem_oos_1' });
const oosRes = eng.markWaveItemUnavailable(oosWave.waveId, 'itm_fries');
assert.equal(oosRes.affectedOrders[0], oosOrd.orderId);
assert.equal(eng.orders.get(oosOrd.orderId).status, 'CANCELLED_ITEM_OOS');

// Anchor Nudge Daily Cap + Mute (BRL-028) & DPDP Right-to-Erasure (Section 26)
eng.muteAnchorNudges('cust_2', true);
const nudges = eng.sendAnchorNudges(waveId);
assert.ok(!nudges.nudgedUsers.includes('cust_2'), 'Muted user must not be nudged');
const dpdp = eng.eraseUserPii('cust_2');
assert.equal(dpdp.piiErased, true);
assert.equal(dpdp.ledgerRetained, true);

// Admin Zero-Deploy Config + Support Ticket Resolve
const cfg = eng.updateConfig({ waveCutoffMin: 12, corridorRadiusM: 450 });
assert.equal(cfg.waveCutoffMin, 12);
const tkt = eng.createSupportTicket({ orderId: ordA.orderId, userId: 'cust_A', issueType: 'LATE', description: 'Delay' });
const resolvedTkt = eng.resolveSupportTicket(tkt.ticketId, { resolution: 'REFUND_APPROVED' });
assert.equal(resolvedTkt.status, 'RESOLVED');

// Admin RBAC, Outlet Suspend/Activate, Menu CRUD, Order Override & Wallet Credit
const admLogin = eng.adminLogin({ adminId: 'ops_admin', pin: '1234' });
assert.equal(admLogin.role, 'OPS_ADMIN');
const newAdm = eng.upsertAdminUser({ adminId: 'ops_2', name: 'Ops 2', role: 'OPS_ADMIN' });
assert.equal(newAdm.role, 'OPS_ADMIN');

const addedDish = eng.addMenuItem('out_paradise_78', { name: 'Mutton Biryani', priceInr: 320, foodType: 'NON_VEG' });
assert.ok(addedDish.itemId);
eng.updateMenuItem('out_paradise_78', addedDish.itemId, { available: false, priceInr: 340 });
assert.equal(eng.outlets.get('out_paradise_78').menu.find((m) => m.itemId === addedDish.itemId).available, false);

eng.updateOutletStatus('out_satvik_78', { status: 'Suspended' });
assert.equal(eng.outlets.get('out_satvik_78').status, 'Suspended');
eng.updateOutletStatus('out_satvik_78', { status: 'Active' });

const cred = eng.adminCreditWallet('cust_A', { amountInr: 50 });
assert.ok(cred.walletBalance >= 50);

// Full Delete CRUD checks (Menu Item, Outlet, Wave, User, Admin)
eng.deleteMenuItem('out_paradise_78', addedDish.itemId);
assert.equal(eng.outlets.get('out_paradise_78').menu.some((m) => m.itemId === addedDish.itemId), false);
eng.deleteAdminUser('ops_2');
assert.equal(eng.adminUsers.has('ops_2'), false);
eng.deleteUser('cust_5');
assert.equal(eng.users.has('cust_5'), false);

// IoT Thermal Crate Telemetry Alert (< 55°C triggers alert)
const iotOk = eng.recordThermalTelemetry(readyRes.route.routeId, { tempCelsius: 62.0 });
assert.equal(iotOk.thermalAlert, false);
const iotAlert = eng.recordThermalTelemetry(readyRes.route.routeId, { tempCelsius: 51.0 });
assert.equal(iotAlert.thermalAlert, true);

// HTTP Server, ONDC & Full Web UI smoke test
const srv = createServer();
await new Promise((resolve) => srv.listen(0, resolve));
const port = srv.address().port;
const html = await fetch(`http://localhost:${port}/`).then((r) => r.text());
assert.ok(html.includes('NOM NOM') && html.includes('1-Click Demo'));
const adminHtml = await fetch(`http://localhost:${port}/admin`).then((r) => r.text());
assert.ok(adminHtml.includes('NOM NOM ADMIN'));
const mobHtml = await fetch(`http://localhost:${port}/mobile-preview`).then((r) => r.text());
assert.ok(mobHtml.includes('Customer App (Flutter Mirror)'));
const ondcSearch = await fetch(`http://localhost:${port}/ondc/search`, { method: 'POST', body: '{}' }).then((r) => r.json());
assert.equal(ondcSearch.context.action, 'on_search');
const otpSend = await fetch(`http://localhost:${port}/v1/auth/otp/send`, { method: 'POST', body: JSON.stringify({ phone: '9876543210' }) }).then((r) => r.json());
assert.equal(otpSend.otpSent, true);
const logoutRes = await fetch(`http://localhost:${port}/v1/auth/logout`, { method: 'POST', body: JSON.stringify({ userId: 'cust_A' }) }).then((r) => r.json());
assert.equal(logoutRes.loggedOut, true);
const admHttp = await fetch(`http://localhost:${port}/v1/admin/login`, { method: 'POST', body: JSON.stringify({ adminId: 'super_admin', pin: '1234' }) }).then((r) => r.json());
assert.equal(admHttp.role, 'SUPER_ADMIN');
const stateHttp = await fetch(`http://localhost:${port}/v1/state`).then((r) => r.json());
assert.ok(Array.isArray(stateHttp.users) && Array.isArray(stateHttp.outlets) && Array.isArray(stateHttp.adminUsers));
const imgRes = await fetch(`http://localhost:${port}/images/paneer_biryani.jpg`);
assert.equal(imgRes.status, 200);
const health = await fetch(`http://localhost:${port}/health`).then((r) => r.json());
assert.equal(health.status, 'ok');
srv.close();

console.log('ALL NOM NOM E2E ACCEPTANCE TESTS PASSED!');
