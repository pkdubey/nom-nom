import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/client.js';

const CONTENT = {
  privacy: {
    badge: 'DPDP Act 2023 Compliant',
    title: 'Privacy Policy',
    subtitle: 'Your dietary preferences, location, and order history stay 100% private.',
    sections: [
      { h: 'Zero Peer PII in Meal Waves', p: 'Neighbours only see anonymised wave counts (e.g. "4 neighbours ordering Biryani"). Your name, phone number, flat number, and exact address are never shared with other customers.' },
      { h: '15-Minute Ephemeral Search Intents', p: 'Search intents used for local demand matching automatically expire after 15 minutes and never trigger an order or payment without explicit opt-in.' },
      { h: 'Right to Erasure & Consent Control', p: 'You can withdraw consent or erase PII anytime while statutory GST/financial ledger records remain safely anonymised.' },
    ],
  },
  security: {
    badge: 'Enterprise Security',
    title: 'Security & Trust',
    subtitle: 'End-to-end encrypted payments, tamper-evident QR seals, and RBAC governance.',
    sections: [
      { h: 'PCI-DSS Tokenised UPI & Card Payments', p: 'Nom Nom never stores raw card/UPI credentials. All transactions use idempotent payment gateway tokens with double-entry ledger reconciliation.' },
      { h: 'IoT Thermal Crate & QR Chain-of-Custody', p: 'Every Meal Wave bag is sealed with a tamper-evident QR code and monitored via IoT crate temperature sensors (>55°C SLA).' },
      { h: 'Role-Based Access Control (RBAC)', p: 'Internal operations, finance, and support teams operate under strict least-privilege RBAC with immutable audit logs.' },
    ],
  },
  terms: {
    badge: 'Platform Terms',
    title: 'Terms of Service',
    subtitle: 'Transparent rules for customers, restaurant partners, and delivery riders.',
    sections: [
      { h: 'Individual Order Ownership', p: 'Even in a group Meal Wave, every participant maintains an independent cart, payment, refund, and tax invoice.' },
      { h: 'Dine-In Price Parity & Wave Cashback', p: 'Partner restaurants commit to dine-in menu pricing. When higher Wave Tiers unlock before cutoff, early joiners receive automatic Wallet/UPI cashback.' },
      { h: '60-Second IoT Auto-Refund Policy', p: 'If an item is marked out-of-stock or crate temperature drops below 55°C, Nom Nom automatically initiates a full refund.' },
    ],
  },
  blog: {
    badge: 'Nom Nom Stories',
    title: 'Nom Nom Blog',
    subtitle: 'How community Meal Waves are making hyperlocal food fairer, hotter, and zero-waste.',
    posts: [
      { tag: 'ECONOMICS', title: 'Why ₹20/Order Beats 30% Commissions for Local Kitchens', summary: 'By replacing percentage commissions with a flat configurable usage rental, restaurants offer true dine-in menu prices without inflating online rates.' },
      { tag: 'LOGISTICS', title: 'Inside the 500m Corridor Wave & ₹0 Society Gate Hub Drop', summary: 'How Uber H3 spatial bucketing and OR-Tools CVRPTW cut redundant rider trips while keeping Biryani above 66°C.' },
      { tag: 'SUSTAINABILITY', title: 'Zero-Plastic Steel-Tiffin Mesh: Circular Food Delivery', summary: 'Students and gated societies save packaging fees by opting into reusable steel dabbas collected on the next hub drop.' },
    ],
  },
};

export default function InfoPage({ page }) {
  const [form, setForm] = useState({ orderId: '', userId: localStorage.getItem('nn_cust_id') || 'guest', description: '' });
  const [submitted, setSubmitted] = useState(null);
  const data = CONTENT[page] || CONTENT.privacy;
  const isFormPage = page === 'support' || page === 'report-fraud';

  const submitTicket = async (e) => {
    e.preventDefault();
    const res = await api('/v1/support/tickets', 'POST', {
      orderId: form.orderId || 'GENERAL',
      userId: form.userId || 'guest',
      issueType: page === 'report-fraud' ? 'FRAUD_REPORT' : 'HELP_SUPPORT',
      description: form.description || 'Customer inquiry',
    });
    setSubmitted(res);
  };

  return (
    <div className="min-h-screen flex flex-col">
      <header className="glass border-b border-stone-200 px-6 py-3.5 flex justify-between items-center sticky top-0 z-20">
        <Link to="/" className="flex items-center gap-2.5">
          <img src="/images/nomnom_logo.png" alt="Nom Nom" className="w-9 h-9 object-contain" />
          <span className="font-extrabold text-base tracking-tight">NOM NOM</span>
        </Link>
        <Link to="/" className="px-4 py-2 rounded-xl brand-grad text-white text-xs font-extrabold shadow-sm">← Back to Food Discovery</Link>
      </header>

      <main className="max-w-4xl w-full mx-auto p-6 sm:p-10 space-y-6 flex-1">
        <div className="card p-8 space-y-3">
          <span className="inline-block px-3 py-1 rounded-full bg-orange-100 text-[#F97316] text-[11px] font-extrabold uppercase tracking-wider">
            {page === 'report-fraud' ? 'Trust & Safety' : page === 'support' ? '24x7 Care' : data.badge}
          </span>
          <h1 className="text-3xl font-extrabold text-stone-950">
            {page === 'report-fraud' ? 'Report a Fraud' : page === 'support' ? 'Help & Support' : data.title}
          </h1>
          <p className="text-sm text-stone-600">
            {page === 'report-fraud'
              ? 'Report suspicious pricing, fake outlets, or unauthorised transactions directly to our Trust & Safety team.'
              : page === 'support'
              ? 'Need help with a Meal Wave, ₹0 Hub Drop OTP, or refund? Submit a ticket for priority resolution.'
              : data.subtitle}
          </p>
        </div>

        {isFormPage ? (
          <form onSubmit={submitTicket} className="card p-8 space-y-4">
            {submitted ? (
              <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm font-bold">
                ✓ Ticket <b>{submitted.ticketId}</b> created ({submitted.issueType}). Our team will respond shortly.
              </div>
            ) : (
              <>
                <div>
                  <label className="text-xs font-bold text-stone-600">Order ID (Optional)</label>
                  <input value={form.orderId} onChange={(e) => setForm({ ...form, orderId: e.target.value })} placeholder="e.g. ord_77120" className="w-full mt-1 px-4 py-2.5 rounded-xl border border-stone-300 text-sm" />
                </div>
                <div>
                  <label className="text-xs font-bold text-stone-600">Describe the Issue</label>
                  <textarea required rows={4} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Share complete details..." className="w-full mt-1 px-4 py-2.5 rounded-xl border border-stone-300 text-sm" />
                </div>
                <button type="submit" className="px-6 py-3 rounded-xl brand-grad text-white text-sm font-extrabold shadow-md">
                  {page === 'report-fraud' ? 'Submit Fraud Report →' : 'Submit Support Ticket →'}
                </button>
              </>
            )}
          </form>
        ) : page === 'blog' ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {data.posts.map((post) => (
              <div key={post.title} className="card p-6 space-y-3">
                <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-[#16A34A] text-[10px] font-extrabold">{post.tag}</span>
                <h2 className="font-extrabold text-base text-stone-950">{post.title}</h2>
                <p className="text-xs text-stone-600 leading-relaxed">{post.summary}</p>
              </div>
            ))}
          </div>
        ) : (
          <div className="space-y-4">
            {data.sections.map((s) => (
              <div key={s.h} className="card p-6 space-y-2">
                <h2 className="font-extrabold text-base text-stone-950">{s.h}</h2>
                <p className="text-sm text-stone-600 leading-relaxed">{s.p}</p>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
