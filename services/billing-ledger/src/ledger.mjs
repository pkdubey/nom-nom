/**
 * Nom Nom Double-Entry Ledger & Configurable ₹20/Order Billing Engine
 * Implements TigerBeetle-style Two-Phase Pending Transfers & Versioned Pricing Plans.
 */
export class DoubleEntryLedger {
  constructor() {
    this.transfers = new Map(); // idempotency/transfer_id -> transfer
    this.entries = [];          // immutable append-only journal
    this.balances = new Map();  // account_id -> { posted: number, pending: number }
    this.pricingPlans = new Map(); // outlet_id -> Array<PricingPlan>
    this.onboardingInvoiced = new Set(); // outlet_ids already billed one-time fee
  }

  _acct(id) {
    if (!this.balances.has(id)) this.balances.set(id, { posted: 0, pending: 0 });
    return this.balances.get(id);
  }

  /** Two-Phase Pending Hold (TigerBeetle CREATE_PENDING_TRANSFER) */
  createPendingHold({ transferId, fromAccount, toAccount, amountInr, orderId, waveId }) {
    if (this.transfers.has(transferId)) return this.transfers.get(transferId); // idempotent
    const tx = {
      transferId, fromAccount, toAccount, amountInr, orderId, waveId,
      state: 'PENDING', createdAt: new Date().toISOString(),
    };
    this.transfers.set(transferId, tx);
    this._acct(toAccount).pending += amountInr;
    return tx;
  }

  /** Finalize Pending Hold at Wave Closure (supports partial capture for Tier 2/3 discounts!) */
  postPendingHold(transferId, captureAmountInr) {
    const tx = this.transfers.get(transferId);
    if (!tx) throw new Error(`Unknown transfer: ${transferId}`);
    if (tx.state !== 'PENDING') return tx; // idempotent

    const capture = Math.min(captureAmountInr ?? tx.amountInr, tx.amountInr);
    const cashback = Number((tx.amountInr - capture).toFixed(2));

    this._acct(tx.toAccount).pending -= tx.amountInr;
    this._acct(tx.toAccount).posted += capture;
    this._acct(tx.fromAccount).posted -= capture;

    this.entries.push({
      entryId: `ent_${this.entries.length + 1}`,
      transferId, orderId: tx.orderId, waveId: tx.waveId,
      debitAccount: tx.fromAccount, creditAccount: tx.toAccount,
      amountInr: capture, entryType: 'ORDER_PAY', createdAt: new Date().toISOString(),
    });

    if (cashback > 0) {
      const walletAcct = `wallet_${tx.fromAccount}`;
      this._acct(walletAcct).posted += cashback;
      this.entries.push({
        entryId: `ent_${this.entries.length + 1}`,
        transferId: `${transferId}_cb`, orderId: tx.orderId, waveId: tx.waveId,
        debitAccount: 'nomnom_tier_promo', creditAccount: walletAcct,
        amountInr: cashback, entryType: 'WAVE_CASHBACK', createdAt: new Date().toISOString(),
      });
    }

    tx.state = 'POSTED';
    tx.capturedInr = capture;
    tx.cashbackInr = cashback;
    return tx;
  }

  /** Void Pending Hold on Wave Cancellation / Rejection (Compensation Saga) */
  voidPendingHold(transferId) {
    const tx = this.transfers.get(transferId);
    if (!tx || tx.state !== 'PENDING') return tx;
    this._acct(tx.toAccount).pending -= tx.amountInr;
    tx.state = 'VOIDED';
    return tx;
  }

  /** Configurable Versioned Merchant Pricing Plans (Zero Hard-Coding) */
  setPricingPlan({ outletId, onboardingFee = 999.0, perOrderRate = 20.0, effectiveFrom, approvedBy }) {
    const plans = this.pricingPlans.get(outletId) || [];
    const version = plans.length + 1;
    const plan = {
      planId: `plan_${outletId}_v${version}`,
      outletId,
      onboardingFee: Number(onboardingFee),
      perOrderRate: Number(perOrderRate),
      effectiveFrom: effectiveFrom || new Date(0).toISOString(),
      approvedBy,
      version,
    };
    plans.push(plan);
    this.pricingPlans.set(outletId, plans);
    return plan;
  }

  getActivePlanAt(outletId, atIso) {
    const plans = this.pricingPlans.get(outletId) || [];
    const ts = new Date(atIso).getTime();
    const eligible = plans
      .filter((p) => new Date(p.effectiveFrom).getTime() <= ts)
      .sort((a, b) => new Date(b.effectiveFrom).getTime() - new Date(a.effectiveFrom).getTime());
    return eligible[0] || { planId: 'default_v1', outletId, onboardingFee: 999.0, perOrderRate: 20.0, version: 1 };
  }

  /** Meter ₹20/order (or configured rate) for a Fulfilled Eligible Order */
  meterFulfilledOrder({ orderId, waveId, outletId, fulfilledAt }) {
    const meterKey = `meter_${orderId}`;
    if (this.transfers.has(meterKey)) return this.transfers.get(meterKey); // never double-count (BRL-022)

    const plan = this.getActivePlanAt(outletId, fulfilledAt);
    const entry = {
      entryId: `ent_${this.entries.length + 1}`,
      transferId: meterKey,
      orderId, waveId, outletId,
      planId: plan.planId, planVersion: plan.version,
      debitAccount: `merchant_${outletId}`,
      creditAccount: 'nomnom_usage_rental_revenue',
      amountInr: plan.perOrderRate,
      entryType: 'USAGE_RENTAL',
      createdAt: fulfilledAt,
    };
    this.transfers.set(meterKey, entry);
    this.entries.push(entry);
    this._acct('nomnom_usage_rental_revenue').posted += plan.perOrderRate;
    return entry;
  }

  generateMonthlyInvoice(outletId, { includeOnboarding = false } = {}) {
    const rentalLines = this.entries.filter((e) => e.entryType === 'USAGE_RENTAL' && e.outletId === outletId);
    const usageRentalSubtotal = rentalLines.reduce((s, l) => s + l.amountInr, 0);
    const plan = this.getActivePlanAt(outletId, new Date().toISOString());

    let oneTimeOnboardingFee = 0;
    if (includeOnboarding && !this.onboardingInvoiced.has(outletId)) {
      oneTimeOnboardingFee = plan.onboardingFee;
      this.onboardingInvoiced.add(outletId);
    }

    return {
      outletId,
      eligibleOrderCount: rentalLines.length,
      activeRateInr: plan.perOrderRate,
      usageRentalSubtotalInr: Number(usageRentalSubtotal.toFixed(2)),
      oneTimeOnboardingFeeInr: Number(oneTimeOnboardingFee.toFixed(2)),
      netPayableBeforeTaxInr: Number((usageRentalSubtotal + oneTimeOnboardingFee).toFixed(2)),
      lines: rentalLines,
    };
  }

  /** Maker-Checker 30-Day Revenue Impact Simulation (Section 32.3) */
  simulatePricingImpact(outletId, proposedPerOrderRate) {
    const rentalLines = this.entries.filter((e) => e.entryType === 'USAGE_RENTAL' && e.outletId === outletId);
    const sampleOrders = rentalLines.length > 0 ? rentalLines.length : 500;
    const currentPlan = this.getActivePlanAt(outletId, new Date().toISOString());
    const currentMonthlyInr = Number((sampleOrders * currentPlan.perOrderRate).toFixed(2));
    const projectedMonthlyInr = Number((sampleOrders * Number(proposedPerOrderRate)).toFixed(2));
    return {
      outletId,
      sampleOrderVolume: sampleOrders,
      currentRateInr: currentPlan.perOrderRate,
      proposedRateInr: Number(proposedPerOrderRate),
      currentMonthlyInr,
      projectedMonthlyInr,
      deltaInr: Number((projectedMonthlyInr - currentMonthlyInr).toFixed(2)),
    };
  }
}
