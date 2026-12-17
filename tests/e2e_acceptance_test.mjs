import assert from 'node:assert/strict';
import { NomNomEngine } from '../backend/api/src/engine.mjs';
import { createServer } from '../backend/api/src/server.mjs';
import { toBecknSearchResponse } from '../backend/ondc/src/index.mjs';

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
assert.equal(ordA.deliveryFee, eng.computeDynamicDeliveryFee({ h3Cell: eng.waves.get(waveId).h3Cell }).feeInr, 'Order fee must match the dynamic fee quote');
assert.equal(ordA.finalPayable, 260 + ordA.deliveryFee, 'Tier 1: item subtotal plus quoted delivery fee');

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
assert.equal(eng.getOrderHistory('cust_A', { status: 'FULFILLED', search: ordA.orderId }).orders[0].orderId, ordA.orderId);
assert.equal(eng.getOrderHistory('cust_A', { status: 'ACTIVE', search: ordA.orderId }).total, 0);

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
assert.equal(eng.updateRouteProgress(readyRes.route.routeId, 'rider_ravi_78', 'PICKED_UP').status, 'PICKED_UP');
assert.equal(eng.updateRouteProgress(readyRes.route.routeId, 'rider_ravi_78', 'AT_HUB').status, 'AT_HUB');
assert.throws(() => eng.updateRouteProgress(readyRes.route.routeId, 'rider_ravi_78', 'ASSIGNED'), /cannot move backwards/);
const liveTrack = eng.getLiveOrderTracking(waRes.order.orderId);
assert.equal(liveTrack.phase, 'Rider arrived at the delivery hub');
assert.equal(liveTrack.riderLocation, null, 'Tracking must not report a fabricated GPS position');

eng.setOutletHours('out_satvik_78', {
  schedule: { tue: { open: '17:00', close: '20:00' } },
  timezone: 'Europe/Paris',
});
assert.equal(eng.isOutletOpen('out_satvik_78', new Date('2026-12-15T17:00:00Z')).isOpen, true, 'Hours use the outlet local time zone');
eng.setOutletHours('out_satvik_78', {
  schedule: { tue: { open: '22:00', close: '02:00' } },
  timezone: 'UTC',
});
assert.equal(eng.isOutletOpen('out_satvik_78', new Date('2026-12-16T01:00:00Z')).isOpen, true, 'Overnight schedules stay open after midnight');
assert.throws(() => eng.setOutletHours('out_satvik_78', { schedule: {}, timezone: 'Not/A_Timezone' }), RangeError);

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

// Saved Addresses with H3 Res-9 Mapping (FR-003) & BRL-026 Thermal Split
const addr = eng.addAddress('cust_A', { label: 'Sector 78 Tower C', isHubDropEligible: true });
assert.ok(addr.addressId && addr.h3Res9);

const friesWave = eng.createWave({ outletId: 'out_paradise_78', itemId: 'itm_fries', h3Cell: '893da10b4c7ffff' });
eng.joinAndCheckout({ waveId: friesWave.waveId, userId: 'cust_A', dropMode: 'DOORSTEP', idempotencyKey: 'fries_1' });
eng.joinAndCheckout({ waveId: friesWave.waveId, userId: 'cust_2', dropMode: 'DOORSTEP', idempotencyKey: 'fries_2' });
eng.closeWave(friesWave.waveId);
const friesReady = eng.kdsAction(friesWave.waveId, 'ready');
assert.equal(friesReady.route.thermalSplitApplied, true, 'BRL-026 must split 19m route exceeding 12m Fries cap');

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
assert.ok(html.includes('<div id="root"></div>') && html.includes('nomnom_logo.png'));
const assetMatch = html.match(/\/assets\/[^"']+\.js/);
assert.ok(assetMatch, 'Built React bundle must be referenced');
const assetRes = await fetch(`http://localhost:${port}${assetMatch[0]}`);
assert.equal(assetRes.status, 200);
const bundleJs = await assetRes.text();
assert.ok(bundleJs.includes('Restaurant Partner Login') && bundleJs.includes('Delivery Partner Login') && bundleJs.includes('Nom Nom Ops'));
const logoRes = await fetch(`http://localhost:${port}/images/nomnom_logo.png`);
assert.equal(logoRes.status, 200);
for (const spaRoute of ['/admin', '/restaurant', '/rider', '/mobile-preview']) {
  const res = await fetch(`http://localhost:${port}${spaRoute}`);
  assert.equal(res.status, 200);
}
const ondcSearch = await fetch(`http://localhost:${port}/ondc/search`, { method: 'POST', body: '{}' }).then((r) => r.json());
assert.equal(ondcSearch.context.action, 'on_search');
const otpSend = await fetch(`http://localhost:${port}/v1/auth/otp/send`, { method: 'POST', body: JSON.stringify({ phone: '9876543210' }) }).then((r) => r.json());
assert.equal(otpSend.otpSent, true);
assert.ok(otpSend.devOtpHint && otpSend.devOtpHint.length === 4);

// Reject wrong OTP
const badVerify = await fetch(`http://localhost:${port}/v1/auth/otp/verify`, {
  method: 'POST',
  body: JSON.stringify({ phone: '9876543210', otp: '0000' }),
});
assert.equal(badVerify.status, 400);

// Accept dynamic OTP
const goodVerify = await fetch(`http://localhost:${port}/v1/auth/otp/verify`, {
  method: 'POST',
  body: JSON.stringify({ phone: '9876543210', otp: otpSend.devOtpHint, name: 'Aarav', consentAccepted: true }),
}).then((r) => r.json());
assert.ok(goodVerify.sessionToken && goodVerify.user.name === 'Aarav');

// Guest discovery without login (Swiggy/Zomato landing page)
const guestSearch = await fetch(`http://localhost:${port}/v1/discovery/search?userId=guest&query=`).then((r) => r.json());
assert.ok(Array.isArray(guestSearch.results) && guestSearch.results.length >= 3);
const logoutRes = await fetch(`http://localhost:${port}/v1/auth/logout`, { method: 'POST', body: JSON.stringify({ userId: 'cust_A' }) }).then((r) => r.json());
assert.equal(logoutRes.loggedOut, true);
const admHttp = await fetch(`http://localhost:${port}/v1/admin/login`, { method: 'POST', body: JSON.stringify({ adminId: 'super_admin', pin: '1234' }) }).then((r) => r.json());
assert.equal(admHttp.role, 'SUPER_ADMIN');
const stateHttp = await fetch(`http://localhost:${port}/v1/state`).then((r) => r.json());
assert.ok(Array.isArray(stateHttp.users) && Array.isArray(stateHttp.outlets) && Array.isArray(stateHttp.adminUsers) && Array.isArray(stateHttp.onboardingCases) && Array.isArray(stateHttp.riders));
const imgRes = await fetch(`http://localhost:${port}/images/paneer_biryani.jpg`);
assert.equal(imgRes.status, 200);
const health = await fetch(`http://localhost:${port}/health`).then((r) => r.json());
assert.equal(health.status, 'ok');

// New README v10.0 differentiators: Feast Cart, MealPass, Hot-Zones, Steel-Tiffin, & IoT <55C Auto-Refund
const hotZones = await fetch(`http://localhost:${port}/v1/hot-zones`).then((r) => r.json());
assert.ok(hotZones.waves.length > 0 && hotZones.waves[0].dineInPriceParity === true && hotZones.waves[0].etaMinutes === 10);

const feast = await fetch(`http://localhost:${port}/v1/feast-cart/checkout`, {
  method: 'POST',
  body: JSON.stringify({
    userId: 'cust_A',
    dropMode: 'HUB_DROP',
    steelTiffinOptIn: true,
    items: [
      { outletId: 'out_paradise_78', itemId: 'itm_paneer_biryani', qty: 1 },
      { outletId: 'out_satvik_78', itemId: 'itm_jain_thali', qty: 1 },
    ],
  }),
}).then((r) => r.json());
assert.equal(feast.outletsCount, 2);
assert.equal(feast.order.deliveryFee, 0);
assert.equal(feast.order.packagingFee, 0);
assert.equal(feast.steelTiffin.issued, 1);

const retTiffin = await fetch(`http://localhost:${port}/v1/steel-tiffin/return`, {
  method: 'POST',
  body: JSON.stringify({ userId: 'cust_A', count: 1 }),
}).then((r) => r.json());
assert.equal(retTiffin.returned, 1);

const mp = await fetch(`http://localhost:${port}/v1/mealpass/subscribe`, {
  method: 'POST',
  body: JSON.stringify({ userId: 'cust_A', planType: 'WEEKDAY_LUNCH', slotTime: '13:05' }),
}).then((r) => r.json());
assert.equal(mp.pricePerMealInr, 99);
assert.equal(mp.status, 'ACTIVE');

// IoT <55C Auto-Refund test on seeded route
const stateBeforeIot = await fetch(`http://localhost:${port}/v1/state`).then((r) => r.json());
if (stateBeforeIot.routes.length > 0) {
  const testRouteId = stateBeforeIot.routes[0].routeId;
  const iotRes = await fetch(`http://localhost:${port}/v1/iot/thermal-reading`, {
    method: 'POST',
    body: JSON.stringify({ routeId: testRouteId, tempCelsius: 51.0 }),
  }).then((r) => r.json());
  assert.equal(iotRes.thermalAlert, true);
}
// Swiggy/Zomato Parity: Promo Coupons, Order Star Rating, Rider Duty & Instant UPI Payout
const couponRes = await fetch(`http://localhost:${port}/v1/coupons/apply`, {
  method: 'POST',
  body: JSON.stringify({ code: 'NOMNOM50', amountInr: 260 }),
}).then((r) => r.json());
assert.equal(couponRes.discountInr, 50);

const rateRes = await fetch(`http://localhost:${port}/v1/orders/${feast.order.orderId}/rate`, {
  method: 'POST',
  body: JSON.stringify({ stars: 5, review: 'Fresh & hot', userId: 'cust_A' }),
}).then((r) => r.json());
assert.equal(rateRes.rating, 5);

const dutyRes = await fetch(`http://localhost:${port}/v1/rider/duty`, {
  method: 'POST',
  body: JSON.stringify({ riderId: 'rider_ravi_78', status: 'ON_DUTY' }),
}).then((r) => r.json());
assert.equal(dutyRes.status, 'ON_DUTY');

const riderRegRes = await fetch(`http://localhost:${port}/v1/rider/register`, {
  method: 'POST',
  body: JSON.stringify({ name: 'Vikram Rider', phone: '9876543211', vehicleType: 'EV Scooter', licenseNo: 'DL-2026', upiId: 'vikram@okaxis' }),
}).then((r) => r.json());
assert.ok(riderRegRes.riderId && riderRegRes.kycStatus === 'VERIFIED');

const riderPatchRes = await fetch(`http://localhost:${port}/v1/admin/riders/${riderRegRes.riderId}`, {
  method: 'PATCH',
  body: JSON.stringify({ kycStatus: 'SUSPENDED', actor: 'ops_admin' }),
}).then((r) => r.json());
assert.equal(riderPatchRes.kycStatus, 'SUSPENDED');

const riderDelRes = await fetch(`http://localhost:${port}/v1/admin/riders/${riderRegRes.riderId}`, {
  method: 'DELETE',
  body: JSON.stringify({ actor: 'ops_admin' }),
}).then((r) => r.json());
assert.equal(riderDelRes.deleted, true);

const payRes = await fetch(`http://localhost:${port}/v1/rider/payout`, {
  method: 'POST',
  body: JSON.stringify({ riderId: 'rider_ravi_78', amountInr: 685, upiId: 'ravi@okaxis' }),
}).then((r) => r.json());
assert.equal(payRes.status, 'SETTLED_INSTANT_UPI');

// Strict GPS nearby restaurant filtering (5 km radius)
const noidaNearby = await fetch(`http://localhost:${port}/v1/discovery/search?userId=guest&lat=28.5672&lon=77.3881&radiusKm=5`).then((r) => r.json());
assert.ok(noidaNearby.results.length >= 3 && noidaNearby.results[0].distanceKm <= 5);
const blrNearby = await fetch(`http://localhost:${port}/v1/discovery/search?userId=guest&lat=13.0358&lon=77.5970&radiusKm=5`).then((r) => r.json());
assert.equal(blrNearby.results.length, 0);

// Swiggy/Zomato style Partner OTP & Email Admin Login
const riderOtpSend = await fetch(`http://localhost:${port}/v1/auth/otp/send`, {
  method: 'POST',
  body: JSON.stringify({ phone: '9876543210' }),
}).then((r) => r.json());
const riderOtpVerify = await fetch(`http://localhost:${port}/v1/rider/auth/otp/verify`, {
  method: 'POST',
  body: JSON.stringify({ phone: '9876543210', otp: riderOtpSend.devOtpHint }),
}).then((r) => r.json());
assert.equal(riderOtpVerify.rider.riderId, 'rider_ravi_78');

const restOtpSend = await fetch(`http://localhost:${port}/v1/auth/otp/send`, {
  method: 'POST',
  body: JSON.stringify({ phone: '9811111111' }),
}).then((r) => r.json());
const restOtpVerify = await fetch(`http://localhost:${port}/v1/restaurant/auth/otp/verify`, {
  method: 'POST',
  body: JSON.stringify({ phone: '9811111111', otp: restOtpSend.devOtpHint }),
}).then((r) => r.json());
assert.equal(restOtpVerify.outlet.outletId, 'out_paradise_78');

const adminEmailRes = await fetch(`http://localhost:${port}/v1/admin/login`, {
  method: 'POST',
  body: JSON.stringify({ identifier: 'super@nomnom.in', pin: '1234' }),
}).then((r) => r.json());
assert.equal(adminEmailRes.adminId, 'super_admin');

const adminOtpSend = await fetch(`http://localhost:${port}/v1/admin/auth/otp/send`, {
  method: 'POST',
  body: JSON.stringify({ identifier: 'super@nomnom.in' }),
}).then((r) => r.json());
const adminOtpVerify = await fetch(`http://localhost:${port}/v1/admin/auth/otp/verify`, {
  method: 'POST',
  body: JSON.stringify({ identifier: 'super@nomnom.in', otp: adminOtpSend.devOtpHint }),
}).then((r) => r.json());
assert.equal(adminOtpVerify.adminId, 'super_admin');

const quickOrderRes = await fetch(`http://localhost:${port}/v1/orders/quick-wave`, {
  method: 'POST',
  body: JSON.stringify({ userId: 'cust_A', outletId: 'out_paradise_78', itemId: 'itm_paneer_biryani', qty: 1, dropMode: 'HUB_DROP' }),
}).then((r) => r.json());
assert.ok(quickOrderRes.orderId && quickOrderRes.itemId === 'itm_paneer_biryani');

const photoTicketRes = await fetch(`http://localhost:${port}/v1/support/tickets`, {
  method: 'POST',
  body: JSON.stringify({
    orderId: quickOrderRes.orderId,
    userId: 'cust_A',
    issueType: 'ITEM_ISSUE',
    description: 'Spilled item photo',
    photoDataUrl: 'data:image/jpeg;base64,/9j/4AAQSkZJRg==',
  }),
}).then((r) => r.json());
assert.ok(photoTicketRes.ticketId && photoTicketRes.photoDataUrl.startsWith('data:image/jpeg'));

await fetch(`http://localhost:${port}/v1/auth/otp/verify`, {
  method: 'POST',
  body: JSON.stringify({ userId: 'cust_A', phone: '9999000001', consentAccepted: true }),
});
const profPatchRes = await fetch(`http://localhost:${port}/v1/users/profile`, {
  method: 'PATCH',
  body: JSON.stringify({ userId: 'cust_A', name: 'Pavan Kumar', email: 'pavan@nomnom.in', defaultDropMode: 'HUB_DROP' }),
}).then((r) => r.json());
assert.equal(profPatchRes.name, 'Pavan Kumar');

const favoriteToggle = await fetch(`http://localhost:${port}/v1/favorites/toggle`, {
  method: 'POST',
  body: JSON.stringify({ userId: 'cust_A', type: 'dish', id: 'itm_biryani' }),
}).then((r) => r.json());
assert.ok(favoriteToggle.favorites.dishes.includes('itm_biryani'));
const favoritesHttp = await fetch(`http://localhost:${port}/v1/favorites/cust_A`).then((r) => r.json());
assert.ok(favoritesHttp.favoriteDishIds.includes('itm_biryani'));

const historyHttp = await fetch(`http://localhost:${port}/v1/orders/history/cust_A?page=1&limit=1&status=ALL`).then((r) => r.json());
assert.equal(historyHttp.page, 1);
assert.equal(historyHttp.limit, 1);
assert.ok(historyHttp.total >= historyHttp.orders.length);

const localeHttp = await fetch(`http://localhost:${port}/v1/users/locale`, {
  method: 'PUT',
  body: JSON.stringify({ userId: 'cust_A', locale: 'fr-FR', timezone: 'Europe/Paris' }),
}).then((r) => r.json());
assert.equal(localeHttp.locale, 'fr-FR');
assert.equal(localeHttp.timezone, 'Europe/Paris');
const invalidLocaleHttp = await fetch(`http://localhost:${port}/v1/users/locale`, {
  method: 'PUT',
  body: JSON.stringify({ userId: 'cust_A', locale: 'fr-FR', timezone: 'Invalid/Zone' }),
});
assert.equal(invalidLocaleHttp.status, 400);

const trackHttp = await fetch(`http://localhost:${port}/v1/orders/${quickOrderRes.orderId}/track`).then((r) => r.json());
assert.equal(trackHttp.orderId, quickOrderRes.orderId);
assert.equal(trackHttp.riderLocation, null);
const hubFeeHttp = await fetch(`http://localhost:${port}/v1/delivery/fee?dropMode=HUB_DROP`).then((r) => r.json());
assert.equal(hubFeeHttp.feeInr, 0);

// AI Module E2E Checks: Insights, Demand Forecast, Dish Cluster, MCP Tools, BRL-004 Executor & Bilingual Chatbot
const aiInsights = await fetch(`http://localhost:${port}/v1/ai/insights`).then((r) => r.json());
assert.ok(aiInsights.forecast && Array.isArray(aiInsights.mcpTools) && aiInsights.mcpTools.length >= 4);

const aiCluster = await fetch(`http://localhost:${port}/v1/ai/dish-cluster?dish=Paneer%20Biryani`).then((r) => r.json());
assert.equal(aiCluster.cluster, 'biryani');

const aiExecBlocked = await fetch(`http://localhost:${port}/v1/ai/voice-order/execute`, {
  method: 'POST',
  body: JSON.stringify({ userId: 'cust_A', waveId, itemId: 'itm_biryani', confirmedUpi: false }),
}).then((r) => r.json());
assert.equal(aiExecBlocked.executed, false);
assert.equal(aiExecBlocked.status, 'AWAITING_HUMAN_UPI_CONFIRMATION');

const chatEn = await fetch(`http://localhost:${port}/v1/ai/chat`, {
  method: 'POST',
  body: JSON.stringify({ userId: 'cust_A', message: 'Best coupons', lang: 'en' }),
}).then((r) => r.json());
assert.equal(chatEn.lang, 'en');
assert.equal(chatEn.intent, 'COUPONS');

const chatHi = await fetch(`http://localhost:${port}/v1/ai/chat`, {
  method: 'POST',
  body: JSON.stringify({ userId: 'cust_A', message: 'Mera order kahan hai?', lang: 'hinglish' }),
}).then((r) => r.json());
assert.equal(chatHi.lang, 'hinglish');
assert.equal(chatHi.intent, 'ORDER_TRACK');

// Worldwide Features E2E: Scheduled Delivery, Contactless, Customizations, Rider Tip, Cancel + Refund & Wallet Top-Up
const topupRes = await fetch(`http://localhost:${port}/v1/wallet/topup`, {
  method: 'POST',
  body: JSON.stringify({ userId: 'cust_A', amountInr: 250, method: 'UPI' }),
}).then((r) => r.json());
assert.ok(topupRes.walletBalanceInr >= 250);

const schedOrder = await fetch(`http://localhost:${port}/v1/orders/quick-wave`, {
  method: 'POST',
  body: JSON.stringify({
    userId: 'cust_A',
    outletId: 'out_paradise_78',
    itemId: 'itm_biryani',
    qty: 1,
    dropMode: 'DOORSTEP',
    scheduledSlot: 'Today 8:00 PM',
    contactlessDrop: true,
    riderTip: 20,
    customizations: { portion: 'Large', spice: 'Medium', addons: ['Extra Raita'], extraInr: 90 },
  }),
}).then((r) => r.json());
assert.equal(schedOrder.scheduledSlot, 'Today 8:00 PM');
assert.equal(schedOrder.contactlessDrop, true);
assert.equal(schedOrder.riderTipInr, 20);

const cancelRes = await fetch(`http://localhost:${port}/v1/orders/${schedOrder.orderId}/cancel`, {
  method: 'POST',
  body: JSON.stringify({ userId: 'cust_A', reason: 'Schedule changed' }),
}).then((r) => r.json());
assert.equal(cancelRes.cancelled, true);
assert.ok(cancelRes.refundAmount > 0);

srv.close();

console.log('ALL NOM NOM E2E ACCEPTANCE TESTS PASSED!');
