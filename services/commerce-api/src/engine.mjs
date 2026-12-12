import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { DoubleEntryLedger } from '../../billing-ledger/src/ledger.mjs';
import { H3_CONFIG, SECTOR_78_H3 } from '../../../packages/h3-shared/index.mjs';

function haversineMeters(lat1, lon1, lat2, lon2) {
  const r = 6371000;
  const toRad = (d) => (d * Math.PI) / 180;
  const p1 = toRad(lat1);
  const p2 = toRad(lat2);
  const dp = toRad(lat2 - lat1);
  const dl = toRad(lon2 - lon1);
  const a = Math.sin(dp / 2) ** 2 + Math.cos(p1) * Math.cos(p2) * Math.sin(dl / 2) ** 2;
  return 2 * r * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export class NomNomEngine {
  constructor({ persistPath = null } = {}) {
    this.persistPath = persistPath;
    this.ledger = new DoubleEntryLedger();
    this.users = new Map();
    this.outlets = new Map();
    this.intents = [];
    this.waves = new Map();
    this.orders = new Map();
    this.routes = new Map();
    this.onboardingCases = new Map();
    this.supportTickets = new Map();
    this.adminUsers = new Map([
      ['super_admin', { adminId: 'super_admin', name: 'Super Admin', role: 'SUPER_ADMIN', pin: '1234' }],
      ['ops_admin', { adminId: 'ops_admin', name: 'Operations Admin', role: 'OPS_ADMIN', pin: '1234' }],
      ['admin_finops', { adminId: 'admin_finops', name: 'Finance Admin', role: 'FINANCE_ADMIN', pin: '1234' }],
      ['support_admin', { adminId: 'support_admin', name: 'Support Lead', role: 'SUPPORT_ADMIN', pin: '1234' }],
      ['config_admin', { adminId: 'config_admin', name: 'Product Config Admin', role: 'CONFIG_ADMIN', pin: '1234' }],
    ]);
    this.idempotencyCache = new Map();
    this.auditLogs = [];
    this.config = {
      h3Res: 9,
      waveCutoffMin: H3_CONFIG.DEFAULT_WAVE_CUTOFF_MINUTES,
      corridorRadiusM: H3_CONFIG.MAX_CORRIDOR_DETOUR_METERS,
      anchorNudgeDailyCap: 2,
      minParticipants: 2,
    };
    this._seedPilotData();
    this._loadState();
  }

  _saveState() {
    if (!this.persistPath) return;
    fs.mkdirSync(path.dirname(this.persistPath), { recursive: true });
    const snapshot = {
      users: Array.from(this.users.entries()),
      outlets: Array.from(this.outlets.entries()),
      waves: Array.from(this.waves.entries()),
      orders: Array.from(this.orders.entries()),
      routes: Array.from(this.routes.entries()),
      onboardingCases: Array.from(this.onboardingCases.entries()),
      supportTickets: Array.from(this.supportTickets.entries()),
      idempotencyCache: Array.from(this.idempotencyCache.entries()),
      auditLogs: this.auditLogs,
      config: this.config,
      ledger: {
        transfers: Array.from(this.ledger.transfers.entries()),
        entries: this.ledger.entries,
        balances: Array.from(this.ledger.balances.entries()),
        pricingPlans: Array.from(this.ledger.pricingPlans.entries()),
        onboardingInvoiced: Array.from(this.ledger.onboardingInvoiced),
      },
    };
    fs.writeFileSync(this.persistPath, JSON.stringify(snapshot, null, 2));
  }

  _loadState() {
    if (!this.persistPath || !fs.existsSync(this.persistPath)) return;
    try {
      const data = JSON.parse(fs.readFileSync(this.persistPath, 'utf8'));
      if (data.users) this.users = new Map(data.users);
      if (data.outlets) this.outlets = new Map(data.outlets);
      if (data.waves) this.waves = new Map(data.waves);
      if (data.orders) this.orders = new Map(data.orders);
      if (data.routes) this.routes = new Map(data.routes);
      if (data.onboardingCases) this.onboardingCases = new Map(data.onboardingCases);
      if (data.supportTickets) this.supportTickets = new Map(data.supportTickets);
      if (data.idempotencyCache) this.idempotencyCache = new Map(data.idempotencyCache);
      if (data.auditLogs) this.auditLogs = data.auditLogs;
      if (data.config) this.config = { ...this.config, ...data.config };
      if (data.ledger) {
        if (data.ledger.transfers) this.ledger.transfers = new Map(data.ledger.transfers);
        if (data.ledger.entries) this.ledger.entries = data.ledger.entries;
        if (data.ledger.balances) this.ledger.balances = new Map(data.ledger.balances);
        if (data.ledger.pricingPlans) this.ledger.pricingPlans = new Map(data.ledger.pricingPlans);
        if (data.ledger.onboardingInvoiced) this.ledger.onboardingInvoiced = new Set(data.ledger.onboardingInvoiced);
      }
    } catch { /* ignore corrupt snapshot */ }
  }

  _seedPilotData() {
    const out1 = {
      outletId: 'out_paradise_78',
      name: 'Paradise Biryani House',
      rating: 4.4,
      status: 'Active',
      lat: 28.5672,
      lon: 77.3881,
      h3Res9: SECTOR_78_H3.RES9_TOWER_B,
      hygieneShield: 'DEDICATED_VEG_FRYER',
      pureVegKitchen: false,
      menu: [
        { itemId: 'itm_biryani', name: 'Chicken Biryani', priceInr: 260, foodType: 'NON_VEG', isJain: false, maxThermalDecayMin: 30, available: true },
        { itemId: 'itm_paneer_biryani', name: 'Paneer Dum Biryani', priceInr: 230, foodType: 'VEG', isJain: true, maxThermalDecayMin: 30, available: true },
        { itemId: 'itm_fries', name: 'Crispy Masala Fries', priceInr: 120, foodType: 'VEG', isJain: false, maxThermalDecayMin: 12, available: true },
      ],
    };
    const out2 = {
      outletId: 'out_satvik_78',
      name: 'Satvik Pure Veg Kitchen',
      rating: 4.7,
      status: 'Active',
      lat: 28.5695, // ~255m from Paradise Biryani -> Corridor Wave compatible!
      lon: 77.3886,
      h3Res9: SECTOR_78_H3.RES9_TOWER_B,
      hygieneShield: 'PURE_VEG_KITCHEN',
      pureVegKitchen: true,
      menu: [
        { itemId: 'itm_jain_thali', name: 'Jain Special Thali', priceInr: 220, foodType: 'VEG', isJain: true, maxThermalDecayMin: 25, available: true },
      ],
    };
    this.outlets.set(out1.outletId, out1);
    this.outlets.set(out2.outletId, out2);

    this.ledger.setPricingPlan({ outletId: out1.outletId, onboardingFee: 999, perOrderRate: 20, approvedBy: 'admin_finops' });
    this.ledger.setPricingPlan({ outletId: out2.outletId, onboardingFee: 999, perOrderRate: 20, approvedBy: 'admin_finops' });
  }

  _audit(event, actor, details = {}) {
    this.auditLogs.push({ id: `aud_${this.auditLogs.length + 1}`, event, actor, details, ts: new Date().toISOString() });
  }

  /** FR-001: OTP Send, Verify & Logout */
  sendOtp({ phone }) {
    if (!phone || String(phone).length < 10) throw new Error('Valid 10-digit mobile number required');
    return { phone, otpSent: true, demoOtp: '1234', expiresInSec: 300 };
  }

  logout({ userId }) {
    this._audit('USER_LOGOUT', userId || 'anonymous', {});
    this._saveState();
    return { loggedOut: true, userId };
  }

  /** FR-001: OTP Auth & DPDP Consent */
  authenticate({ userId, phone, consentAccepted = true }) {
    if (!consentAccepted) throw new Error('DPDP consent required');
    const id = userId || `usr_${crypto.randomBytes(4).toString('hex')}`;
    if (!this.users.has(id)) {
      this.users.set(id, {
        userId: id,
        phoneHash: crypto.createHash('sha256').update(phone || id).digest('hex'),
        foodMode: null,
        dietaryTags: [],
        pureVegOnly: false,
        nudgesToday: 0,
        consentVersion: 'DPDP-2023-v1',
      });
    }
    return { user: this.users.get(id), requiresPreferencePrompt: !this.users.get(id).foodMode };
  }

  /** FR-002: Mandatory Veg / Non-Veg / Both + Dietary Shield */
  setDietaryPreference(userId, { foodMode, dietaryTags = [], pureVegOnly = false }) {
    const u = this.users.get(userId);
    if (!u) throw new Error('User not found');
    if (!['VEG', 'NON_VEG', 'BOTH'].includes(foodMode)) throw new Error('Invalid foodMode');
    u.foodMode = foodMode;
    u.dietaryTags = dietaryTags;
    u.pureVegOnly = Boolean(pureVegOnly);
    this._audit('PREFERENCE_SAVED', userId, { foodMode, dietaryTags, pureVegOnly });
    return u;
  }

  /** FR-004 & FR-005: Preference-Filtered Search + Ephemeral Intent Capture */
  searchDishes({ userId, query, h3Cell = SECTOR_78_H3.RES9_TOWER_B }) {
    const u = this.users.get(userId);
    if (!u || !u.foodMode) throw new Error('PREFERENCE_REQUIRED');

    const q = (query || '').toLowerCase();
    const results = [];
    for (const outlet of this.outlets.values()) {
      if (outlet.status === 'Suspended') continue;
      if (u.pureVegOnly && !outlet.pureVegKitchen) continue;
      for (const item of outlet.menu) {
        if (!item.available) continue;
        if (u.foodMode === 'VEG' && item.foodType !== 'VEG') continue;
        if (u.foodMode === 'NON_VEG' && item.foodType !== 'NON_VEG') continue;
        if (u.dietaryTags.includes('JAIN') && !item.isJain) continue;
        if (q && !item.name.toLowerCase().includes(q) && !outlet.name.toLowerCase().includes(q)) continue;
        results.push({ outletId: outlet.outletId, outletName: outlet.name, rating: outlet.rating, hygieneShield: outlet.hygieneShield, ...item });
      }
    }

    const now = Date.now();
    this.intents = this.intents.filter((i) => i.expiresAt > now);
    this.intents.push({
      intentId: `int_${crypto.randomBytes(4).toString('hex')}`,
      userId, query: q, h3Cell, expiresAt: now + H3_CONFIG.INTENT_TTL_SECONDS * 1000,
    });

    return { results, activeWaveMatch: this.matchWave({ userId, query: q, h3Cell }) };
  }

  /** FR-006: H3 Wave & Cross-Restaurant Corridor Matching (Zero Peer PII!) */
  matchWave({ userId, query, h3Cell = SECTOR_78_H3.RES9_TOWER_B }) {
    const q = (query || '').toLowerCase();
    for (const w of this.waves.values()) {
      if (w.status === 'Open' && w.h3Cell === h3Cell && (!q || w.dishName.toLowerCase().includes(q))) {
        return this._toSafeInvitationPayload(w);
      }
    }
    const interested = new Set(this.intents.filter((i) => i.h3Cell === h3Cell && (!q || i.query.includes(q))).map((i) => i.userId)).size;
    if (interested >= 1) {
      const wave = this.createWave({ outletId: 'out_paradise_78', itemId: 'itm_biryani', h3Cell, waveType: interested === 1 ? 'ANCHOR' : 'STANDARD' });
      return this._toSafeInvitationPayload(wave, interested);
    }
    return null;
  }

  /** Cross-Restaurant Corridor Wave (BRL-032: <= 500m pickup detour) */
  createCorridorWave({ primaryOutletId, secondaryOutletId, h3Cell = SECTOR_78_H3.RES9_TOWER_B }) {
    const o1 = this.outlets.get(primaryOutletId);
    const o2 = this.outlets.get(secondaryOutletId);
    if (!o1 || !o2) throw new Error('Outlets not found');
    const dist = haversineMeters(o1.lat, o1.lon, o2.lat, o2.lon);
    if (dist > this.config.corridorRadiusM) throw new Error(`Corridor detour ${Math.round(dist)}m exceeds ${this.config.corridorRadiusM}m limit`);
    const item = o1.menu[0];
    const wave = this.createWave({ outletId: o1.outletId, itemId: item.itemId, h3Cell, waveType: 'CORRIDOR' });
    wave.corridorOutletIds = [o1.outletId, o2.outletId];
    wave.corridorDetourMeters = Math.round(dist);
    return wave;
  }

  createWave({ outletId, itemId, h3Cell, waveType = 'STANDARD', maxCapacity = 10, discountOverridePct = 0 }) {
    const outlet = this.outlets.get(outletId);
    const item = outlet?.menu.find((m) => m.itemId === itemId);
    if (!outlet || !item) throw new Error('Invalid outlet or item');
    const waveId = `wv_${crypto.randomBytes(5).toString('hex')}`;
    const wave = {
      waveId, waveType, outletId, outletName: outlet.name, rating: outlet.rating,
      hygieneShield: outlet.hygieneShield, itemId, dishName: item.name,
      itemPriceInr: item.priceInr, maxThermalDecayMin: item.maxThermalDecayMin,
      h3Cell, maxCapacity, discountOverridePct,
      status: 'Open', members: [],
      cutoffAt: new Date(Date.now() + this.config.waveCutoffMin * 60000).toISOString(),
    };
    this.waves.set(waveId, wave);
    return wave;
  }

  _computeTier(count, overridePct = 0) {
    if (overridePct > 0) return { tier: 3, discountPct: overridePct };
    if (count >= 7) return { tier: 3, discountPct: 12 };
    if (count >= 4) return { tier: 2, discountPct: 8 };
    return { tier: 1, discountPct: 0 };
  }

  _toSafeInvitationPayload(w, interestedCount = 0) {
    const confirmed = w.members.length;
    const tierInfo = this._computeTier(confirmed, w.discountOverridePct);
    return {
      wave_id: w.waveId,
      wave_type: w.waveType,
      h3_cell: w.h3Cell,
      restaurant: { outlet_id: w.outletId, name: w.outletName, rating: w.rating, hygiene_shield: w.hygieneShield },
      dish: w.dishName,
      participants: {
        confirmed_count: confirmed,
        interested_count: Math.max(interestedCount, confirmed),
        current_tier: tierInfo.tier,
        next_tier: tierInfo.tier === 1 ? { tier: 2, needed: Math.max(0, 4 - confirmed), discount_pct: 8 } : null,
      },
      pricing_estimate: {
        item_price_inr: w.itemPriceInr,
        solo_delivery_inr: 45,
        wave_delivery_inr: 20,
        hub_drop_delivery_inr: 0,
        estimated_saving_inr: 25,
      },
      cutoff_at: w.cutoffAt,
      disclaimer: 'Estimates only until checkout. Orders and payments remain 100% individual.',
    };
  }

  /** FR-009 & FR-010: Idempotent Wave Join + TigerBeetle Two-Phase Pending Hold */
  joinAndCheckout({ waveId, userId, quantity = 1, dropMode = 'DOORSTEP', hubName = null, idempotencyKey }) {
    if (!idempotencyKey) throw new Error('idempotencyKey required');
    if (this.idempotencyCache.has(idempotencyKey)) return this.idempotencyCache.get(idempotencyKey);

    const w = this.waves.get(waveId);
    if (!w || w.status !== 'Open') throw new Error('Wave not open');
    if (w.members.length >= w.maxCapacity) throw new Error('Wave capacity full');

    const deliveryFee = dropMode === 'HUB_DROP' ? 0 : 20;
    const subtotal = w.itemPriceInr * quantity;
    const currentTier = this._computeTier(w.members.length + 1, w.discountOverridePct);
    const tierDiscount = Number(((subtotal * currentTier.discountPct) / 100).toFixed(2));
    const finalPayable = Number((subtotal - tierDiscount + deliveryFee).toFixed(2));

    const orderId = `ord_${crypto.randomBytes(5).toString('hex')}`;
    const transferId = `tx_${idempotencyKey}`;

    this.ledger.createPendingHold({
      transferId, fromAccount: userId, toAccount: 'nomnom_escrow',
      amountInr: finalPayable, orderId, waveId,
    });

    const lockerOtp = dropMode === 'HUB_DROP' ? String(Math.floor(100000 + Math.random() * 900000)) : null;
    const order = {
      orderId, waveId, userId, outletId: w.outletId, itemId: w.itemId, dishName: w.dishName,
      quantity, dropMode, hubName, lockerOtp, subtotal, deliveryFee, tierDiscount, finalPayable,
      transferId, idempotencyKey, qrSeal: `QR_${orderId}`, status: 'PENDING_WAVE_CLOSE',
    };
    this.orders.set(orderId, order);
    w.members.push({ userId, orderId, dropMode, subtotal, deliveryFee, paidInr: finalPayable, transferId });

    this.idempotencyCache.set(idempotencyKey, order);
    this._saveState();
    return order;
  }

  /** WhatsApp 1-Tap Wave Join (FR-008) */
  handleWhatsAppWaveJoin({ phone, waveId, dropMode = 'HUB_DROP' }) {
    const { user } = this.authenticate({ userId: `wa_${phone}`, phone, consentAccepted: true });
    if (!user.foodMode) this.setDietaryPreference(user.userId, { foodMode: 'BOTH' });
    const order = this.joinAndCheckout({
      waveId, userId: user.userId, quantity: 1, dropMode,
      hubName: dropMode === 'HUB_DROP' ? 'Sector78_Gate_Hub' : null,
      idempotencyKey: `wa_${phone}_${waveId}`,
    });
    return { channel: 'WHATSAPP_FLOW', upiIntentUrl: `upi://pay?pa=nomnom@okaxis&am=${order.finalPayable}&tr=${order.orderId}`, order };
  }

  /** Agentic AI Voice-to-Wave (Section 5.5) */
  planVoiceWave({ userId, voicePrompt }) {
    const u = this.users.get(userId);
    if (!u || !u.foodMode) throw new Error('PREFERENCE_REQUIRED');
    const budgetMatch = voicePrompt.toLowerCase().match(/(?:under|below|<|₹|rs\.?)\s*(\d+)/);
    const maxBudget = budgetMatch ? Number(budgetMatch[1]) : 500;
    const wantsJain = voicePrompt.toLowerCase().includes('jain') || u.dietaryTags.includes('JAIN');

    const matches = [];
    for (const w of this.waves.values()) {
      if (w.status !== 'Open' || w.itemPriceInr > maxBudget) continue;
      const outlet = this.outlets.get(w.outletId);
      const item = outlet?.menu.find((m) => m.itemId === w.itemId);
      if (u.foodMode === 'VEG' && item?.foodType !== 'VEG') continue;
      if (wantsJain && !item?.isJain) continue;
      matches.push(this._toSafeInvitationPayload(w));
    }
    return {
      voicePrompt,
      parsedConstraints: { maxBudget, foodMode: u.foodMode, wantsJain },
      requiresHumanUpiConfirm: true,
      recommendedWave: matches[0] || null,
    };
  }

  extendWave(waveId, extraMinutes = 5) {
    const w = this.waves.get(waveId);
    if (!w || w.status !== 'Open') throw new Error('Wave not open');
    w.cutoffAt = new Date(new Date(w.cutoffAt).getTime() + extraMinutes * 60000).toISOString();
    return w;
  }

  /** Wave Closure -> Tier 2/3 Retroactive Cashback + KDS Consolidated Batch Ticket */
  closeWave(waveId, { minParticipants = this.config.minParticipants, allowSoloFallback = false } = {}) {
    const w = this.waves.get(waveId);
    if (!w) throw new Error('Wave not found');
    w.status = 'Closing';

    if (w.members.length < minParticipants && !allowSoloFallback) {
      w.status = 'Cancelled';
      for (const m of w.members) {
        this.ledger.voidPendingHold(m.transferId);
        this.orders.get(m.orderId).status = 'CANCELLED_REFUNDED';
      }
      return { waveId, status: w.status, reason: 'INSUFFICIENT_PARTICIPANTS' };
    }

    const finalTier = this._computeTier(w.members.length, w.discountOverridePct);
    const cashbackCredited = [];

    for (const m of w.members) {
      const ord = this.orders.get(m.orderId);
      const finalTierDiscount = Number(((m.subtotal * finalTier.discountPct) / 100).toFixed(2));
      const finalTargetPayable = Number((m.subtotal - finalTierDiscount + m.deliveryFee).toFixed(2));
      const tx = this.ledger.postPendingHold(m.transferId, finalTargetPayable);
      ord.tierDiscount = finalTierDiscount;
      ord.finalPayable = finalTargetPayable;
      ord.cashbackInr = tx.cashbackInr;
      ord.status = 'CONFIRMED_IN_WAVE';
      if (tx.cashbackInr > 0) cashbackCredited.push({ userId: m.userId, orderId: m.orderId, cashbackInr: tx.cashbackInr });
    }

    w.status = 'Confirmed';
    return { waveId, status: w.status, finalTier, participantCount: w.members.length, cashbackCredited };
  }

  /** FR-012: Restaurant KDS Lifecycle (Accept, Reject, Preparing, Ready -> Rider Route) */
  getKdsBatchTicket(waveId) {
    const w = this.waves.get(waveId);
    if (!w) throw new Error('Wave not found');
    const participantOrders = w.members.map((m) => this.orders.get(m.orderId));
    const totalQty = participantOrders.reduce((s, o) => s + o.quantity, 0);
    return {
      waveId: w.waveId, outletId: w.outletId, status: w.status,
      consolidatedSummary: [{ itemId: w.itemId, dishName: w.dishName, totalQuantity: totalQty }],
      participantTickets: participantOrders.map((o) => ({ orderId: o.orderId, quantity: o.quantity, dropMode: o.dropMode, qrSeal: o.qrSeal, status: o.status })),
    };
  }

  kdsAction(waveId, action, { reason = '', prepMinutes = 18 } = {}) {
    const w = this.waves.get(waveId);
    if (!w) throw new Error('Wave not found');
    if (action === 'accept') {
      w.status = 'RestaurantAccepted';
      w.prepMinutes = prepMinutes;
    } else if (action === 'preparing') {
      w.status = 'Preparing';
    } else if (action === 'ready') {
      w.status = 'ReadyForPickup';
      return { wave: w, route: this._dispatchRiderRoute(w) };
    } else if (action === 'reject') {
      w.status = 'Cancelled';
      for (const m of w.members) {
        this.ledger.voidPendingHold(m.transferId);
        this.orders.get(m.orderId).status = 'CANCELLED_RESTAURANT_REJECTED';
      }
      this._audit('KDS_BATCH_REJECTED', w.outletId, { waveId, reason });
    } else {
      throw new Error('Invalid KDS action');
    }
    return { wave: w };
  }

  _dispatchRiderRoute(w) {
    const routeId = `rt_${crypto.randomBytes(4).toString('hex')}`;
    const orders = w.members.map((m) => this.orders.get(m.orderId));
    const hubStops = orders.filter((o) => o.dropMode === 'HUB_DROP');
    const doorStops = orders.filter((o) => o.dropMode === 'DOORSTEP');
    const stops = [];
    if (hubStops.length) stops.push({ type: 'HUB_DROP', hubName: hubStops[0].hubName || 'Sector78_Gate_Hub', orderIds: hubStops.map((o) => o.orderId) });
    for (const d of doorStops) stops.push({ type: 'DOORSTEP', orderIds: [d.orderId] });

    const route = {
      routeId, waveId: w.waveId, riderId: 'rider_ravi_78',
      mode: w.waveType === 'CORRIDOR' ? 'CORRIDOR' : (hubStops.length ? 'HYBRID_HUB_DROP' : 'MULTI_DROP'),
      maxThermalDecayMin: w.maxThermalDecayMin,
      crateTempCelsius: 66.2,
      stops, status: 'ASSIGNED',
    };
    this.routes.set(routeId, route);
    w.status = 'Dispatched';
    return route;
  }

  /** BRL-029 & ₹20/Order Metering: Complete Delivery via QR PoD or 6-Digit Locker OTP */
  verifyPodAndFulfill(orderId, { qrSeal = null, lockerOtp = null }) {
    const ord = this.orders.get(orderId);
    if (!ord) throw new Error('Order not found');
    const qrOk = qrSeal && ord.qrSeal === qrSeal;
    const otpOk = ord.dropMode === 'HUB_DROP' && lockerOtp && ord.lockerOtp === String(lockerOtp);
    if (!qrOk && !otpOk) throw new Error('INVALID_QR_OR_LOCKER_OTP');
    ord.status = 'Fulfilled';
    ord.fulfilledAt = new Date().toISOString();
    const meter = this.ledger.meterFulfilledOrder({
      orderId: ord.orderId, waveId: ord.waveId, outletId: ord.outletId, fulfilledAt: ord.fulfilledAt,
    });
    this._saveState();
    return { order: ord, billingMeter: meter };
  }

  /** FR-012: Restaurant Marks Item Out-Of-Stock (OOS) -> Auto-Refund Affected Wave Orders */
  markWaveItemUnavailable(waveId, itemId) {
    const w = this.waves.get(waveId);
    if (!w) throw new Error('Wave not found');
    const outlet = this.outlets.get(w.outletId);
    const item = outlet?.menu.find((m) => m.itemId === itemId);
    if (item) item.available = false;
    const affected = [];
    for (const m of w.members) {
      const ord = this.orders.get(m.orderId);
      if (ord.itemId === itemId && ord.status !== 'Fulfilled') {
        this.ledger.voidPendingHold(m.transferId);
        ord.status = 'CANCELLED_ITEM_OOS';
        affected.push(ord.orderId);
      }
    }
    w.status = 'Cancelled';
    this._audit('KDS_ITEM_OOS', w.outletId, { waveId, itemId, affectedOrders: affected });
    this._saveState();
    return { waveId, itemId, affectedOrders: affected, status: w.status };
  }

  /** BRL-028: Proactive Anchor Nudge with Daily Cap & 1-Tap Mute */
  muteAnchorNudges(userId, muted = true) {
    const u = this.users.get(userId);
    if (!u) throw new Error('User not found');
    u.nudgeMuted = Boolean(muted);
    this._saveState();
    return u;
  }

  sendAnchorNudges(waveId) {
    const w = this.waves.get(waveId);
    if (!w) throw new Error('Wave not found');
    const nudged = [];
    for (const u of this.users.values()) {
      if (u.nudgeMuted || u.nudgesToday >= this.config.anchorNudgeDailyCap) continue;
      u.nudgesToday += 1;
      nudged.push(u.userId);
    }
    this._saveState();
    return { waveId, nudgedUsers: nudged };
  }

  /** Section 26: DPDP Act 2023 Right-to-Erasure (Anonymize PII, Retain Statutory Ledger) */
  eraseUserPii(userId) {
    const u = this.users.get(userId);
    if (!u) throw new Error('User not found');
    u.phoneHash = 'ERASED_DPDP_2023';
    u.dietaryTags = [];
    u.erasedAt = new Date().toISOString();
    this._audit('DPDP_PII_ERASED', userId, { retainedLedger: true });
    this._saveState();
    return { userId, piiErased: true, ledgerRetained: true };
  }

  /** Section 17: Admin Zero-Deploy H3 & Wave Rule Configurator */
  updateConfig(patch) {
    this.config = { ...this.config, ...patch };
    this._audit('ADMIN_CONFIG_UPDATED', 'config_admin', patch);
    this._saveState();
    return this.config;
  }

  /** Section 22 IoT Telemetry: Update Crate Temp & Flag Thermal Alert (< 55°C) */
  recordThermalTelemetry(routeId, { tempCelsius }) {
    const r = this.routes.get(routeId);
    if (!r) throw new Error('Route not found');
    r.crateTempCelsius = Number(tempCelsius);
    r.thermalAlert = r.crateTempCelsius < 55.0;
    if (r.thermalAlert) this._audit('IOT_THERMAL_ALERT', 'iot_telemetry', { routeId, tempCelsius });
    this._saveState();
    return r;
  }

  /** Full Admin Control: RBAC Auth, Restaurants, Menus, Orders, Users */
  adminLogin({ adminId, pin }) {
    const adm = this.adminUsers.get(adminId);
    if (!adm || adm.pin !== String(pin)) throw new Error('Invalid Admin ID or PIN');
    this._audit('ADMIN_LOGIN', adminId, { role: adm.role });
    this._saveState();
    return { adminId: adm.adminId, name: adm.name, role: adm.role };
  }

  upsertAdminUser({ adminId, name, role, pin = '1234', actor = 'super_admin' }) {
    const validRoles = ['SUPER_ADMIN', 'OPS_ADMIN', 'FINANCE_ADMIN', 'SUPPORT_ADMIN', 'CONFIG_ADMIN'];
    if (!validRoles.includes(role)) throw new Error('Invalid Admin role');
    const adm = { adminId, name: name || adminId, role, pin: String(pin) };
    this.adminUsers.set(adminId, adm);
    this._audit('ADMIN_RBAC_UPDATED', actor, { adminId, role });
    this._saveState();
    return adm;
  }

  updateOutletStatus(outletId, { status, pureVegKitchen, actor = 'ops_admin' }) {
    const o = this.outlets.get(outletId);
    if (!o) throw new Error('Outlet not found');
    if (status) o.status = status;
    if (typeof pureVegKitchen === 'boolean') {
      o.pureVegKitchen = pureVegKitchen;
      o.hygieneShield = pureVegKitchen ? 'PURE_VEG_KITCHEN' : 'DEDICATED_VEG_FRYER';
    }
    this._audit('ADMIN_OUTLET_UPDATED', actor, { outletId, status: o.status, pureVegKitchen: o.pureVegKitchen });
    this._saveState();
    return o;
  }

  addMenuItem(outletId, { name, priceInr, foodType = 'VEG', isJain = false, maxThermalDecayMin = 25, actor = 'ops_admin' }) {
    const o = this.outlets.get(outletId);
    if (!o) throw new Error('Outlet not found');
    const item = {
      itemId: `itm_${crypto.randomBytes(3).toString('hex')}`,
      name, priceInr: Number(priceInr), foodType, isJain: Boolean(isJain),
      maxThermalDecayMin: Number(maxThermalDecayMin), available: true,
    };
    o.menu.push(item);
    // BRL-030: Auto-suspend Pure Veg Kitchen tag if a NON_VEG SKU is added
    if (o.pureVegKitchen && foodType === 'NON_VEG') {
      o.pureVegKitchen = false;
      o.hygieneShield = 'MIXED_KITCHEN_AUTO_FLAGGED';
      this._audit('BRL_030_PURE_VEG_SUSPENDED', actor, { outletId, itemId: item.itemId });
    }
    this._audit('ADMIN_MENU_ITEM_ADDED', actor, { outletId, itemId: item.itemId, name });
    this._saveState();
    return item;
  }

  cancelWave(waveId, { reason = 'Admin cancelled', actor = 'ops_admin' } = {}) {
    const w = this.waves.get(waveId);
    if (!w) throw new Error('Wave not found');
    w.status = 'Cancelled';
    for (const m of w.members) {
      this.ledger.voidPendingHold(m.transferId);
      const ord = this.orders.get(m.orderId);
      if (ord) ord.status = 'CANCELLED_ADMIN_REFUNDED';
    }
    this._audit('ADMIN_WAVE_CANCELLED', actor, { waveId, reason });
    this._saveState();
    return w;
  }

  updateMenuItem(outletId, itemId, { available, priceInr, actor = 'ops_admin' }) {
    const o = this.outlets.get(outletId);
    const it = o?.menu.find((m) => m.itemId === itemId);
    if (!it) throw new Error('Menu item not found');
    if (typeof available === 'boolean') it.available = available;
    if (priceInr !== undefined) it.priceInr = Number(priceInr);
    this._audit('ADMIN_MENU_ITEM_UPDATED', actor, { outletId, itemId, available: it.available, priceInr: it.priceInr });
    this._saveState();
    return it;
  }

  adminOverrideOrder(orderId, { action, reason = 'Admin override', actor = 'ops_admin' }) {
    const ord = this.orders.get(orderId);
    if (!ord) throw new Error('Order not found');
    if (action === 'refund') {
      this.ledger.voidPendingHold(ord.transferId);
      ord.status = 'CANCELLED_ADMIN_REFUNDED';
    } else if (action === 'fulfill') {
      ord.status = 'Fulfilled';
      ord.fulfilledAt = new Date().toISOString();
      this.ledger.meterFulfilledOrder({ orderId: ord.orderId, waveId: ord.waveId, outletId: ord.outletId, fulfilledAt: ord.fulfilledAt });
    } else {
      throw new Error('Invalid override action');
    }
    this._audit('ADMIN_ORDER_OVERRIDE', actor, { orderId, action, reason });
    this._saveState();
    return ord;
  }

  deleteUser(userId, actor = 'super_admin') {
    if (!this.users.has(userId)) throw new Error('User not found');
    this.users.delete(userId);
    this._audit('ADMIN_USER_DELETED', actor, { userId });
    this._saveState();
    return { deleted: true, userId };
  }

  deleteOutlet(outletId, actor = 'super_admin') {
    if (!this.outlets.has(outletId)) throw new Error('Outlet not found');
    this.outlets.delete(outletId);
    this._audit('ADMIN_OUTLET_DELETED', actor, { outletId });
    this._saveState();
    return { deleted: true, outletId };
  }

  deleteMenuItem(outletId, itemId, actor = 'ops_admin') {
    const o = this.outlets.get(outletId);
    if (!o) throw new Error('Outlet not found');
    const idx = o.menu.findIndex((m) => m.itemId === itemId);
    if (idx === -1) throw new Error('Menu item not found');
    o.menu.splice(idx, 1);
    this._audit('ADMIN_MENU_ITEM_DELETED', actor, { outletId, itemId });
    this._saveState();
    return { deleted: true, outletId, itemId };
  }

  deleteAdminUser(adminId, actor = 'super_admin') {
    if (adminId === 'super_admin') throw new Error('Cannot delete primary super_admin');
    if (!this.adminUsers.has(adminId)) throw new Error('Admin user not found');
    this.adminUsers.delete(adminId);
    this._audit('ADMIN_RBAC_DELETED', actor, { adminId });
    this._saveState();
    return { deleted: true, adminId };
  }

  deleteWave(waveId, actor = 'super_admin') {
    if (!this.waves.has(waveId)) throw new Error('Wave not found');
    this.cancelWave(waveId, { reason: 'Deleted by admin', actor });
    this.waves.delete(waveId);
    this._audit('ADMIN_WAVE_DELETED', actor, { waveId });
    this._saveState();
    return { deleted: true, waveId };
  }

  adminCreditWallet(userId, { amountInr, reason = 'Goodwill credit', actor = 'support_admin' }) {
    if (!this.users.has(userId)) throw new Error('User not found');
    const amt = Number(amountInr);
    this.ledger._acct(`wallet_${userId}`).posted += amt;
    this.ledger.entries.push({
      entryId: `ent_${this.ledger.entries.length + 1}`,
      transferId: `adj_${Date.now()}`, orderId: null, waveId: null,
      debitAccount: 'nomnom_support_adjustment', creditAccount: `wallet_${userId}`,
      amountInr: amt, entryType: 'ADMIN_WALLET_CREDIT', createdAt: new Date().toISOString(),
    });
    this._audit('ADMIN_WALLET_CREDIT', actor, { userId, amountInr: amt, reason });
    this._saveState();
    return { userId, walletBalance: this.ledger._acct(`wallet_${userId}`).posted };
  }

  /** Section 32: Online Restaurant Onboarding (Save & Resume -> Active) */
  saveOnboardingDraft({ caseId, ownerName, restaurantName, fssaiNo, pureVegKitchen = false, initialDish }) {
    const id = caseId || `onb_${crypto.randomBytes(4).toString('hex')}`;
    const existing = this.onboardingCases.get(id) || { caseId: id, status: 'Draft' };
    const updated = { ...existing, ownerName, restaurantName, fssaiNo, pureVegKitchen, initialDish, updatedAt: new Date().toISOString() };
    this.onboardingCases.set(id, updated);
    return updated;
  }

  completeOnboardingAndActivate(caseId, { acceptedCommercialTerms, payOnboardingFee = true }) {
    const c = this.onboardingCases.get(caseId);
    if (!c) throw new Error('Onboarding case not found');
    if (!acceptedCommercialTerms) throw new Error('Commercial terms acceptance required');
    c.status = payOnboardingFee ? 'Active' : 'Onboarding Fee Pending';
    if (c.status === 'Active') {
      const outletId = `out_${caseId}`;
      this.outlets.set(outletId, {
        outletId, name: c.restaurantName, rating: 4.5, lat: 28.5680, lon: 77.3883,
        h3Res9: SECTOR_78_H3.RES9_TOWER_B,
        hygieneShield: c.pureVegKitchen ? 'PURE_VEG_KITCHEN' : 'STANDARD',
        pureVegKitchen: Boolean(c.pureVegKitchen),
        menu: [{
          itemId: `itm_${caseId}`, name: c.initialDish?.name || 'Signature Thali',
          priceInr: Number(c.initialDish?.priceInr || 240),
          foodType: c.pureVegKitchen ? 'VEG' : 'NON_VEG', isJain: Boolean(c.pureVegKitchen),
          maxThermalDecayMin: 25, available: true,
        }],
      });
      this.ledger.setPricingPlan({ outletId, onboardingFee: 999, perOrderRate: 20, approvedBy: 'auto_onboarding' });
      c.outletId = outletId;
      this._audit('RESTAURANT_ACTIVATED', 'ops_admin', { caseId, outletId });
    }
    return c;
  }

  createSupportTicket({ orderId, userId, issueType, description }) {
    const ticketId = `tkt_${crypto.randomBytes(4).toString('hex')}`;
    const t = { ticketId, orderId, userId, issueType, description, status: 'OPEN', createdAt: new Date().toISOString() };
    this.supportTickets.set(ticketId, t);
    this._audit('SUPPORT_TICKET_CREATED', userId, { ticketId, orderId });
    this._saveState();
    return t;
  }

  resolveSupportTicket(ticketId, { resolution = 'REFUND_APPROVED', actor = 'support_admin' }) {
    const t = this.supportTickets.get(ticketId);
    if (!t) throw new Error('Ticket not found');
    t.status = 'RESOLVED';
    t.resolution = resolution;
    this._audit('SUPPORT_TICKET_RESOLVED', actor, { ticketId, resolution });
    this._saveState();
    return t;
  }
}
