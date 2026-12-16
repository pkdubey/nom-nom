import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { api, DISH_IMAGES } from '../api/client.js';
import SiteFooter from '../components/SiteFooter.jsx';

const BLOG_POSTS = [
  {
    id: 'usage-rental',
    tag: 'ECONOMICS',
    readTime: '4 min read',
    date: 'Dec 2026',
    author: 'Nom Nom Economics Desk',
    img: DISH_IMAGES.itm_biryani,
    featured: true,
    title: 'Why ₹20/Order Beats 30% Commissions for Local Kitchens',
    summary: 'By replacing percentage commissions with a flat configurable usage rental, restaurants offer true dine-in menu prices without inflating online rates.',
    body: [
      'Legacy food delivery aggregators charge 25%–35% commission on every order, forcing restaurants to inflate online menu prices by 30%–40% just to break even.',
      'Nom Nom replaces percentage commissions with a transparent ₹20/fulfilled-order usage rental. Partner kitchens keep 100% of their menu price and display the verified Dine-In Price Parity badge.',
      'Combined with consolidated Meal Wave batch tickets, kitchens cook 5–10 portions in one batch instead of chaotic single-order tickets, cutting prep waste and boosting margins.',
    ],
    highlights: ['0% percentage commission', '100% Dine-In Price Parity', 'Consolidated KDS batch tickets'],
  },
  {
    id: 'corridor-wave',
    tag: 'LOGISTICS',
    readTime: '5 min read',
    date: 'Dec 2026',
    author: 'Routing & VRP Team',
    img: DISH_IMAGES.itm_paneer_biryani,
    title: 'Inside the 500m Corridor Wave & ₹0 Society Gate Hub Drop',
    summary: 'How Uber H3 spatial bucketing and OR-Tools CVRPTW cut redundant rider trips while keeping Biryani above 66°C.',
    body: [
      'Using Uber H3 Resolution-9 spatial cells (~174m edge), Nom Nom groups neighbouring orders heading to the same gated society or tech park into a single Meal Wave.',
      'Instead of 6 riders waiting at society elevators, 1 rider drops sealed thermal crates at the Society Gate Hub with 6-digit OTP/QR verification—unlocking ₹0 delivery for customers and 2.4x higher hourly earnings for riders.',
    ],
    highlights: ['Uber H3 Res-9 spatial matching', '≤ 500m / 3-min corridor detour', '₹0 Society Gate Hub Drop'],
  },
  {
    id: 'steel-tiffin',
    tag: 'SUSTAINABILITY',
    readTime: '3 min read',
    date: 'Dec 2026',
    author: 'Green Operations',
    img: DISH_IMAGES.itm_jain_thali,
    title: 'Zero-Plastic Steel-Tiffin Mesh: Circular Food Delivery',
    summary: 'Students and gated societies save packaging fees by opting into reusable steel dabbas collected on the next hub drop.',
    body: [
      'Single-use plastic containers create thousands of tonnes of urban waste every week and trap steam that makes crispy food soggy.',
      'With Nom Nom Steel-Tiffin Mesh, customers opt into sanitized stainless-steel dabbas for ₹0 packaging fee. Riders collect rinsed dabbas during their next scheduled Gate Hub Drop.',
    ],
    highlights: ['₹0 packaging fee', 'Zero single-use plastic', 'Automated hub-drop return loop'],
  },
  {
    id: 'ai-ripple',
    tag: 'AI & TECH',
    readTime: '4 min read',
    date: 'Dec 2026',
    author: 'Nom Nom AI Lab',
    img: DISH_IMAGES.itm_fries,
    title: 'How Our Bilingual AI Concierge & H3 Ripple Engine Predict Demand',
    summary: 'Semantic dish clustering, LightGBM H3 demand forecasting, and EN/Hinglish voice-to-wave ordering with BRL-004 UPI safety.',
    body: [
      'When a customer searches in an H3 cell, our Ripple Engine forecasts whether neighbouring demand can unlock Tier 2 (8% OFF) or Tier 3 (15% OFF) batch savings.',
      'Our bilingual AI Concierge lets customers search, track live orders, apply coupons, and stage Meal Waves in English or Hinglish—always requiring explicit human UPI confirmation before payment.',
    ],
    highlights: ['EN & Hinglish AI Concierge', 'BRL-004 human UPI confirmation', 'Max 2 ripple nudges/day cap'],
  },
  {
    id: 'dietary-shield',
    tag: 'COMMUNITY',
    readTime: '3 min read',
    date: 'Dec 2026',
    author: 'Trust & Safety',
    img: DISH_IMAGES.itm_dosa,
    title: 'Dietary Shield: Enforcing 100% Pure Veg & Jain Kitchen Integrity',
    summary: 'Dedicated veg fryers, mandatory first-login dietary filters, and automated badge suspension on SKU violations.',
    body: [
      'For Pure Veg and Jain households, a simple menu tag is not enough. Cross-contamination in shared fryers or kitchens breaks trust.',
      'Nom Nom enforces outlet-level attestations including Dedicated Veg Tawa/Fryer and 100% Pure Veg Kitchen. Any non-veg SKU added to a Pure Veg Kitchen triggers instant automatic badge suspension.',
    ],
    highlights: ['Dedicated Veg Tawa/Fryer', 'Mandatory Jain & Veg filters', 'Auto-suspension on violation'],
  },
  {
    id: 'iot-thermal',
    tag: 'LOGISTICS',
    readTime: '4 min read',
    date: 'Dec 2026',
    author: 'IoT Telemetry Team',
    img: DISH_IMAGES.itm_butter_chicken,
    title: '67°C IoT Thermal Crates & 60-Second Proof-Based Auto-Refunds',
    summary: 'No more chatbots for cold food: live MQTT crate temperature sensors trigger instant refunds if warmth drops below 55°C.',
    body: [
      'Every Dish category has a strict thermal decay cap enforced by our OR-Tools VRP solver—12 minutes for Crispy Fries and Masala Dosa, and 30 minutes for Dum Biryani.',
      'Live IoT sensors inside rider crates stream temperature telemetry. If a crate dips below 55°C, our saga engine triggers a 60-second automated Wallet/UPI refund.',
    ],
    highlights: ['Item-level thermal decay caps', 'Live MQTT crate sensors', '60-second automated refunds'],
  },
];

const CONTENT = {
  privacy: {
    badge: 'DPDP Act 2023 Compliant',
    title: 'Privacy Policy',
    subtitle: 'Your dietary preferences, live location, and order history stay 100% private and encrypted.',
    metrics: ['15m Ephemeral Intents', 'Zero Peer PII', '1-Click Erasure'],
    highlights: [
      'Neighbours only see anonymised wave counts, never your name or flat.',
      'Search intents auto-expire in 15 minutes with zero auto-ordering.',
      'Full DPDP 2023 consent withdrawal & PII erasure controls.',
    ],
    sections: [
      { h: 'Zero Peer PII in Meal Waves', p: 'Neighbours only see anonymised wave counts (e.g. "4 neighbours ordering Biryani"). Your name, phone number, flat number, and exact address are never shared with other customers.' },
      { h: '15-Minute Ephemeral Search Intents', p: 'Search intents used for local demand matching automatically expire after 15 minutes and never trigger an order or payment without explicit opt-in.' },
      { h: 'Live GPS & Location Privacy', p: 'Browser GPS coordinates are used strictly to filter serviceable H3 Res-9 kitchens and compute accurate delivery distance; you can switch or clear saved addresses anytime.' },
      { h: 'Right to Erasure & Consent Control', p: 'You can withdraw consent or erase PII anytime via /v1/privacy/erase while statutory GST/financial ledger records remain safely anonymised.' },
    ],
  },
  security: {
    badge: 'Enterprise Security',
    title: 'Security & Trust',
    subtitle: 'End-to-end tokenised payments, tamper-evident QR seals, IoT telemetry, and strict RBAC governance.',
    metrics: ['PCI-DSS Tokenised', 'QR Chain-of-Custody', '5-Role RBAC'],
    highlights: [
      'Zero raw card or UPI PIN storage on Nom Nom servers.',
      'Tamper-evident QR seals & 6-digit OTP Proof of Delivery.',
      'Immutable audit trail for every admin & FinOps action.',
    ],
    sections: [
      { h: 'PCI-DSS Tokenised UPI & Card Payments', p: 'Nom Nom never stores raw card/UPI credentials. All transactions use idempotent payment gateway tokens with double-entry ledger reconciliation.' },
      { h: 'IoT Thermal Crate & QR Chain-of-Custody', p: 'Every Meal Wave bag is sealed with a tamper-evident QR code and monitored via IoT crate temperature sensors (>55°C SLA).' },
      { h: 'Role-Based Access Control (RBAC)', p: 'Internal operations, finance, support, and configuration teams operate under strict least-privilege RBAC with immutable audit logs.' },
      { h: 'Human-in-the-Loop AI Safety (BRL-004)', p: 'Our Voice-to-Wave and AI Concierge agents can plan carts and check dietary rules, but can never charge UPI/cards without explicit user confirmation.' },
    ],
  },
  terms: {
    badge: 'Platform Terms',
    title: 'Terms of Service',
    subtitle: 'Transparent rules for customers, restaurant partners, and delivery riders across all Meal Waves.',
    metrics: ['Individual Carts', 'Dine-In Price Parity', '60s Auto-Refund'],
    highlights: [
      'Independent cart, payment, GST invoice, and refund per user.',
      'Automatic Wallet/UPI cashback when Tier 2/3 unlocks.',
      'Transparent ₹20/order restaurant usage rental with maker-checker versioning.',
    ],
    sections: [
      { h: 'Individual Order Ownership', p: 'Even in a group Meal Wave, every participant maintains an independent cart, payment, refund, and GST-compliant PDF tax invoice.' },
      { h: 'Dine-In Price Parity & Wave Cashback', p: 'Partner restaurants commit to dine-in menu pricing. When higher Wave Tiers unlock before cutoff, early joiners receive automatic Wallet/UPI cashback.' },
      { h: '60-Second IoT Auto-Refund Policy', p: 'If an item is marked out-of-stock by the kitchen or crate temperature drops below 55°C, Nom Nom automatically initiates a full refund.' },
      { h: 'Gate Hub Drop & Locker Verification', p: 'Orders placed with ₹0 Gate Hub Drop are verified via 6-digit OTP or QR scan at the designated society gate or heated smart locker.' },
    ],
  },
};

const NAV_TABS = [
  { to: '/blog', label: 'Blog', id: 'blog' },
  { to: '/privacy', label: 'Privacy', id: 'privacy' },
  { to: '/security', label: 'Security', id: 'security' },
  { to: '/terms', label: 'Terms', id: 'terms' },
  { to: '/support', label: 'Help & Support', id: 'support' },
  { to: '/report-fraud', label: 'Report Fraud', id: 'report-fraud' },
];

export default function InfoPage({ page }) {
  const [form, setForm] = useState({
    orderId: '',
    userId: localStorage.getItem('nn_cust_id') || 'guest',
    category: page === 'report-fraud' ? 'PRICE_PARITY_VIOLATION' : 'ORDER_TRACKING',
    description: '',
  });
  const [submitted, setSubmitted] = useState(null);
  const [blogTag, setBlogTag] = useState('ALL');
  const [activePost, setActivePost] = useState(null);

  const isFormPage = page === 'support' || page === 'report-fraud';
  const data = CONTENT[page] || {
    badge: page === 'report-fraud' ? 'Trust & Safety' : page === 'support' ? '24×7 Priority Care' : 'Nom Nom Stories',
    title: page === 'report-fraud' ? 'Report a Fraud' : page === 'support' ? 'Help & Support' : 'Nom Nom Blog',
    subtitle: page === 'report-fraud'
      ? 'Report suspicious menu pricing, fake outlets, or unauthorised transactions directly to our Trust & Safety team.'
      : page === 'support'
      ? 'Need help with a Meal Wave, ₹0 Gate Hub Drop OTP, or thermal refund? Raise a ticket or check instant answers.'
      : 'Stories from the frontlines of hyperlocal Meal Waves, ₹20/order kitchen economics, IoT thermal logistics, and AI.',
    metrics: page === 'blog' ? ['6 Deep-Dive Stories', 'Economics & Tech', 'Community Insights'] : ['< 60s Thermal Refund', 'Photo Evidence Support', '24×7 Escalation Desk'],
  };

  const submitTicket = async (e) => {
    e.preventDefault();
    const res = await api('/v1/support/tickets', 'POST', {
      orderId: form.orderId || 'GENERAL',
      userId: form.userId || 'guest',
      issueType: page === 'report-fraud' ? `FRAUD_${form.category}` : form.category,
      description: form.description || 'Customer inquiry',
    });
    setSubmitted(res);
  };

  const blogCategories = ['ALL', 'ECONOMICS', 'LOGISTICS', 'SUSTAINABILITY', 'AI & TECH', 'COMMUNITY'];
  const featuredPost = BLOG_POSTS.find((p) => p.featured) || BLOG_POSTS[0];
  const filteredPosts = BLOG_POSTS.filter((p) => blogTag === 'ALL' || p.tag === blogTag);

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF9F6]">
      {/* Branded Top Header + Cross-Page Pills */}
      <header className="glass border-b border-stone-200/80 px-4 sm:px-6 py-3 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto flex flex-wrap justify-between items-center gap-3">
          <Link to="/" className="flex items-center gap-2.5 shrink-0">
            <img src="/images/nomnom_logo.png" alt="Nom Nom" className="w-9 h-9 object-contain" />
            <span className="font-black text-base sm:text-lg tracking-tight">
              <span className="text-stone-950">NOM</span>{' '}
              <span className="text-[#059669]">NOM</span>
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-1.5 text-xs font-bold">
            {NAV_TABS.map((t) => (
              <Link
                key={t.id}
                to={t.to}
                className={`px-3 py-1.5 rounded-full transition ${page === t.id ? 'brand-grad text-white shadow-sm' : 'text-stone-600 hover:bg-emerald-50 hover:text-emerald-800'}`}
              >
                {t.label}
              </Link>
            ))}
          </nav>

          <Link to="/" className="px-4 py-2 rounded-xl brand-grad text-white text-xs font-extrabold shadow-sm shrink-0">
            ← Back to Food Discovery
          </Link>
        </div>
      </header>

      {/* World-Class Dark Emerald Hero Banner */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#064E3B] via-[#065F46] to-[#0F172A] text-white py-12 sm:py-16 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto relative z-10 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/20 text-[11px] font-extrabold uppercase tracking-wider text-emerald-200">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              {data.badge}
            </div>
            <h1 className="text-3xl sm:text-5xl font-black tracking-tight leading-tight">{data.title}</h1>
            <p className="text-sm sm:text-base text-white/85 leading-relaxed">{data.subtitle}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            {(data.metrics || []).map((m) => (
              <span key={m} className="px-3.5 py-2 rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 text-xs font-extrabold text-emerald-100">
                ✓ {m}
              </span>
            ))}
          </div>
        </div>
      </section>

      <main className="max-w-7xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-8 flex-1">
        {/* Mobile Quick Tabs */}
        <div className="flex md:hidden gap-1.5 overflow-x-auto pb-1">
          {NAV_TABS.map((t) => (
            <Link
              key={t.id}
              to={t.to}
              className={`px-3 py-1.5 rounded-full text-xs font-bold whitespace-nowrap border ${page === t.id ? 'brand-grad text-white border-transparent' : 'bg-white border-stone-200 text-stone-700'}`}
            >
              {t.label}
            </Link>
          ))}
        </div>

        {page === 'blog' ? (
          <div className="space-y-8">
            {/* Featured Lead Story */}
            <div className="card overflow-hidden grid grid-cols-1 lg:grid-cols-12 border border-emerald-200/70">
              <div className="lg:col-span-5 h-56 lg:h-auto relative">
                <img src={featuredPost.img} alt={featuredPost.title} className="w-full h-full object-cover" />
                <span className="absolute top-3 left-3 px-3 py-1 rounded-full bg-black/75 text-emerald-300 text-[10px] font-extrabold uppercase tracking-wider">
                  ★ Featured Story
                </span>
              </div>
              <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between space-y-4">
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold text-stone-500">
                    <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-extrabold">{featuredPost.tag}</span>
                    <span>• {featuredPost.readTime}</span>
                    <span>• {featuredPost.date}</span>
                  </div>
                  <h2 className="text-xl sm:text-2xl font-black text-stone-950 leading-snug">{featuredPost.title}</h2>
                  <p className="text-sm text-stone-600 leading-relaxed">{featuredPost.summary}</p>
                  <div className="flex flex-wrap gap-2 pt-1">
                    {featuredPost.highlights.map((h) => (
                      <span key={h} className="px-2.5 py-1 rounded-xl bg-stone-100 text-stone-700 text-[11px] font-bold">✓ {h}</span>
                    ))}
                  </div>
                </div>
                <div className="flex items-center justify-between pt-3 border-t border-stone-100">
                  <span className="text-xs font-bold text-stone-500">By {featuredPost.author}</span>
                  <button onClick={() => setActivePost(featuredPost)} className="px-4 py-2 rounded-xl brand-grad text-white text-xs font-extrabold shadow-sm">
                    Read Full Story →
                  </button>
                </div>
              </div>
            </div>

            {/* Category Filter Pills */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap gap-1.5">
                {blogCategories.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setBlogTag(cat)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-extrabold border transition ${blogTag === cat ? 'brand-grad text-white border-transparent shadow-sm' : 'bg-white border-stone-200 text-stone-700 hover:bg-emerald-50'}`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
              <span className="text-xs font-bold text-stone-500">{filteredPosts.length} article(s)</span>
            </div>

            {/* 6-Card Editorial Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredPosts.map((post) => (
                <article
                  key={post.id}
                  onClick={() => setActivePost(post)}
                  className="card overflow-hidden flex flex-col justify-between cursor-pointer hover:-translate-y-1 transition group"
                >
                  <div>
                    <div className="relative h-44 overflow-hidden bg-stone-100">
                      <img src={post.img} alt={post.title} className="w-full h-full object-cover group-hover:scale-105 transition duration-500" />
                      <span className="absolute top-3 left-3 px-2.5 py-0.5 rounded-full bg-white/95 text-[#059669] text-[10px] font-extrabold shadow">
                        {post.tag}
                      </span>
                      <span className="absolute top-3 right-3 px-2.5 py-0.5 rounded-full bg-black/70 text-white text-[10px] font-bold">
                        {post.readTime}
                      </span>
                    </div>
                    <div className="p-5 space-y-2.5">
                      <h3 className="font-extrabold text-base text-stone-950 group-hover:text-[#059669] transition leading-snug">
                        {post.title}
                      </h3>
                      <p className="text-xs text-stone-600 leading-relaxed">{post.summary}</p>
                    </div>
                  </div>
                  <div className="px-5 pb-4 pt-2 border-t border-stone-100 flex items-center justify-between text-[11px]">
                    <span className="font-bold text-stone-500">{post.author}</span>
                    <span className="font-extrabold text-[#059669]">Read →</span>
                  </div>
                </article>
              ))}
            </div>
          </div>
        ) : isFormPage ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Left Quick Self-Help & Trust Guarantees */}
            <div className="lg:col-span-5 space-y-4">
              <div className="card p-6 space-y-4">
                <h2 className="font-extrabold text-base text-stone-950">
                  {page === 'report-fraud' ? '🛡️ Zero-Tolerance Fraud Checks' : '⚡ Instant Self-Service Help'}
                </h2>
                <div className="space-y-3 text-xs">
                  {(page === 'report-fraud'
                    ? [
                        { q: 'Menu Price Inflation', a: 'If an outlet charges more than dine-in menu rates, report it for instant Price Parity audit.' },
                        { q: 'Pure Veg Kitchen Violation', a: 'Any non-veg item found under a Pure Veg Kitchen triggers automatic badge suspension.' },
                        { q: 'Unauthorised UPI Charge', a: 'Share the Order ID — our FinOps ledger team audits idempotent payment holds within 15 minutes.' },
                      ]
                    : [
                        { q: '60-Second Thermal Auto-Refund', a: 'If crate temp drops below 55°C or an item is OOS, your Wallet/UPI refund triggers automatically.' },
                        { q: 'Where is my Gate Hub OTP?', a: 'Open My Orders → 📍 Track to view your 6-digit Society Gate Hub / Smart Locker OTP.' },
                        { q: 'Need Photo Evidence Help?', a: 'Log in on the Customer App → My Orders → 🎧 Help to attach dish photos directly.' },
                      ]
                  ).map((item) => (
                    <div key={item.q} className="p-3.5 rounded-2xl bg-stone-50 border border-stone-200 space-y-1">
                      <div className="font-extrabold text-stone-900">{item.q}</div>
                      <div className="text-stone-600 leading-relaxed">{item.a}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Right Interactive Ticket Form */}
            <form onSubmit={submitTicket} className="lg:col-span-7 card p-6 sm:p-8 space-y-5">
              <div>
                <h2 className="font-extrabold text-lg text-stone-950">
                  {page === 'report-fraud' ? 'Submit a Trust & Safety Report' : 'Raise a Priority Support Ticket'}
                </h2>
                <p className="text-xs text-stone-500">Directly synced with our Admin Support &amp; FinOps Desk.</p>
              </div>
              {submitted ? (
                <div className="p-5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 space-y-2">
                  <div className="font-extrabold text-sm">✓ Ticket {submitted.ticketId} Created!</div>
                  <p className="text-xs">Category: <b>{submitted.issueType}</b> • Status: <b>{submitted.status}</b>. Our team will respond shortly.</p>
                  <button type="button" onClick={() => setSubmitted(null)} className="px-4 py-2 rounded-xl brand-grad text-white text-xs font-extrabold">
                    Submit Another Ticket
                  </button>
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="text-xs font-bold text-stone-600">Category</label>
                      <select
                        value={form.category}
                        onChange={(e) => setForm({ ...form, category: e.target.value })}
                        className="w-full mt-1 px-3.5 py-2.5 rounded-xl border border-stone-300 text-xs font-semibold bg-white"
                      >
                        {page === 'report-fraud' ? (
                          <>
                            <option value="PRICE_PARITY_VIOLATION">Menu Price Inflation</option>
                            <option value="DIETARY_SHIELD_BREACH">Pure Veg / Dietary Violation</option>
                            <option value="PAYMENT_FRAUD">Unauthorised Payment / Fake Outlet</option>
                          </>
                        ) : (
                          <>
                            <option value="ORDER_TRACKING">Order Tracking / Delay</option>
                            <option value="THERMAL_REFUND">Cold Food / 60s Refund</option>
                            <option value="HUB_DROP_OTP">Gate Hub OTP / Locker Issue</option>
                            <option value="ITEM_ISSUE">Missing / Spilled Item</option>
                          </>
                        )}
                      </select>
                    </div>
                    <div>
                      <label className="text-xs font-bold text-stone-600">Order ID (Optional)</label>
                      <input
                        value={form.orderId}
                        onChange={(e) => setForm({ ...form, orderId: e.target.value })}
                        placeholder="e.g. ord_77120"
                        className="w-full mt-1 px-3.5 py-2.5 rounded-xl border border-stone-300 text-xs font-semibold"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="text-xs font-bold text-stone-600">Describe the Issue</label>
                    <textarea
                      required
                      rows={4}
                      value={form.description}
                      onChange={(e) => setForm({ ...form, description: e.target.value })}
                      placeholder="Share complete details so we can resolve this fast..."
                      className="w-full mt-1 px-3.5 py-2.5 rounded-xl border border-stone-300 text-xs font-semibold"
                    />
                  </div>
                  <button type="submit" className="px-6 py-3 rounded-xl brand-grad text-white text-xs sm:text-sm font-extrabold shadow-md">
                    {page === 'report-fraud' ? 'Submit Fraud Report →' : 'Submit Support Ticket →'}
                  </button>
                </>
              )}
            </form>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left Key Guarantees Sidebar */}
            <aside className="lg:col-span-4 card p-6 space-y-4 lg:sticky lg:top-20">
              <div className="font-extrabold text-sm text-stone-950">Key Platform Guarantees</div>
              <div className="space-y-2.5">
                {(data.highlights || []).map((h) => (
                  <div key={h} className="p-3 rounded-2xl bg-emerald-50/70 border border-emerald-200/70 text-xs font-semibold text-emerald-950 flex gap-2">
                    <span className="text-[#059669] font-black">✓</span>
                    <span>{h}</span>
                  </div>
                ))}
              </div>
              <div className="pt-2 border-t border-stone-100 text-[11px] text-stone-500">
                Need clarification? <Link to="/support" className="text-[#059669] font-extrabold underline">Contact 24×7 Support →</Link>
              </div>
            </aside>

            {/* Right Numbered Policy Cards */}
            <div className="lg:col-span-8 space-y-4">
              {(data.sections || []).map((s, idx) => (
                <div key={s.h} className="card p-6 space-y-2.5 border-l-4 border-l-[#059669]">
                  <div className="flex items-center gap-2.5">
                    <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[11px] font-black">
                      0{idx + 1}
                    </span>
                    <h2 className="font-extrabold text-base text-stone-950">{s.h}</h2>
                  </div>
                  <p className="text-sm text-stone-600 leading-relaxed">{s.p}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>

      {/* Blog Full-Article Reader Modal */}
      {activePost && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-2xl w-full max-h-[88vh] overflow-y-auto shadow-2xl border border-stone-200">
            <div className="relative h-56">
              <img src={activePost.img} alt={activePost.title} className="w-full h-full object-cover" />
              <button
                onClick={() => setActivePost(null)}
                className="absolute top-3 right-3 w-8 h-8 rounded-full bg-black/70 text-white font-bold text-xs flex items-center justify-center"
              >
                ✕
              </button>
              <span className="absolute bottom-3 left-4 px-3 py-1 rounded-full bg-emerald-600 text-white text-[10px] font-extrabold">
                {activePost.tag} • {activePost.readTime}
              </span>
            </div>
            <div className="p-6 sm:p-8 space-y-4">
              <h2 className="text-2xl font-black text-stone-950 leading-snug">{activePost.title}</h2>
              <div className="text-xs font-bold text-stone-500">By {activePost.author} • {activePost.date}</div>
              <div className="space-y-3 text-sm text-stone-700 leading-relaxed">
                {activePost.body.map((para, i) => (
                  <p key={i}>{para}</p>
                ))}
              </div>
              <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 space-y-1.5">
                <div className="text-xs font-extrabold text-emerald-900">Key Takeaways</div>
                {activePost.highlights.map((h) => (
                  <div key={h} className="text-xs font-semibold text-emerald-800">✓ {h}</div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      <SiteFooter />
    </div>
  );
}
