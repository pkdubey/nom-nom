import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { DoubleEntryLedger } from '../../ledger/src/ledger.mjs';
import { H3_CONFIG, SECTOR_78_H3 } from '../../shared/h3-shared/index.mjs';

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
    this.referrals = new Map();
    this.loyaltyTiers = [
      { tier: 'Bronze', minPoints: 0, badge: '🥉', perks: 'Early wave access' },
      { tier: 'Silver', minPoints: 500, badge: '🥈', perks: '5% extra cashback + priority support' },
      { tier: 'Gold', minPoints: 1500, badge: '🥇', perks: '10% extra cashback + free upgrade to Tier 2' },
      { tier: 'Platinum', minPoints: 4000, badge: '💎', perks: '15% cashback + dedicated support + free MealPass' },
    ];
    this.riders = new Map([
      ['rider_ravi_78', { riderId: 'rider_ravi_78', name: 'Ravi Kumar', phone: '9811000078', vehicleType: 'EV Scooter', kycStatus: 'VERIFIED', upiId: 'ravi@okaxis', status: 'ON_DUTY' }],
    ]);
    this.onboardingCases = new Map();
    this.supportTickets = new Map();
    this.mealPasses = new Map();
    this.steelTiffins = new Map();
    this.coupons = new Map([
      ['NOMNOM50', { code: 'NOMNOM50', discountInr: 50, minOrderInr: 199, active: true }],
      ['WAVE20', { code: 'WAVE20', discountInr: 20, minOrderInr: 99, active: true }],
      ['FREEDEL', { code: 'FREEDEL', discountInr: 20, minOrderInr: 149, active: true }],
    ]);
    this.adminUsers = new Map([
      ['super_admin', { adminId: 'super_admin', email: 'super@nomnom.in', name: 'Super Admin', role: 'SUPER_ADMIN', pin: '1234' }],
      ['ops_admin', { adminId: 'ops_admin', email: 'ops@nomnom.in', name: 'Operations Admin', role: 'OPS_ADMIN', pin: '1234' }],
      ['admin_finops', { adminId: 'admin_finops', email: 'fin@nomnom.in', name: 'Finance Admin', role: 'FINANCE_ADMIN', pin: '1234' }],
      ['support_admin', { adminId: 'support_admin', email: 'support@nomnom.in', name: 'Support Lead', role: 'SUPPORT_ADMIN', pin: '1234' }],
      ['config_admin', { adminId: 'config_admin', email: 'config@nomnom.in', name: 'Product Config Admin', role: 'CONFIG_ADMIN', pin: '1234' }],
    ]);
    this.idempotencyCache = new Map();
    this.pendingOtps = new Map();
    this.auditLogs = [];
    this.config = {
      h3Res: 9,
      waveCutoffMin: H3_CONFIG.DEFAULT_WAVE_CUTOFF_MINUTES,
      corridorRadiusM: H3_CONFIG.MAX_CORRIDOR_DETOUR_METERS,
      anchorNudgeDailyCap: 2,
      minParticipants: 2,
      defaultTimeZone: 'Asia/Kolkata',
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
      riders: Array.from(this.riders.entries()),
      onboardingCases: Array.from(this.onboardingCases.entries()),
      supportTickets: Array.from(this.supportTickets.entries()),
      mealPasses: Array.from(this.mealPasses.entries()),
      steelTiffins: Array.from(this.steelTiffins.entries()),
      idempotencyCache: Array.from(this.idempotencyCache.entries()),
      referrals: Array.from(this.referrals.entries()),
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
      if (data.outlets) {
        const loadedOutlets = new Map(data.outlets);
        for (const [id, seedOut] of this.outlets.entries()) {
          if (!loadedOutlets.has(id)) loadedOutlets.set(id, seedOut);
          else {
            const existing = loadedOutlets.get(id);
            const existingIds = new Set((existing.menu || []).map((m) => m.itemId));
            for (const m of seedOut.menu || []) {
              if (!existingIds.has(m.itemId)) existing.menu.push(m);
            }
          }
        }
        this.outlets = loadedOutlets;
      }
      if (data.waves) this.waves = new Map(data.waves);
      if (data.orders) this.orders = new Map(data.orders);
      if (data.routes) this.routes = new Map(data.routes);
      if (data.riders) this.riders = new Map(data.riders);
      if (data.onboardingCases) this.onboardingCases = new Map(data.onboardingCases);
      if (data.supportTickets) this.supportTickets = new Map(data.supportTickets);
      if (data.mealPasses) this.mealPasses = new Map(data.mealPasses);
      if (data.steelTiffins) this.steelTiffins = new Map(data.steelTiffins);
      if (data.idempotencyCache) this.idempotencyCache = new Map(data.idempotencyCache);
      if (data.referrals) this.referrals = new Map(data.referrals);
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
        { itemId: 'itm_biryani', name: 'Chicken Biryani', priceInr: 260, legacyAppPriceInr: 340, dineInPriceParity: true, foodType: 'NON_VEG', isJain: false, maxThermalDecayMin: 30, available: true },
        { itemId: 'itm_paneer_biryani', name: 'Paneer Dum Biryani', priceInr: 230, legacyAppPriceInr: 299, dineInPriceParity: true, foodType: 'VEG', isJain: true, maxThermalDecayMin: 30, available: true },
        { itemId: 'itm_fries', name: 'Crispy Masala Fries', priceInr: 120, legacyAppPriceInr: 165, dineInPriceParity: true, foodType: 'VEG', isJain: false, maxThermalDecayMin: 12, available: true },
        { itemId: 'itm_butter_chicken', name: 'Butter Chicken & Naan', priceInr: 290, legacyAppPriceInr: 380, dineInPriceParity: true, foodType: 'NON_VEG', isJain: false, maxThermalDecayMin: 30, available: true },
        { itemId: 'itm_roll', name: 'Paneer Tikka Roll', priceInr: 150, legacyAppPriceInr: 210, dineInPriceParity: true, foodType: 'VEG', isJain: false, maxThermalDecayMin: 20, available: true },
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
        { itemId: 'itm_jain_thali', name: 'Jain Special Thali', priceInr: 220, legacyAppPriceInr: 290, dineInPriceParity: true, foodType: 'VEG', isJain: true, maxThermalDecayMin: 25, available: true },
      ],
    };
    const out3 = {
      outletId: 'out_urban_78',
      name: 'Urban Cravings & Bistro',
      rating: 4.5,
      status: 'Active',
      lat: 28.5682,
      lon: 77.3890,
      h3Res9: SECTOR_78_H3.RES9_TOWER_B,
      hygieneShield: 'DEDICATED_VEG_FRYER',
      pureVegKitchen: false,
      menu: [
        { itemId: 'itm_pizza', name: 'Margherita Cheese Pizza', priceInr: 249, legacyAppPriceInr: 329, dineInPriceParity: true, foodType: 'VEG', isJain: false, maxThermalDecayMin: 25, available: true },
        { itemId: 'itm_burger', name: 'Crispy Veg Burger', priceInr: 139, legacyAppPriceInr: 199, dineInPriceParity: true, foodType: 'VEG', isJain: false, maxThermalDecayMin: 20, available: true },
        { itemId: 'itm_dosa', name: 'Masala Dosa (South Indian)', priceInr: 140, legacyAppPriceInr: 190, dineInPriceParity: true, foodType: 'VEG', isJain: false, maxThermalDecayMin: 20, available: true },
        { itemId: 'itm_noodles', name: 'Hakka Noodles (Chinese)', priceInr: 170, legacyAppPriceInr: 230, dineInPriceParity: true, foodType: 'VEG', isJain: false, maxThermalDecayMin: 25, available: true },
        { itemId: 'itm_momos', name: 'Steamed Paneer Momos', priceInr: 130, legacyAppPriceInr: 180, dineInPriceParity: true, foodType: 'VEG', isJain: false, maxThermalDecayMin: 20, available: true },
        { itemId: 'itm_chaat', name: 'Dilli Aloo Tikki Chaat', priceInr: 110, legacyAppPriceInr: 155, dineInPriceParity: true, foodType: 'VEG', isJain: false, maxThermalDecayMin: 18, available: true },
        { itemId: 'itm_dessert', name: 'Gulab Jamun Dessert (4pc)', priceInr: 99, legacyAppPriceInr: 145, dineInPriceParity: true, foodType: 'VEG', isJain: false, maxThermalDecayMin: 30, available: true },
        { itemId: 'itm_chai', name: 'Masala Chai & Snacks', priceInr: 89, legacyAppPriceInr: 130, dineInPriceParity: true, foodType: 'VEG', isJain: false, maxThermalDecayMin: 15, available: true },
      ],
    };
    this.outlets.set(out1.outletId, out1);
    this.outlets.set(out2.outletId, out2);
    this.outlets.set(out3.outletId, out3);

    this.ledger.setPricingPlan({ outletId: out1.outletId, onboardingFee: 999, perOrderRate: 20, approvedBy: 'admin_finops' });
    this.ledger.setPricingPlan({ outletId: out2.outletId, onboardingFee: 999, perOrderRate: 20, approvedBy: 'admin_finops' });
    this.ledger.setPricingPlan({ outletId: out3.outletId, onboardingFee: 999, perOrderRate: 20, approvedBy: 'admin_finops' });
  }

  _audit(event, actor, details = {}) {
    this.auditLogs.push({ id: `aud_${this.auditLogs.length + 1}`, event, actor, details, ts: new Date().toISOString() });
  }

  /** FR-001: Dynamic OTP Send, Verify & Logout (Zero Static OTPs) */
  sendOtp({ phone }) {
    const clean = String(phone || '').replace(/\D/g, '');
    if (clean.length < 10) throw new Error('Enter a valid 10-digit mobile number');
    const otp = String(crypto.randomInt(1000, 10000));
    this.pendingOtps.set(clean, { otp, expiresAt: Date.now() + 300000, attempts: 0 });
    this._audit('OTP_SENT', clean, { expiresInSec: 300 });
    return { phone: clean, otpSent: true, expiresInSec: 300, devOtpHint: otp };
  }

  logout({ userId }) {
    this._audit('USER_LOGOUT', userId || 'anonymous', {});
    this._saveState();
    return { loggedOut: true, userId };
  }

  _verifyOtp(key, otp) {
    const rec = this.pendingOtps.get(key);
    if (!rec || Date.now() > rec.expiresAt) throw new Error('OTP expired. Please request a new OTP.');
    rec.attempts += 1;
    if (rec.attempts > 5) {
      this.pendingOtps.delete(key);
      throw new Error('Too many invalid OTP attempts. Request a new OTP.');
    }
    if (String(otp).trim() !== rec.otp) throw new Error('Invalid OTP. Please check and try again.');
    this.pendingOtps.delete(key);
  }

  /** FR-001: OTP Auth & DPDP Consent */
  authenticate({ userId, phone, otp, name, consentAccepted = true }) {
    if (!consentAccepted) throw new Error('DPDP consent required');
    const cleanPhone = String(phone || '').replace(/\D/g, '');
    if (otp !== undefined) this._verifyOtp(cleanPhone, otp);
    const id = userId || (cleanPhone ? `cust_${cleanPhone.slice(-4)}` : `usr_${crypto.randomBytes(4).toString('hex')}`);
    if (!this.users.has(id)) {
      this.users.set(id, {
        userId: id,
        name: name || id,
        phoneHash: crypto.createHash('sha256').update(cleanPhone || id).digest('hex'),
        foodMode: null,
        dietaryTags: [],
        pureVegOnly: false,
        addresses: [
          { addressId: 'addr_default', label: 'Sector 78 Tower B', h3Res9: SECTOR_78_H3.RES9_TOWER_B, isHubDropEligible: true, hubName: 'Sector78_Gate_Hub' },
        ],
        nudgesToday: 0,
        consentVersion: 'DPDP-2023-v1',
      });
    } else if (name) {
      this.users.get(id).name = name;
    }
    const sessionToken = crypto.randomBytes(24).toString('hex');
    this._audit('USER_AUTHENTICATED', id, { method: otp !== undefined ? 'DYNAMIC_OTP' : 'DIRECT' });
    // Award loyalty points on first login
    const usr = this.users.get(id);
    if (!usr.loyaltyPoints) this._awardLoyaltyPoints(id, 50, 'FIRST_LOGIN');
    this._saveState();
    return { user: this.users.get(id), sessionToken, requiresPreferencePrompt: !this.users.get(id).foodMode };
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

  /** FR-003: Saved Addresses with H3 Res-9 Mapping & Hub-Drop Flag */
  addAddress(userId, { label, tag = 'Home', flatNo = '', area = '', landmark = '', h3Res9 = SECTOR_78_H3.RES9_TOWER_B, isHubDropEligible = true, hubName = 'Sector78_Gate_Hub' }) {
    const u = this.users.get(userId);
    if (!u) throw new Error('User not found');
    if (!u.addresses) u.addresses = [];
    const fullLabel = label || [flatNo, area, landmark].filter(Boolean).join(', ');
    const addr = { addressId: `addr_${crypto.randomBytes(3).toString('hex')}`, tag, flatNo, area, landmark, label: fullLabel, h3Res9, isHubDropEligible: Boolean(isHubDropEligible), hubName };
    u.addresses.push(addr);
    this._saveState();
    return addr;
  }

  updateUserProfile(userId, { name, email, phone, defaultDropMode }) {
    const u = this.users.get(userId);
    if (!u) throw new Error('User not found');
    if (name !== undefined && String(name).trim()) u.name = String(name).trim();
    if (email !== undefined) u.email = String(email).trim();
    if (phone !== undefined && String(phone).trim()) u.phone = String(phone).trim();
    if (defaultDropMode !== undefined) u.defaultDropMode = defaultDropMode;
    this._audit('USER_PROFILE_UPDATED', userId, { name: u.name, email: u.email });
    this._saveState();
    return u;
  }

  /** FR-004 & FR-005: Preference-Filtered Search + Strict Geo-Radius Nearby Filtering + Ephemeral Intent Capture */
  searchDishes({ userId, query, h3Cell = SECTOR_78_H3.RES9_TOWER_B, foodMode: guestMode, pureVegOnly: guestPureVeg = false, isJain: guestJain = false, lat, lon, radiusKm = 5 }) {
    const isGuest = !userId || userId === 'guest';
    const u = isGuest ? { foodMode: guestMode || 'BOTH', pureVegOnly: Boolean(guestPureVeg), dietaryTags: guestJain ? ['JAIN'] : [] } : this.users.get(userId);
    if (!isGuest && (!u || !u.foodMode)) throw new Error('PREFERENCE_REQUIRED');

    const hasGeo = Number.isFinite(Number(lat)) && Number.isFinite(Number(lon)) && lat !== null && lon !== null && lat !== '' && lon !== '';
    const maxDistM = Number(radiusKm || 5) * 1000;
    const q = (query || '').toLowerCase();
    const results = [];
    for (const outlet of this.outlets.values()) {
      if (outlet.status === 'Suspended') continue;
      if (u.pureVegOnly && !outlet.pureVegKitchen) continue;
      let distM = null;
      if (hasGeo) {
        distM = haversineMeters(Number(lat), Number(lon), outlet.lat, outlet.lon);
        if (distM > maxDistM) continue;
      }
      for (const item of outlet.menu) {
        if (!item.available) continue;
        if (u.foodMode === 'VEG' && item.foodType !== 'VEG') continue;
        if (u.foodMode === 'NON_VEG' && item.foodType !== 'NON_VEG') continue;
        if ((u.dietaryTags || []).includes('JAIN') && !item.isJain) continue;
        if (q && !item.name.toLowerCase().includes(q) && !outlet.name.toLowerCase().includes(q)) continue;
        results.push({
          outletId: outlet.outletId,
          outletName: outlet.name,
          rating: outlet.rating,
          hygieneShield: outlet.hygieneShield,
          distanceKm: distM !== null ? Number((distM / 1000).toFixed(2)) : null,
          ...item,
        });
      }
    }
    if (hasGeo) results.sort((a, b) => (a.distanceKm ?? 0) - (b.distanceKm ?? 0));

    const now = Date.now();
    this.intents = this.intents.filter((i) => i.expiresAt > now);
    this.intents.push({
      intentId: `int_${crypto.randomBytes(4).toString('hex')}`,
      userId: userId || 'guest', query: q, h3Cell, expiresAt: now + H3_CONFIG.INTENT_TTL_SECONDS * 1000,
    });

    return { results, activeWaveMatch: this.matchWave({ userId: userId || 'guest', query: q, h3Cell }) };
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
    const anyOpen = Array.from(this.waves.values()).find((w) => w.status === 'Open');
    if (anyOpen) return this._toSafeInvitationPayload(anyOpen);
    return null;
  }

  /** 1-Click Dish Order: Finds an Open Wave for (outletId, itemId) or auto-creates one, then joins & checks out */
  orderDishInWave({ userId, outletId, itemId, qty = 1, dropMode = 'DOORSTEP', hubName = null, idempotencyKey, h3Cell = SECTOR_78_H3.RES9_TOWER_B, scheduledSlot = 'ASAP', contactlessDrop = false, customizations = null, riderTip = 0 }) {
    let wave = Array.from(this.waves.values()).find(
      (w) => w.status === 'Open' && w.outletId === outletId && w.itemId === itemId,
    );
    if (!wave) {
      wave = this.createWave({ outletId, itemId, h3Cell, waveType: 'ANCHOR' });
    }
    const key = idempotencyKey || `qw_${crypto.randomBytes(6).toString('hex')}`;
    const resolvedHub = dropMode === 'HUB_DROP' ? (hubName || 'Sector78_Gate_Hub') : null;
    const res = this.joinAndCheckout({
      waveId: wave.waveId, userId, quantity: qty, dropMode, hubName: resolvedHub,
      idempotencyKey: key, applyGst: true, paymentMethod: arguments[0]?.paymentMethod || 'ONLINE_UPI',
    });
    if (res?.orderId) {
      res.scheduledSlot = scheduledSlot || 'ASAP';
      res.contactlessDrop = Boolean(contactlessDrop);
      if (customizations) res.customizations = customizations;
      const tip = Math.max(0, Number(riderTip) || 0);
      if (tip > 0) {
        res.riderTipInr = tip;
        res.finalPayable = Number((res.finalPayable + tip).toFixed(2));
      }
      this._saveState();
    }
    return res;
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
  joinAndCheckout({ waveId, userId, quantity = 1, dropMode = 'DOORSTEP', hubName = null, idempotencyKey, applyGst = false, paymentMethod = 'ONLINE_UPI' }) {
    if (!idempotencyKey) throw new Error('idempotencyKey required');
    if (this.idempotencyCache.has(idempotencyKey)) return this.idempotencyCache.get(idempotencyKey);

    const w = this.waves.get(waveId);
    if (!w || w.status !== 'Open') throw new Error('Wave not open');
    if (w.members.length >= w.maxCapacity) throw new Error('Wave capacity full');

    const deliveryFee = this.computeDynamicDeliveryFee({ h3Cell: w.h3Cell, dropMode }).feeInr;
    const subtotal = w.itemPriceInr * quantity;
    const currentTier = this._computeTier(w.members.length + 1, w.discountOverridePct);
    const tierDiscount = Number(((subtotal * currentTier.discountPct) / 100).toFixed(2));
    const gstInr = applyGst ? Number(((subtotal - tierDiscount) * 0.05).toFixed(2)) : 0;
    const finalPayable = Number((subtotal - tierDiscount + deliveryFee + gstInr).toFixed(2));

    const orderId = `ord_${crypto.randomBytes(5).toString('hex')}`;
    const transferId = `tx_${idempotencyKey}`;

    this.ledger.createPendingHold({
      transferId, fromAccount: userId, toAccount: 'nomnom_escrow',
      amountInr: finalPayable, orderId, waveId,
    });

    const lockerOtp = dropMode === 'HUB_DROP' ? String(Math.floor(100000 + Math.random() * 900000)) : null;
    const order = {
      orderId, waveId, userId, outletId: w.outletId, itemId: w.itemId, dishName: w.dishName,
      quantity, dropMode, hubName, lockerOtp, subtotal, deliveryFee, tierDiscount, gstInr, paymentMethod, finalPayable,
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

  /** Semantic Dish Clustering (AI Ripple Embeddings) */
  getDishCluster(dishName = '') {
    const d = String(dishName).toLowerCase().trim();
    const clusters = {
      biryani: ['chicken biryani', 'mutton biryani', 'paneer dum biryani', 'hyderabadi biryani', 'biryani'],
      thali: ['jain special thali', 'north indian thali', 'deluxe veg thali', 'thali'],
      fries_snacks: ['crispy masala fries', 'peri peri fries', 'samosa', 'fries'],
      pizza_burger: ['margherita', 'pizza', 'burger', 'crispy burger'],
      south_indian: ['masala dosa', 'dosa', 'idli', 'vada'],
      chinese_momos: ['noodles', 'hakka', 'manchurian', 'momos'],
      desserts_chai: ['gulab jamun', 'brownie', 'dessert', 'chai', 'coffee', 'lassi'],
    };
    for (const [cluster, terms] of Object.entries(clusters)) {
      if (terms.some((t) => d.includes(t) || t.includes(d))) return cluster;
    }
    return 'general';
  }

  /** Agentic AI Voice-to-Wave Planner (Section 5.5) */
  planVoiceWave({ userId, voicePrompt }) {
    const u = this.users.get(userId);
    if (!u || !u.foodMode) throw new Error('PREFERENCE_REQUIRED');
    const promptL = String(voicePrompt || '').toLowerCase();
    const budgetMatch = promptL.match(/(?:under|below|<|₹|rs\.?)\s*(\d+)/);
    const maxBudget = budgetMatch ? Number(budgetMatch[1]) : 500;
    const wantsJain = promptL.includes('jain') || u.dietaryTags.includes('JAIN');
    const targetCluster = this.getDishCluster(promptL);

    const matches = [];
    for (const w of this.waves.values()) {
      if (w.status !== 'Open' || w.itemPriceInr > maxBudget) continue;
      const outlet = this.outlets.get(w.outletId);
      const item = outlet?.menu.find((m) => m.itemId === w.itemId);
      if (!item) continue;
      if (u.foodMode === 'VEG' && item.foodType !== 'VEG') continue;
      if (u.pureVegOnly && !outlet.pureVegKitchen) continue;
      if (wantsJain && !item.isJain) continue;
      const payload = this._toSafeInvitationPayload(w);
      const itemCluster = this.getDishCluster(item.name);
      const keywordHit = promptL.split(/\s+/).some((tok) => tok.length > 2 && item.name.toLowerCase().includes(tok));
      const score = (keywordHit ? 10 : 0) + (targetCluster !== 'general' && itemCluster === targetCluster ? 5 : 0) + (payload.estimatedSavingsInr || 0) / 10;
      matches.push({ ...payload, itemId: item.itemId, itemName: item.name, cluster: itemCluster, _score: score });
    }
    matches.sort((a, b) => b._score - a._score);
    const recommendedWave = matches[0] || null;
    return {
      voicePrompt,
      parsedConstraints: { maxBudget, foodMode: u.foodMode, wantsJain, dishCluster: targetCluster },
      requiresHumanUpiConfirm: true,
      recommendedWave,
      alternatives: matches.slice(1, 3),
    };
  }

  /** Agentic AI Voice-to-Wave Executor — enforces human-in-the-loop UPI confirmation (BRL-004) */
  executeVoiceWave({ userId, waveId, itemId, qty = 1, dropMode = 'HUB_DROP', confirmedUpi = false }) {
    if (!confirmedUpi) {
      return {
        executed: false,
        status: 'AWAITING_HUMAN_UPI_CONFIRMATION',
        reason: 'BRL-004: Explicit human UPI confirmation is required before charging.',
      };
    }
    const order = this.joinWave(waveId, {
      userId,
      itemId,
      qty: Number(qty) || 1,
      dropMode,
      idempotencyKey: `ai_voice_${userId}_${Date.now()}`,
    });
    return {
      executed: true,
      status: 'JOINED_AND_PAID',
      paymentMethod: 'UPI_INTENT',
      waveId,
      order,
    };
  }

  /** H3 Spatio-Temporal Demand Forecaster & Hot-Zone AI Insights (Section 5.3 / BRL-028) */
  getAiDemandForecast({ h3Cell = '8960145a23fffff', hour = new Date().getHours(), dayOfWeek = new Date().getDay() } = {}) {
    const activeInCell = [...this.waves.values()].filter((w) => w.h3Cell === h3Cell);
    const cellOrders = [...this.orders.values()].filter((o) => o.h3Cell === h3Cell);
    const baseDemand = Math.max(2, activeInCell.length + cellOrders.length * 0.5);
    const weekendBoost = [0, 5, 6].includes(Number(dayOfWeek)) ? 1.35 : 1.0;
    const mealPeakBoost = (hour >= 12 && hour <= 14) || (hour >= 19 && hour <= 22) ? 1.25 : 1.0;
    const predictedOrders = Number((baseDemand * weekendBoost * mealPeakBoost).toFixed(1));

    const clusterCounts = {};
    for (const o of this.orders.values()) {
      const c = this.getDishCluster(o.itemName || '');
      clusterCounts[c] = (clusterCounts[c] || 0) + (o.qty || 1);
    }
    const topClusters = Object.entries(clusterCounts)
      .map(([cluster, orders]) => ({ cluster, orders }))
      .sort((a, b) => b.orders - a.orders)
      .slice(0, 5);

    return {
      h3Cell,
      hour: Number(hour),
      dayOfWeek: Number(dayOfWeek),
      predictedOrders,
      shouldSeedAnchor: predictedOrders >= 2.5,
      topHotZoneClusters: topClusters,
    };
  }

  getAiInsights() {
    const forecast = this.getAiDemandForecast();
    const openWaves = [...this.waves.values()].filter((w) => w.status === 'Open');
    const totalNudgesSent = [...this.users.values()].reduce((s, u) => s + (u.nudgesSentToday || 0), 0);
    return {
      service: 'nom-nom-ai-ripple-and-agents',
      forecast,
      openWavesCount: openWaves.length,
      rippleNudgeDailyCap: this.config.anchorNudgeDailyCap ?? 2,
      totalNudgesSentToday: totalNudgesSent,
      mcpTools: this.listMcpTools(),
    };
  }

  listMcpTools() {
    return [
      { name: 'nomnom_plan_wave', description: 'Find or anchor a Meal Wave matching dietary shield & budget.' },
      { name: 'nomnom_execute_wave_join', description: 'Join Meal Wave after explicit human UPI confirmation (BRL-004).' },
      { name: 'nomnom_forecast_h3_demand', description: 'Predict H3 Res-9 demand & anchor seeding eligibility.' },
      { name: 'nomnom_get_dish_cluster', description: 'Classify dish into semantic food cluster for batching.' },
    ];
  }

  callMcpTool({ name, args = {} }) {
    if (name === 'nomnom_plan_wave') return this.planVoiceWave(args);
    if (name === 'nomnom_execute_wave_join') return this.executeVoiceWave(args);
    if (name === 'nomnom_forecast_h3_demand') return this.getAiDemandForecast(args);
    if (name === 'nomnom_get_dish_cluster') return { dish: args.dish || '', cluster: this.getDishCluster(args.dish || '') };
    throw new Error(`Unknown MCP tool: ${name}`);
  }

  /** Conversational AI Food Concierge & Support Chatbot (/v1/ai/chat) — supports English ('en') & Hinglish ('hinglish') */
  chatWithAiAssistant({ userId = 'guest', message = '', lang = 'en' } = {}) {
    const isHinglish = String(lang || 'en').toLowerCase().startsWith('hi');
    const msg = String(message || '').trim();
    const low = msg.toLowerCase();
    const user = this.users.get(userId);
    const userOrders = [...this.orders.values()].filter((o) => o.userId === userId);
    const latestOrder = userOrders[userOrders.length - 1] || null;

    if (!msg) {
      return {
        intent: 'GREETING',
        lang: isHinglish ? 'hinglish' : 'en',
        reply: isHinglish
          ? 'Hi! Main Nom Nom AI hoon. Dish suggest karne, Meal Wave join karne, live order track karne, ya coupons ke liye puch sakte hain!'
          : 'Hi! I am Nom Nom AI. Ask me to suggest a dish, join a Meal Wave, track your live order, or find the best coupons!',
        quickReplies: isHinglish
          ? ['Mera order kahan hai?', 'Best coupons batao', 'Paneer Biryani under ₹250', 'Thermal refund policy']
          : ['Track my order', 'Best coupons', 'Paneer Biryani under ₹250', 'Thermal refund policy'],
      };
    }

    if (/(track|status|where|kahan|otp|locker|my order|mera order|kidhar)/.test(low)) {
      if (!latestOrder) {
        return {
          intent: 'ORDER_TRACK',
          lang: isHinglish ? 'hinglish' : 'en',
          reply: isHinglish
            ? 'Abhi aapka koi active order nahi mila. Aap upar se koi bhi dish choose karke ₹0 Gate Hub Drop wave join kar sakte hain!'
            : 'You have no active orders yet. Pick any dish above to join a ₹0 Gate Hub Drop Meal Wave!',
          quickReplies: ['Paneer Biryani under ₹250', 'Best coupons'],
        };
      }
      return {
        intent: 'ORDER_TRACK',
        lang: isHinglish ? 'hinglish' : 'en',
        reply: isHinglish
          ? `Aapka latest order ${latestOrder.itemName || latestOrder.dishName} (#${latestOrder.orderId.slice(0, 8)}) abhi ${latestOrder.status} stage par hai (${latestOrder.dropMode}).${latestOrder.lockerOtp ? ` Gate Hub OTP: ${latestOrder.lockerOtp}` : ''}`
          : `Your latest order ${latestOrder.itemName || latestOrder.dishName} (#${latestOrder.orderId.slice(0, 8)}) is currently ${latestOrder.status} (${latestOrder.dropMode}).${latestOrder.lockerOtp ? ` Gate Hub OTP: ${latestOrder.lockerOtp}` : ''}`,
        latestOrder,
        quickReplies: ['Best coupons', 'Support & Refund'],
      };
    }

    if (/(coupon|promo|offer|discount|cashback|save|sasta|batao)/.test(low)) {
      return {
        intent: 'COUPONS',
        lang: isHinglish ? 'hinglish' : 'en',
        reply: isHinglish
          ? 'Active offers: NOMNOM50 (₹50 OFF), WELCOME30 (₹30 OFF), aur UPI20 (₹20 OFF). Saath hi Meal Wave Tier 2/3 join karne par up to 15% retroactive cashback milta hai!'
          : 'Active offers: NOMNOM50 (₹50 OFF), WELCOME30 (₹30 OFF), and UPI20 (₹20 OFF). Joining Tier 2/3 Meal Waves also unlocks up to 15% retroactive cashback!',
        coupons: ['NOMNOM50', 'WELCOME30', 'UPI20'],
        quickReplies: ['Paneer Biryani under ₹250', 'Track my order'],
      };
    }

    if (/(refund|cold|late|issue|support|help|missing|complaint|paisa|wapas|thanda)/.test(low)) {
      return {
        intent: 'SUPPORT',
        lang: isHinglish ? 'hinglish' : 'en',
        reply: isHinglish
          ? 'Agar IoT crate temperature 55°C se niche girta hai ya item Out-of-Stock hota hai, toh 60-second auto-refund trigger hota hai. Kisi bhi order issue ke liye aap "My Orders -> 🎧 Help" me photo upload karke instant ticket raise kar sakte hain.'
          : 'If IoT crate temperature drops below 55°C or an item goes Out-of-Stock, a 60-second auto-refund is triggered automatically. For any order issue, open "My Orders -> 🎧 Help" and upload a photo.',
        quickReplies: ['Track my order', 'Best coupons'],
      };
    }

    // Craving / Dish Recommendation / Voice-to-Wave Planner
    try {
      const effectiveUser = user && user.foodMode ? userId : 'demo_anchor';
      const plan = this.planVoiceWave({ userId: effectiveUser, voicePrompt: msg });
      if (plan.recommendedWave) {
        const w = plan.recommendedWave;
        return {
          intent: 'WAVE_PLAN',
          lang: isHinglish ? 'hinglish' : 'en',
          reply: isHinglish
            ? `Maine aapke Dietary Shield (${plan.parsedConstraints.foodMode}) aur budget (≤ ₹${plan.parsedConstraints.maxBudget}) ke hisab se ${w.itemName} (${w.outletName}) @ ₹${w.itemPriceInr} find kiya hai. Wave join karne par ₹${w.estimatedSavingsInr || 25} bachega!`
            : `I found ${w.itemName} from ${w.outletName} @ ₹${w.itemPriceInr} matching your Dietary Shield (${plan.parsedConstraints.foodMode}) and budget (≤ ₹${plan.parsedConstraints.maxBudget}). Joining this wave saves ₹${w.estimatedSavingsInr || 25}!`,
          recommendedWave: w,
          parsedConstraints: plan.parsedConstraints,
          requiresHumanUpiConfirm: true,
          quickReplies: ['Track my order', 'Best coupons'],
        };
      }
      return {
        intent: 'WAVE_NO_MATCH',
        lang: isHinglish ? 'hinglish' : 'en',
        reply: isHinglish
          ? `Aapke budget (≤ ₹${plan.parsedConstraints.maxBudget}) aur Dietary Shield (${plan.parsedConstraints.foodMode}) me abhi open wave nahi mili. Budget thoda badha kar try karein ya "Biryani under ₹280" likhein!`
          : `No open wave matched your budget (≤ ₹${plan.parsedConstraints.maxBudget}) and Dietary Shield (${plan.parsedConstraints.foodMode}). Try a higher budget or ask for "Biryani under ₹280"!`,
        quickReplies: ['Chicken Biryani under ₹280', 'Jain Thali under ₹250'],
      };
    } catch {
      return {
        intent: 'INFO',
        lang: isHinglish ? 'hinglish' : 'en',
        reply: isHinglish
          ? 'Main aapki dish search, Meal Wave ordering, live tracking, aur coupons me madad kar sakta hoon. Kya order karna chahenge?'
          : 'I can help with dish discovery, Meal Wave ordering, live tracking, and coupons. What would you like to order?',
        quickReplies: ['Paneer Biryani under ₹250', 'Best coupons', 'Track my order'],
      };
    }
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

    // BRL-026: Thermal Decay SLA Enforcement
    const projectedTransitMin = 10 + (hubStops.length ? 3 : 0) + (doorStops.length * 4.5);
    const thermalSplitApplied = projectedTransitMin > w.maxThermalDecayMin;
    if (thermalSplitApplied) {
      this._audit('BRL_026_THERMAL_SPLIT_APPLIED', 'routing_vrp', { waveId: w.waveId, projectedTransitMin, cap: w.maxThermalDecayMin });
    }

    const route = {
      routeId, waveId: w.waveId, riderId: 'rider_ravi_78',
      mode: thermalSplitApplied ? 'EXPRESS_THERMAL_SPLIT' : (w.waveType === 'CORRIDOR' ? 'CORRIDOR' : (hubStops.length ? 'HYBRID_HUB_DROP' : 'MULTI_DROP')),
      maxThermalDecayMin: w.maxThermalDecayMin,
      projectedTransitMin: thermalSplitApplied ? 10 : projectedTransitMin,
      thermalSplitApplied,
      crateTempCelsius: 66.2,
      stops, status: 'ASSIGNED', updatedAt: new Date().toISOString(),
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
    const route = [...this.routes.values()].find((r) => r.waveId === ord.waveId);
    if (route && (route.stops || []).flatMap((stop) => stop.orderIds || []).every((id) => this.orders.get(id)?.status === 'Fulfilled')) {
      route.status = 'DELIVERED';
      route.updatedAt = ord.fulfilledAt;
    }
    // Award loyalty points on fulfillment: 1 point per ₹1 spent
    this._awardLoyaltyPoints(ord.userId, Math.floor(ord.finalPayable || 0), 'ORDER_FULFILLED');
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

  /** Admin Rider Onboarding & KYC Management */
  updateRiderAdmin(riderId, { kycStatus, status, actor = 'ops_admin' }) {
    const r = this.riders.get(riderId);
    if (!r) throw new Error('Rider not found');
    if (kycStatus) r.kycStatus = kycStatus;
    if (status) r.status = status;
    this._audit('ADMIN_RIDER_UPDATED', actor, { riderId, kycStatus: r.kycStatus, status: r.status });
    this._saveState();
    return r;
  }

  deleteRider(riderId, actor = 'ops_admin') {
    const existed = this.riders.delete(riderId);
    if (!existed) throw new Error('Rider not found');
    this._audit('ADMIN_RIDER_DELETED', actor, { riderId });
    this._saveState();
    return { deleted: true, riderId };
  }

  /** Section 17: Admin Zero-Deploy H3 & Wave Rule Configurator */
  updateConfig(patch) {
    if (patch.defaultTimeZone !== undefined) {
      if (typeof patch.defaultTimeZone !== 'string' || !patch.defaultTimeZone.trim()) throw new Error('Default time zone is required');
      new Intl.DateTimeFormat('en-US', { timeZone: patch.defaultTimeZone });
    }
    this.config = { ...this.config, ...patch };
    this._audit('ADMIN_CONFIG_UPDATED', 'config_admin', patch);
    this._saveState();
    return this.config;
  }

  /** Section 22 IoT Telemetry: Update Crate Temp & Trigger 60-Sec Proof-Based Auto-Refund (< 55°C) */
  recordThermalTelemetry(routeId, { tempCelsius }) {
    const r = this.routes.get(routeId);
    if (!r) throw new Error('Route not found');
    r.crateTempCelsius = Number(tempCelsius);
    r.thermalAlert = r.crateTempCelsius < 55.0;
    const autoRefundedOrders = [];
    if (r.thermalAlert) {
      this._audit('IOT_THERMAL_ALERT', 'iot_telemetry', { routeId, tempCelsius: r.crateTempCelsius });
      for (const stop of r.stops || []) {
        const o = this.orders.get(stop.orderId);
        if (o && !['AutoRefunded (IoT <55°C)', 'Refunded', 'Cancelled'].includes(o.status)) {
          o.status = 'AutoRefunded (IoT <55°C)';
          this.ledger.creditWallet({ userId: o.userId, amount: o.finalPayable, orderId: o.orderId, waveId: o.waveId });
          autoRefundedOrders.push({ orderId: o.orderId, userId: o.userId, refundedInr: o.finalPayable });
        }

      }
      if (autoRefundedOrders.length) {
        this._audit('IOT_60S_AUTO_REFUND', 'iot_telemetry', { routeId, tempCelsius: r.crateTempCelsius, autoRefundedOrders });
      }
    }
    this._saveState();
    return { ...r, autoRefundedOrders };
  }

  updateRouteProgress(routeId, riderId, status) {
    const route = this.routes.get(routeId);
    if (!route) throw new Error('Route not found');
    if (route.riderId !== riderId) throw new Error('Route is not assigned to this rider');
    const progress = ['ASSIGNED', 'PICKED_UP', 'AT_HUB'];
    const currentIndex = progress.indexOf(route.status);
    const nextIndex = progress.indexOf(status);
    if (nextIndex < 0) throw new Error('Invalid route progress');
    if (currentIndex < 0) throw new Error('Route is already complete');
    if (nextIndex > currentIndex + 1) throw new Error('Route progress must follow the delivery sequence');
    if (nextIndex < currentIndex) throw new Error('Route progress cannot move backwards');
    route.status = status;
    route.updatedAt = new Date().toISOString();
    this._audit('RIDER_ROUTE_PROGRESS_UPDATED', riderId, { routeId, status });
    this._saveState();
    return route;
  }

  /** Delivery Partner OTP Login (Swiggy/Zomato Delivery Partner Flow) */
  riderOtpLogin({ phone, otp }) {
    const cleanPhone = String(phone || '').replace(/\D/g, '');
    this._verifyOtp(cleanPhone, otp);
    let rider = Array.from(this.riders.values()).find((r) => String(r.phone || '').replace(/\D/g, '') === cleanPhone);
    if (!rider && cleanPhone === '9876543210') {
      rider = this.riders.get('rider_ravi_78') || { riderId: 'rider_ravi_78', name: 'Ravi Kumar', phone: '9876543210', kycStatus: 'VERIFIED', status: 'ON_DUTY' };
      this.riders.set(rider.riderId, rider);
    }
    if (!rider) return { needsOnboarding: true, phone: cleanPhone };
    this._audit('RIDER_OTP_LOGIN', rider.riderId, { phone: cleanPhone });
    this._saveState();
    return { rider, sessionToken: crypto.randomBytes(24).toString('hex') };
  }

  /** Restaurant Partner OTP Login (Swiggy/Zomato Restaurant Partner Flow) */
  outletOtpLogin({ phone, outletCode, otp }) {
    const cleanPhone = String(phone || '').replace(/\D/g, '');
    this._verifyOtp(cleanPhone, otp);
    const demoPhones = { '9811111111': 'out_paradise_78', '9822222222': 'out_satvik_78', '9833333333': 'out_chaat_78' };
    let outlet = Array.from(this.outlets.values()).find((o) => String(o.ownerPhone || '').replace(/\D/g, '') === cleanPhone);
    if (!outlet && outletCode) outlet = this.outlets.get(String(outletCode).trim());
    if (!outlet && demoPhones[cleanPhone]) outlet = this.outlets.get(demoPhones[cleanPhone]);
    if (!outlet) return { needsOnboarding: true, phone: cleanPhone };
    this._audit('OUTLET_OTP_LOGIN', outlet.outletId, { phone: cleanPhone });
    this._saveState();
    return { outlet, sessionToken: crypto.randomBytes(24).toString('hex') };
  }

  /** Admin OTP Login (Work Email / Admin ID + Dynamic OTP) */
  adminOtpSend({ identifier }) {
    const raw = String(identifier || '').trim().toLowerCase();
    const adm = this.adminUsers.get(raw) || Array.from(this.adminUsers.values()).find(
      (a) => a.adminId.toLowerCase() === raw || (a.email && a.email.toLowerCase() === raw),
    );
    if (!adm) throw new Error('Admin Email or ID not found');
    const otp = String(crypto.randomInt(1000, 10000));
    this.pendingOtps.set(`admin:${adm.adminId}`, { otp, expiresAt: Date.now() + 300000, attempts: 0 });
    this._audit('ADMIN_OTP_SENT', adm.adminId, {});
    return { adminId: adm.adminId, email: adm.email, otpSent: true, expiresInSec: 300, devOtpHint: otp };
  }

  adminOtpVerify({ identifier, otp }) {
    const raw = String(identifier || '').trim().toLowerCase();
    const adm = this.adminUsers.get(raw) || Array.from(this.adminUsers.values()).find(
      (a) => a.adminId.toLowerCase() === raw || (a.email && a.email.toLowerCase() === raw),
    );
    if (!adm) throw new Error('Admin Email or ID not found');
    this._verifyOtp(`admin:${adm.adminId}`, otp);
    this._audit('ADMIN_LOGIN', adm.adminId, { role: adm.role, method: 'OTP' });
    this._saveState();
    return { adminId: adm.adminId, email: adm.email, name: adm.name, role: adm.role };
  }

  /** Full Admin Control: RBAC Auth, Restaurants, Menus, Orders, Users */
  adminLogin({ adminId, identifier, pin }) {
    const raw = String(identifier || adminId || '').trim().toLowerCase();
    const adm = this.adminUsers.get(raw) || Array.from(this.adminUsers.values()).find(
      (a) => a.adminId.toLowerCase() === raw || (a.email && a.email.toLowerCase() === raw),
    );
    if (!adm || adm.pin !== String(pin)) throw new Error('Invalid Admin Email/ID or PIN');
    this._audit('ADMIN_LOGIN', adm.adminId, { role: adm.role });
    this._saveState();
    return { adminId: adm.adminId, email: adm.email, name: adm.name, role: adm.role };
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

  createSupportTicket({ orderId, userId, issueType, description, photoDataUrl = null }) {
    const ticketId = `tkt_${crypto.randomBytes(4).toString('hex')}`;
    const t = { ticketId, orderId, userId, issueType, description, photoDataUrl: photoDataUrl || null, status: 'OPEN', createdAt: new Date().toISOString() };
    this.supportTickets.set(ticketId, t);
    this._audit('SUPPORT_TICKET_CREATED', userId, { ticketId, orderId, hasPhoto: Boolean(photoDataUrl) });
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

  /** Differentiator #15 & #16: Multi-Restaurant Feast Cart (<= 3 outlets in 500m corridor, 1 fee) + Steel-Tiffin Mesh */
  checkoutFeastCart({ userId, items = [], dropMode = 'HUB_DROP', steelTiffinOptIn = false, idempotencyKey }) {
    if (!userId) throw new Error('userId required');
    if (!Array.isArray(items) || items.length === 0) throw new Error('Feast Cart requires at least 1 item');
    const idem = idempotencyKey || `idem_feast_${crypto.randomBytes(4).toString('hex')}`;
    if (this.idempotencyCache.has(idem)) return this.idempotencyCache.get(idem);

    const uniqueOutletIds = [...new Set(items.map((i) => i.outletId))];
    if (uniqueOutletIds.length > 3) throw new Error('Feast Cart supports up to 3 outlets per corridor');
    const resolvedOutlets = uniqueOutletIds.map((id) => {
      const o = this.outlets.get(id);
      if (!o || o.status !== 'Active') throw new Error(`Outlet ${id} unavailable`);
      return o;
    });
    const anchor = resolvedOutlets[0];
    for (const o of resolvedOutlets.slice(1)) {
      const dist = haversineMeters(anchor.lat, anchor.lon, o.lat, o.lon);
      if (dist > this.config.corridorRadiusM) {
        throw new Error(`Outlet ${o.name} is ${Math.round(dist)}m away (> ${this.config.corridorRadiusM}m corridor limit)`);
      }
    }

    let subtotal = 0;
    const lineItems = items.map((entry) => {
      const o = this.outlets.get(entry.outletId);
      const sku = o.menu.find((m) => m.itemId === entry.itemId);
      if (!sku || !sku.available) throw new Error(`Item ${entry.itemId} unavailable`);
      const qty = Math.max(1, Number(entry.qty || 1));
      subtotal += sku.priceInr * qty;
      return { outletId: o.outletId, outletName: o.name, itemId: sku.itemId, name: sku.name, qty, priceInr: sku.priceInr };
    });

    const deliveryFee = dropMode === 'HUB_DROP' ? 0 : 20;
    const packagingFee = steelTiffinOptIn ? 0 : 10;
    const finalPayable = subtotal + deliveryFee + packagingFee;
    const waveId = `wv_feast_${crypto.randomBytes(3).toString('hex')}`;
    const orderId = `ord_feast_${crypto.randomBytes(4).toString('hex')}`;

    this.waves.set(waveId, {
      waveId,
      waveType: 'CORRIDOR',
      outletId: anchor.outletId,
      outletIds: uniqueOutletIds,
      outletName: resolvedOutlets.map((o) => o.name).join(' + '),
      h3Res9: SECTOR_78_H3.RES9_TOWER_B,
      itemId: lineItems[0].itemId,
      itemName: `Feast Cart (${lineItems.length} items, ${uniqueOutletIds.length} outlets)`,
      itemPriceInr: subtotal,
      currentTier: 1,
      confirmedCount: 1,
      cutoffAt: new Date(Date.now() + 10 * 60000).toISOString(),
      status: 'Confirmed',
      members: [{ userId, orderId, qty: lineItems.reduce((s, x) => s + x.qty, 0), dropMode, steelTiffinOptIn, paidAtJoin: finalPayable }],
    });

    const order = {
      orderId,
      waveId,
      userId,
      outletId: anchor.outletId,
      outletIds: uniqueOutletIds,
      itemId: lineItems[0].itemId,
      itemName: `Feast Cart: ${lineItems.map((l) => `${l.qty}× ${l.name}`).join(', ')}`,
      lineItems,
      qty: lineItems.reduce((s, x) => s + x.qty, 0),
      subtotal,
      deliveryFee,
      packagingFee,
      steelTiffinOptIn,
      tierDiscount: 0,
      finalPayable,
      dropMode,
      idempotencyKey: idem,
      status: 'ConfirmedInWave',
      createdAt: new Date().toISOString(),
    };
    this.orders.set(orderId, order);
    this.ledger.createPendingHold({ orderId, userId, amount: finalPayable, idempotencyKey: idem });

    if (steelTiffinOptIn) {
      const cur = this.steelTiffins.get(userId) || { userId, issued: 0, returned: 0 };
      cur.issued += 1;
      this.steelTiffins.set(userId, cur);
    }

    this._audit('FEAST_CART_CHECKOUT', userId, { orderId, outlets: uniqueOutletIds.length, deliveryFee, steelTiffinOptIn });
    this._saveState();
    const res = { order, outletsCount: uniqueOutletIds.length, steelTiffin: this.steelTiffins.get(userId) || null };
    this.idempotencyCache.set(idem, res);
    return res;
  }

  /** Differentiator #4: Nom Nom MealPass & Tiffin Subscriptions (₹99/day recurring Gate Hub Drop) */
  subscribeMealPass({ userId, planType = 'WEEKDAY_LUNCH', slotTime = '13:05', outletId = 'out_satvik_78' }) {
    if (!userId) throw new Error('userId required');
    const passId = `mp_${crypto.randomBytes(4).toString('hex')}`;
    const pricePerMealInr = planType === 'WEEKDAY_COMBO' ? 179 : 99;
    const pass = {
      passId,
      userId,
      planType,
      slotTime,
      outletId,
      dropMode: 'HUB_DROP',
      deliveryFeeInr: 0,
      pricePerMealInr,
      status: 'ACTIVE',
      createdAt: new Date().toISOString(),
    };
    this.mealPasses.set(passId, pass);
    this._audit('MEALPASS_SUBSCRIBED', userId, { passId, planType, pricePerMealInr });
    this._saveState();
    return pass;
  }

  /** Differentiator #12: 10-Minute Hot-Zone Pre-Staged Micro-Waves */
  getHotZoneWaves(h3Res9 = SECTOR_78_H3.RES9_TOWER_B) {
    const preStaged = [];
    for (const o of this.outlets.values()) {
      if (o.status !== 'Active') continue;
      for (const m of o.menu) {
        if (!m.available) continue;
        preStaged.push({
          hotZoneWaveId: `hz_${o.outletId}_${m.itemId}`,
          h3Res9,
          outletId: o.outletId,
          outletName: o.name,
          itemId: m.itemId,
          itemName: m.name,
          priceInr: m.priceInr,
          legacyAppPriceInr: m.legacyAppPriceInr || Math.round(m.priceInr * 1.3),
          dineInPriceParity: true,
          etaMinutes: 10,
          dropMode: 'HUB_DROP',
          deliveryFeeInr: 0,
          preStagedCrateTempC: 67.5,
        });
      }
    }
    return { h3Res9, etaWindow: '10 mins', waves: preStaged.slice(0, 5) };
  }

  /** Differentiator #16: Steel-Tiffin Return Mesh */
  returnSteelTiffin({ userId, count = 1 }) {
    const cur = this.steelTiffins.get(userId) || { userId, issued: 0, returned: 0 };
    cur.returned += Math.max(1, Number(count));
    this.steelTiffins.set(userId, cur);
    this._audit('STEEL_TIFFIN_RETURNED', userId, cur);
    this._saveState();
    return cur;
  }

  /** Swiggy/Zomato Standard: Promo Coupon Validation & Admin CRUD */
  applyCoupon({ code, amountInr = 250 }) {
    const c = this.coupons.get(String(code || '').toUpperCase().trim());
    if (!c || !c.active) throw new Error('Invalid or expired coupon code');
    if (Number(amountInr) < c.minOrderInr) throw new Error(`Minimum order ₹${c.minOrderInr} required`);
    return { valid: true, code: c.code, discountInr: c.discountInr, finalPayableInr: Math.max(0, Number(amountInr) - c.discountInr) };
  }

  upsertCoupon({ code, discountInr = 30, minOrderInr = 149, active = true, actor = 'super_admin' }) {
    const c = { code: String(code).toUpperCase().trim(), discountInr: Number(discountInr), minOrderInr: Number(minOrderInr), active: Boolean(active) };
    this.coupons.set(c.code, c);
    this._audit('ADMIN_COUPON_UPDATED', actor, c);
    this._saveState();
    return c;
  }

  /** Swiggy/Zomato Standard: Customer Order Star Rating & Review */
  rateOrder(orderId, { stars = 5, review = '', userId = 'customer' }) {
    const o = this.orders.get(orderId);
    if (!o) throw new Error('Order not found');
    o.rating = Math.min(5, Math.max(1, Number(stars)));
    o.review = String(review || '');
    this._audit('ORDER_RATED', userId, { orderId, stars: o.rating });
    this._saveState();
    return o;
  }

  /** Swiggy/Zomato Standard: Delivery Partner Registration & KYC */
  registerRider({ name, phone, vehicleType = 'EV Scooter', licenseNo, upiId, zone = 'Active Zone' }) {
    const cleanPhone = String(phone || '').replace(/\D/g, '');
    if (!name || cleanPhone.length < 10) throw new Error('Full name and 10-digit mobile number required');
    const riderId = `rider_${cleanPhone.slice(-4)}_${crypto.randomBytes(2).toString('hex')}`;
    const rider = {
      riderId,
      name: String(name).trim(),
      phone: cleanPhone,
      vehicleType,
      licenseNo: licenseNo || 'DL-VERIFIED',
      upiId: upiId || `${cleanPhone}@upi`,
      zone,
      kycStatus: 'VERIFIED',
      status: 'ON_DUTY',
      createdAt: new Date().toISOString(),
    };
    this.riders.set(riderId, rider);
    this._audit('RIDER_REGISTERED', riderId, { vehicleType, zone });
    this._saveState();
    return rider;
  }

  /** Swiggy/Zomato Standard: Rider Duty Toggle & Instant UPI Payout */
  setRiderDuty({ riderId = 'rider_ravi_78', status = 'ON_DUTY' }) {
    this._audit('RIDER_DUTY_CHANGED', riderId, { status });
    this._saveState();
    return { riderId, status, updatedAt: new Date().toISOString() };
  }

  withdrawRiderEarnings({ riderId = 'rider_ravi_78', amountInr = 500, upiId = 'ravi@okaxis' }) {
    const txId = `pay_${crypto.randomBytes(4).toString('hex')}`;
    this._audit('RIDER_PAYOUT_WITHDRAWN', riderId, { txId, amountInr, upiId });
    this._saveState();
    return { txId, riderId, amountInr, upiId, status: 'SETTLED_INSTANT_UPI' };
  }

  /** Worldwide Standard: Customer Self-Service Order Cancellation + Instant Wallet Refund */
  cancelCustomerOrder(orderId, { userId = 'customer', reason = 'Changed my mind' } = {}) {
    const o = this.orders.get(orderId);
    if (!o) throw new Error('Order not found');
    const norm = String(o.status || '').toUpperCase();
    if (norm === 'FULFILLED' || norm === 'DISPATCHED' || norm === 'CANCELLED') {
      throw new Error(`Order cannot be cancelled in ${o.status} state`);
    }
    o.status = 'CANCELLED';
    o.cancelReason = String(reason || 'Customer requested cancellation');
    o.cancelledAt = new Date().toISOString();
    const refundAmount = Number(o.finalPayable || o.basePrice || 0);
    if (refundAmount > 0) {
      this.ledger._acct(`wallet_${o.userId}`).posted += refundAmount;
      this.ledger.entries.push({
        entryId: `ent_${this.ledger.entries.length + 1}`,
        transferId: `cancel_${Date.now()}`,
        orderId: o.orderId,
        waveId: o.waveId,
        debitAccount: 'nomnom_escrow',
        creditAccount: `wallet_${o.userId}`,
        amountInr: refundAmount,
        entryType: 'CUSTOMER_CANCEL_REFUND',
        createdAt: new Date().toISOString(),
      });
    }
    this._audit('ORDER_CANCELLED_BY_CUSTOMER', userId, { orderId, refundAmount, reason: o.cancelReason });
    this._saveState();
    const walletBalanceInr = this.ledger._acct(`wallet_${o.userId}`).posted;
    return { cancelled: true, orderId, refundAmount, walletBalanceInr, order: o };
  }

  /** Worldwide Standard: Referral Program — Refer a friend, earn ₹50 each */
  generateReferralCode(userId) {
    const u = this.users.get(userId);
    if (!u) throw new Error('User not found');
    if (!u.referralCode) {
      u.referralCode = `NOM${userId.slice(-4).toUpperCase()}${crypto.randomBytes(2).toString('hex').toUpperCase()}`;
    }
    const existing = this.referrals.get(userId) || { referrerId: userId, code: u.referralCode, referredUsers: [], totalEarnedInr: 0 };
    this.referrals.set(userId, existing);
    this._saveState();
    return { referralCode: u.referralCode, shareUrl: `https://nomnom.in/join?ref=${u.referralCode}`, earnPerReferral: 50, referredCount: existing.referredUsers.length, totalEarnedInr: existing.totalEarnedInr };
  }

  applyReferralCode(newUserId, referralCode) {
    const referrer = Array.from(this.users.values()).find((u) => u.referralCode === String(referralCode).toUpperCase().trim());
    if (!referrer) throw new Error('Invalid referral code');
    if (referrer.userId === newUserId) throw new Error('Cannot use your own referral code');
    const newUser = this.users.get(newUserId);
    if (!newUser) throw new Error('User not found');
    if (newUser.referredBy) throw new Error('Referral code already applied');
    newUser.referredBy = referrer.userId;
    // Credit ₹50 to both
    const rewardInr = 50;
    this.ledger._acct(`wallet_${referrer.userId}`).posted += rewardInr;
    this.ledger._acct(`wallet_${newUserId}`).posted += rewardInr;
    const ref = this.referrals.get(referrer.userId) || { referrerId: referrer.userId, code: referrer.referralCode, referredUsers: [], totalEarnedInr: 0 };
    ref.referredUsers.push(newUserId);
    ref.totalEarnedInr += rewardInr;
    this.referrals.set(referrer.userId, ref);
    // Award loyalty points
    this._awardLoyaltyPoints(referrer.userId, 100, 'REFERRAL_BONUS');
    this._awardLoyaltyPoints(newUserId, 50, 'REFERRAL_SIGNUP');
    this._audit('REFERRAL_APPLIED', newUserId, { referrerId: referrer.userId, rewardInr });
    this._saveState();
    return { success: true, referrerId: referrer.userId, newUserId, rewardInr, message: `₹${rewardInr} credited to both wallets!` };
  }

  /** Worldwide Standard: Loyalty Points & Reward Tiers (Grab/Zomato style) */
  _awardLoyaltyPoints(userId, points, reason = 'ORDER') {
    const u = this.users.get(userId);
    if (!u) return;
    u.loyaltyPoints = (u.loyaltyPoints || 0) + points;
    const newTier = this.loyaltyTiers.slice().reverse().find((t) => u.loyaltyPoints >= t.minPoints);
    u.loyaltyTier = newTier?.tier || 'Bronze';
    this._audit('LOYALTY_POINTS_AWARDED', userId, { points, reason, total: u.loyaltyPoints, tier: u.loyaltyTier });
  }

  getLoyaltyStatus(userId) {
    const u = this.users.get(userId);
    if (!u) throw new Error('User not found');
    const points = u.loyaltyPoints || 0;
    const currentTier = this.loyaltyTiers.slice().reverse().find((t) => points >= t.minPoints) || this.loyaltyTiers[0];
    const nextTier = this.loyaltyTiers.find((t) => t.minPoints > points);
    return {
      userId,
      points,
      currentTier: currentTier.tier,
      badge: currentTier.badge,
      perks: currentTier.perks,
      nextTier: nextTier ? { tier: nextTier.tier, pointsNeeded: nextTier.minPoints - points, badge: nextTier.badge } : null,
      allTiers: this.loyaltyTiers,
    };
  }

  redeemLoyaltyPoints(userId, pointsToRedeem) {
    const u = this.users.get(userId);
    if (!u) throw new Error('User not found');
    const pts = Math.min(Number(pointsToRedeem) || 0, u.loyaltyPoints || 0);
    if (pts < 100) throw new Error('Minimum 100 points required to redeem (= ₹10)');
    const inrValue = Math.floor(pts / 10); // 10 points = ₹1
    u.loyaltyPoints -= pts;
    this.ledger._acct(`wallet_${userId}`).posted += inrValue;
    this._audit('LOYALTY_POINTS_REDEEMED', userId, { pointsRedeemed: pts, inrCredited: inrValue });
    this._saveState();
    return { pointsRedeemed: pts, inrCredited: inrValue, remainingPoints: u.loyaltyPoints };
  }

  /** Worldwide Standard #1: Live Order ETA & Rider GPS Tracking */
  getLiveOrderTracking(orderId) {
    const ord = this.orders.get(orderId);
    if (!ord) throw new Error('Order not found');
    const route = [...this.routes.values()].find((r) => r.waveId === ord.waveId);
    const statusEtaMap = {
      PENDING_WAVE_CLOSE: { etaMin: 35, phase: 'Waiting for wave to close' },
      CONFIRMED_IN_WAVE: { etaMin: 30, phase: 'Wave confirmed, awaiting kitchen' },
      RestaurantAccepted: { etaMin: 25, phase: 'Kitchen accepted your order' },
      Preparing: { etaMin: 18, phase: 'Chef is preparing your food 🍳' },
      ReadyForPickup: { etaMin: 12, phase: 'Ready! Rider picking up 🛵' },
      Dispatched: { etaMin: 8, phase: 'Rider on the way 📍' },
      PartiallyDelivered: { etaMin: 4, phase: 'Almost there!' },
      Fulfilled: { etaMin: 0, phase: 'Delivered ✅' },
    };
    const wave = this.waves.get(ord.waveId);
    const waveStatus = wave?.status || ord.status;
    const routeProgress = {
      ASSIGNED: { etaMin: 12, phase: 'Rider assigned, heading to pickup' },
      PICKED_UP: { etaMin: 8, phase: 'Rider picked up your order' },
      AT_HUB: { etaMin: 4, phase: 'Rider arrived at the delivery hub' },
      DELIVERED: { etaMin: 0, phase: 'Delivered ✅' },
    };
    const eta = routeProgress[route?.status] || statusEtaMap[waveStatus] || statusEtaMap[ord.status] || { etaMin: 20, phase: 'Processing' };
    return {
      orderId,
      status: ord.status,
      waveStatus,
      etaMinutes: eta.etaMin,
      phase: eta.phase,
      routeStatus: route?.status || null,
      routeUpdatedAt: route?.updatedAt || null,
      riderLocation: route?.location ? { ...route.location, riderId: route.riderId } : null,
      crateTempCelsius: route?.crateTempCelsius || null,
      dropMode: ord.dropMode,
      lockerOtp: ord.dropMode === 'HUB_DROP' ? ord.lockerOtp : null,
    };
  }

  /** Worldwide Standard #2: Restaurant Operating Hours */
  setOutletHours(outletId, { schedule, timezone, actor = 'ops_admin' }) {
    const o = this.outlets.get(outletId);
    if (!o) throw new Error('Outlet not found');
    if (!schedule || typeof schedule !== 'object' || Array.isArray(schedule)) throw new Error('Operating hours schedule is required');
    const validDays = new Set(['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun']);
    for (const [day, slot] of Object.entries(schedule)) {
      if (!validDays.has(day)) throw new Error(`Invalid operating-hours day: ${day}`);
      if (slot === null) continue;
      if (!slot || !/^([01]\d|2[0-3]):[0-5]\d$/.test(slot.open) || !/^([01]\d|2[0-3]):[0-5]\d$/.test(slot.close)) {
        throw new Error(`Invalid operating-hours slot for ${day}`);
      }
    }
    const resolvedTimezone = timezone || o.timezone || this.config.defaultTimeZone || 'UTC';
    new Intl.DateTimeFormat('en-US', { timeZone: resolvedTimezone });
    o.operatingHours = schedule;
    o.timezone = resolvedTimezone;
    this._audit('OUTLET_HOURS_UPDATED', actor, { outletId });
    this._saveState();
    return o;
  }

  isOutletOpen(outletId, at = new Date()) {
    const o = this.outlets.get(outletId);
    if (!o) throw new Error('Outlet not found');
    const timezone = o.timezone || this.config.defaultTimeZone || 'UTC';
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone: timezone,
      weekday: 'short',
      hour: '2-digit',
      minute: '2-digit',
      hourCycle: 'h23',
    }).formatToParts(at);
    const values = Object.fromEntries(parts.map(({ type, value }) => [type, value]));
    const day = values.weekday.slice(0, 3).toLowerCase();
    const days = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
    const dayIndex = days.indexOf(day);
    const nowMin = Number(values.hour) * 60 + Number(values.minute);
    if (!o.operatingHours) return { isOpen: true, reason: 'No schedule set — assumed open', day, timezone, localTime: `${values.hour}:${values.minute}` };
    const slot = o.operatingHours[day];
    if (slot && slot.open && slot.close) {
      const [oh, om] = slot.open.split(':').map(Number);
      const [ch, cm] = slot.close.split(':').map(Number);
      const openMin = oh * 60 + om;
      const closeMin = ch * 60 + cm;
      const isOpen = closeMin > openMin
        ? nowMin >= openMin && nowMin < closeMin
        : nowMin >= openMin || nowMin < closeMin;
      if (isOpen) return { isOpen: true, opensAt: slot.open, closesAt: slot.close, day, timezone, localTime: `${values.hour}:${values.minute}` };
    }

    const previousDay = days[(dayIndex + days.length - 1) % days.length];
    const previousSlot = o.operatingHours[previousDay];
    if (previousSlot?.open && previousSlot?.close) {
      const [oh, om] = previousSlot.open.split(':').map(Number);
      const [ch, cm] = previousSlot.close.split(':').map(Number);
      const openMin = oh * 60 + om;
      const closeMin = ch * 60 + cm;
      if (closeMin <= openMin && nowMin < closeMin) {
        return { isOpen: true, opensAt: previousSlot.open, closesAt: previousSlot.close, day, timezone, localTime: `${values.hour}:${values.minute}` };
      }
    }
    return { isOpen: false, reason: `Closed on ${day}`, day, timezone, localTime: `${values.hour}:${values.minute}` };
  }

  /** Worldwide Standard #3: Allergen & Nutrition Info per Menu Item */
  updateMenuItemNutrition(outletId, itemId, { calories, allergens = [], protein, carbs, fat, actor = 'ops_admin' }) {
    const o = this.outlets.get(outletId);
    const it = o?.menu.find((m) => m.itemId === itemId);
    if (!it) throw new Error('Menu item not found');
    it.nutrition = { calories: Number(calories) || null, protein: protein || null, carbs: carbs || null, fat: fat || null };
    it.allergens = allergens; // e.g. ['GLUTEN', 'DAIRY', 'NUTS', 'SOY', 'EGGS']
    this._audit('MENU_NUTRITION_UPDATED', actor, { outletId, itemId, allergens });
    this._saveState();
    return it;
  }

  /** Worldwide Standard #4: Favorites — Save/Unsave Dishes & Restaurants */
  toggleFavorite(userId, { type, id }) {
    // type: 'dish' | 'outlet'
    const u = this.users.get(userId);
    if (!u) throw new Error('User not found');
    if (!u.favorites) u.favorites = { dishes: [], outlets: [] };
    const list = type === 'outlet' ? u.favorites.outlets : u.favorites.dishes;
    const idx = list.indexOf(id);
    if (idx === -1) { list.push(id); }
    else { list.splice(idx, 1); }
    this._saveState();
    return { userId, favorites: u.favorites, action: idx === -1 ? 'ADDED' : 'REMOVED' };
  }

  getFavorites(userId) {
    const u = this.users.get(userId);
    if (!u) throw new Error('User not found');
    const favs = u.favorites || { dishes: [], outlets: [] };
    const outletDetails = favs.outlets.map((id) => this.outlets.get(id)).filter(Boolean).map((o) => ({ outletId: o.outletId, name: o.name, rating: o.rating }));
    return { userId, favoriteOutlets: outletDetails, favoriteDishIds: favs.dishes };
  }

  /** Worldwide Standard #5: Full Order History */
  getOrderHistory(userId, { page = 1, limit = 10, status = 'ALL', search = '' } = {}) {
    const safePage = Math.max(1, Math.floor(Number(page) || 1));
    const safeLimit = Math.min(50, Math.max(1, Math.floor(Number(limit) || 10)));
    const normalizedStatus = String(status).toUpperCase();
    const query = String(search).trim().toLowerCase();
    const all = [...this.orders.values()]
      .filter((order) => order.userId === userId)
      .filter((order) => {
        const orderStatus = String(order.status || '').toUpperCase();
        if (normalizedStatus === 'ACTIVE' && ['FULFILLED', 'CANCELLED', 'CANCELLED_ITEM_OOS', 'REFUNDED', 'AUTOREFUNDED (IOT <55°C)'].includes(orderStatus)) return false;
        if (normalizedStatus === 'FULFILLED' && orderStatus !== 'FULFILLED') return false;
        if (normalizedStatus === 'CANCELLED' && !['CANCELLED', 'CANCELLED_ITEM_OOS', 'REFUNDED', 'AUTOREFUNDED (IOT <55°C)'].includes(orderStatus)) return false;
        if (!['ALL', 'ACTIVE', 'FULFILLED', 'CANCELLED'].includes(normalizedStatus)) return false;
        return !query || [order.orderId, order.itemName, order.dishName].some((value) => String(value || '').toLowerCase().includes(query));
      })
      .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
    const start = (safePage - 1) * safeLimit;
    return { userId, total: all.length, page: safePage, limit: safeLimit, orders: all.slice(start, start + safeLimit) };
  }

  /** Worldwide Standard #6: Dark / Ghost Kitchen outlet type */
  setOutletType(outletId, { outletType, actor = 'ops_admin' }) {
    // outletType: 'DINE_IN' | 'DELIVERY_ONLY' | 'GHOST_KITCHEN' | 'CLOUD_KITCHEN'
    const o = this.outlets.get(outletId);
    if (!o) throw new Error('Outlet not found');
    const valid = ['DINE_IN', 'DELIVERY_ONLY', 'GHOST_KITCHEN', 'CLOUD_KITCHEN'];
    if (!valid.includes(outletType)) throw new Error('Invalid outlet type');
    o.outletType = outletType;
    this._audit('OUTLET_TYPE_UPDATED', actor, { outletId, outletType });
    this._saveState();
    return o;
  }

  /** Worldwide Standard #7: Surge / Dynamic Delivery Fee (peak hour pricing) */
  computeDynamicDeliveryFee({ h3Cell = SECTOR_78_H3.RES9_TOWER_B, dropMode = 'DOORSTEP', baseFeeInr = 20, timezone = this.config.defaultTimeZone || 'UTC' } = {}) {
    const parts = new Intl.DateTimeFormat('en-US', { timeZone: timezone, hour: '2-digit', hourCycle: 'h23' }).formatToParts(new Date());
    const hour = Number(parts.find((part) => part.type === 'hour')?.value);
    const isPeak = (hour >= 12 && hour <= 14) || (hour >= 19 && hour <= 22);
    const activeWavesInCell = h3Cell ? [...this.waves.values()].filter((w) => w.h3Cell === h3Cell && w.status === 'Open').length : 0;
    const surgeMultiplier = isPeak && activeWavesInCell < 2 ? 1.5 : 1.0;
    if (dropMode === 'HUB_DROP') return { feeInr: 0, surgeActive: false, surgeMultiplier: 1.0, timezone, dropMode };
    const feeInr = Number((baseFeeInr * surgeMultiplier).toFixed(2));
    return { feeInr, surgeActive: surgeMultiplier > 1.0, surgeMultiplier, isPeakHour: isPeak, timezone, dropMode };
  }

  /** Worldwide Standard #8: Multi-Language / i18n Locale Preference */
  setUserLocale(userId, { locale, timezone }) {
    const u = this.users.get(userId);
    if (!u) throw new Error('User not found');
    if (locale !== undefined) {
      if (typeof locale !== 'string' || !locale.trim()) throw new Error('Locale is required');
      new Intl.DateTimeFormat(locale);
      u.locale = locale;
    }
    if (timezone !== undefined) {
      if (typeof timezone !== 'string' || !timezone.trim()) throw new Error('Time zone is required');
      new Intl.DateTimeFormat('en-US', { timeZone: timezone });
      u.timezone = timezone;
    }
    this._saveState();
    return { userId, locale: u.locale, timezone: u.timezone };
  }

  /** Worldwide Standard #9: Accessibility Mode */
  setAccessibilityPreferences(userId, { screenReader = false, highContrast = false, largeFonts = false }) {
    const u = this.users.get(userId);
    if (!u) throw new Error('User not found');
    u.accessibility = { screenReader: Boolean(screenReader), highContrast: Boolean(highContrast), largeFonts: Boolean(largeFonts) };
    this._saveState();
    return { userId, accessibility: u.accessibility };
  }

  /** Worldwide Standard #10: Carbon Footprint Tracker */
  getCarbonFootprintSummary(userId) {
    const userOrders = [...this.orders.values()].filter((o) => o.userId === userId && o.status === 'Fulfilled');
    // Estimates: Hub Drop = 0.05 kg CO2 saved vs solo; Wave order = 0.12 kg CO2 saved vs solo delivery
    let co2SavedKg = 0;
    let hubDropCount = 0;
    let waveOrderCount = 0;
    let steelTiffinCount = (this.steelTiffins.get(userId)?.returned || 0);
    for (const o of userOrders) {
      if (o.dropMode === 'HUB_DROP') { co2SavedKg += 0.05; hubDropCount++; }
      const wave = this.waves.get(o.waveId);
      if (wave && wave.members.length >= 3) { co2SavedKg += 0.12; waveOrderCount++; }
    }
    co2SavedKg += steelTiffinCount * 0.08; // reusable tiffin saves ~80g plastic CO2
    return {
      userId,
      co2SavedKg: Number(co2SavedKg.toFixed(3)),
      hubDropOrders: hubDropCount,
      waveOrders: waveOrderCount,
      steelTiffinsReturned: steelTiffinCount,
      treesEquivalent: Number((co2SavedKg / 21).toFixed(4)), // 1 tree absorbs ~21kg CO2/year
      badge: co2SavedKg >= 5 ? '🌳 Eco Champion' : co2SavedKg >= 1 ? '🌱 Green Rider' : '♻️ Eco Starter',
    };
  }

  getRiderCarbonFootprintSummary(riderId) {
    const routes = [...this.routes.values()].filter((route) => route.riderId === riderId);
    const completedOrders = [...new Set(routes.flatMap((route) => (route.stops || []).flatMap((stop) => stop.orderIds || [])))]
      .map((orderId) => this.orders.get(orderId))
      .filter((order) => order?.status === 'Fulfilled');
    const hubDropOrders = completedOrders.filter((order) => order.dropMode === 'HUB_DROP').length;
    const waveOrders = completedOrders.filter((order) => (this.waves.get(order.waveId)?.members.length || 0) >= 3).length;
    const co2SavedKg = hubDropOrders * 0.05 + waveOrders * 0.12;
    return {
      riderId,
      completedDeliveries: completedOrders.length,
      hubDropOrders,
      waveOrders,
      co2SavedKg: Number(co2SavedKg.toFixed(3)),
      treesEquivalent: Number((co2SavedKg / 21).toFixed(4)),
      badge: co2SavedKg >= 5 ? '🌳 Eco Champion' : co2SavedKg >= 1 ? '🌱 Green Rider' : '♻️ Eco Starter',
    };
  }

  /** Worldwide Standard: Customer Wallet Top-Up */
  topupCustomerWallet({ userId = 'customer', amountInr = 250, method = 'UPI' } = {}) {
    const amt = Number(amountInr);
    if (!Number.isFinite(amt) || amt < 10 || amt > 10000) {
      throw new Error('Top-up amount must be between ₹10 and ₹10,000');
    }
    const txId = `wlt_${crypto.randomBytes(4).toString('hex')}`;
    this.ledger._acct(`wallet_${userId}`).posted += amt;
    this.ledger.entries.push({
      entryId: `ent_${this.ledger.entries.length + 1}`,
      transferId: txId,
      orderId: null,
      waveId: 'wallet_topup',
      debitAccount: `customer_${method.toLowerCase()}`,
      creditAccount: `wallet_${userId}`,
      amountInr: amt,
      entryType: 'WALLET_TOPUP',
      createdAt: new Date().toISOString(),
    });
    this._audit('WALLET_TOPPED_UP', userId, { txId, amountInr: amt, method });
    this._saveState();
    const walletBalanceInr = this.ledger._acct(`wallet_${userId}`).posted;
    return { txId, userId, amountInr: amt, method, walletBalanceInr };
  }
}
