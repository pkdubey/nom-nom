import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, DISH_IMAGES } from '../api/client.js';
import { useLiveLocation } from '../hooks/useLiveLocation.js';

const ROLE_MODULES = {
  SUPER_ADMIN: ['overview', 'users', 'restaurants', 'waves', 'orders', 'riders', 'pricing', 'ledger', 'support', 'rules', 'rbac'],
  OPS_ADMIN: ['overview', 'restaurants', 'waves', 'orders', 'riders', 'support'],
  FINANCE_ADMIN: ['overview', 'pricing', 'ledger'],
  SUPPORT_ADMIN: ['overview', 'users', 'orders', 'support'],
  CONFIG_ADMIN: ['overview', 'rules'],
};

function NavIcon({ id, active, className }) {
  const cls = className || `w-[18px] h-[18px] shrink-0 ${active ? 'text-white' : 'text-stone-700'}`;
  const paths = {
    overview: <path d="M3 3v18h18M7 16l4-4 4 4 5-6" />,
    users: <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2M9 7a4 4 0 1 0 0 8 4 4 0 0 0 0-8zm14 14v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />,
    restaurants: <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zM9 22V12h6v10" />,
    waves: <path d="M2 12c2-3 4-3 6 0s4 3 6 0 4-3 6 0M2 17c2-3 4-3 6 0s4 3 6 0 4-3 6 0" />,
    orders: <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />,
    riders: <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />,
    pricing: <path d="M12 1v22M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />,
    ledger: <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zM14 2v6h6M16 13H8M16 17H8" />,
    support: <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />,
    rules: <path d="M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.6.77 1.02 1.4 1.13H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />,
    rbac: <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10zM9 12l2 2 4-4" />,
  };
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={cls}>
      {paths[id]}
    </svg>
  );
}

const MODULES = [
  { id: 'overview', label: 'Executive Overview', group: 'Analytics' },
  { id: 'users', label: 'Users & Dietary', group: 'Operations' },
  { id: 'restaurants', label: 'Restaurants & Menus', group: 'Operations' },
  { id: 'waves', label: 'Meal Waves', group: 'Operations' },
  { id: 'orders', label: 'Orders & Overrides', group: 'Operations' },
  { id: 'riders', label: 'Riders & IoT', group: 'Logistics' },
  { id: 'pricing', label: '₹20/Order Pricing', group: 'Finance' },
  { id: 'ledger', label: 'Double-Entry Ledger', group: 'Finance' },
  { id: 'support', label: 'Support & Audit', group: 'Governance' },
  { id: 'rules', label: 'H3 & Wave Rules', group: 'Governance' },
  { id: 'rbac', label: 'RBAC Roles', group: 'Governance' },
];

function AreaSpark({ id, color = '#F97316', points = '0,22 18,17 36,19 54,10 72,12 90,3' }) {
  return (
    <svg viewBox="0 0 92 26" className="w-24 h-8 overflow-visible">
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.28" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <polygon fill={`url(#${id})`} points={`0,26 ${points} 90,26`} />
      <polyline fill="none" stroke={color} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" points={points} />
    </svg>
  );
}

export default function AdminPortal() {
  const [admin, setAdmin] = useState(() => {
    try {
      const parsed = JSON.parse(localStorage.getItem('nn_admin') || 'null');
      if (parsed && typeof parsed === 'object' && parsed.adminId && parsed.role) return parsed;
      localStorage.removeItem('nn_admin');
      return null;
    } catch {
      localStorage.removeItem('nn_admin');
      return null;
    }
  });
  const [adminIdInput, setAdminIdInput] = useState('super@nomnom.in');
  const [pinInput, setPinInput] = useState('1234');
  const [adminAuthMode, setAdminAuthMode] = useState('pin'); // 'pin' | 'otp'
  const [adminOtpSent, setAdminOtpSent] = useState(false);
  const [adminOtpInput, setAdminOtpInput] = useState('');
  const [adminDevOtp, setAdminDevOtp] = useState('');
  const [showPin, setShowPin] = useState(false);
  const [showSandboxRoles, setShowSandboxRoles] = useState(false);
  const [tab, setTab] = useState('overview');
  const { address: liveAddress, detecting: detectingLoc, detectLocation } = useLiveLocation();
  const [sidebarMode, setSidebarMode] = useState('full'); // 'full' | 'compact' | 'hidden'
  const [profileOpen, setProfileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [newCouponCode, setNewCouponCode] = useState('FEAST75');
  const [newCouponDisc, setNewCouponDisc] = useState(75);
  const [state, setState] = useState({
    users: [], outlets: [], waves: [], orders: [], routes: [],
    supportTickets: [], auditLogs: [], ledgerEntries: [], adminUsers: [],
    mealPasses: [], steelTiffins: [], config: {}, balances: {},
  });

  const [globalQuery, setGlobalQuery] = useState('');
  const [orderFilter, setOrderFilter] = useState('ALL');
  const [newUserPhone, setNewUserPhone] = useState('9876500099');
  const [newOutletName, setNewOutletName] = useState('Punjabi Tandoor Hub');
  const [newDishOutlet, setNewDishOutlet] = useState('out_paradise_78');
  const [newDishName, setNewDishName] = useState('Masala Chai & Samosa');
  const [newDishPrice, setNewDishPrice] = useState(90);
  const [simRate, setSimRate] = useState(25);
  const [simResult, setSimResult] = useState(null);
  const [newAdmId, setNewAdmId] = useState('');
  const [newAdmRole, setNewAdmRole] = useState('OPS_ADMIN');
  const [newRider, setNewRider] = useState({ name: '', phone: '', vehicleType: 'EV Scooter', licenseNo: '', upiId: '' });
  const [supportQuery, setSupportQuery] = useState('');
  const [previewPhoto, setPreviewPhoto] = useState('');
  const [cfgForm, setCfgForm] = useState({ h3Res: 9, waveCutoffMin: 10, corridorRadiusM: 500, anchorNudgeDailyCap: 2, defaultTimeZone: 'Asia/Kolkata' });
  const [editingNutrition, setEditingNutrition] = useState(null);
  const [nutritionForm, setNutritionForm] = useState({ calories: '', protein: '', carbs: '', fat: '', allergens: [] });
  const [aiInsights, setAiInsights] = useState(null);
  const [surgeData, setSurgeData] = useState(null);
  const [toast, setToast] = useState('');

  const notify = (m) => {
    setToast(m);
    setTimeout(() => setToast(''), 3200);
  };

  const load = async () => {
    const [st, ai, surge] = await Promise.all([api('/v1/state'), api('/v1/ai/insights').catch(() => null), api('/v1/delivery/fee?dropMode=DOORSTEP').catch(() => null)]);
    setState(st);
    if (ai) setAiInsights(ai);
    if (st.config) setCfgForm(st.config);
    if (surge) setSurgeData(surge);
  };

  const saveMenuNutrition = async () => {
    if (!editingNutrition) return;
    try {
      await api(`/v1/outlets/${editingNutrition.outletId}/menu/${editingNutrition.itemId}/nutrition`, 'PUT', {
        calories: Number(nutritionForm.calories) || null,
        protein: nutritionForm.protein || null,
        carbs: nutritionForm.carbs || null,
        fat: nutritionForm.fat || null,
        allergens: nutritionForm.allergens,
        actor: admin?.adminId,
      });
      notify('Nutrition information updated');
      setEditingNutrition(null);
      load();
    } catch (e) {
      notify(`Could not update nutrition: ${e.message}`);
    }
  };

  useEffect(() => {
    if (admin) load();
  }, [admin]);

  const login = async (id = adminIdInput, pin = pinInput) => {
    try {
      const res = await api('/v1/admin/login', 'POST', { identifier: id, adminId: id, pin });
      localStorage.setItem('nn_admin', JSON.stringify(res));
      setAdmin(res);
      setTab((ROLE_MODULES[res.role] || ['overview'])[0]);
    } catch (e) {
      notify(e.message);
    }
  };

  const sendAdminOtp = async () => {
    try {
      const res = await api('/v1/admin/auth/otp/send', 'POST', { identifier: adminIdInput });
      setAdminOtpSent(true);
      setAdminDevOtp(res.devOtpHint || '');
      if (res.devOtpHint) setAdminOtpInput(res.devOtpHint);
      notify(`OTP sent for ${res.email || res.adminId} (Sandbox OTP: ${res.devOtpHint})`);
    } catch (e) {
      notify(e.message);
    }
  };

  const verifyAdminOtp = async () => {
    try {
      const res = await api('/v1/admin/auth/otp/verify', 'POST', { identifier: adminIdInput, otp: adminOtpInput });
      localStorage.setItem('nn_admin', JSON.stringify(res));
      setAdmin(res);
      setTab((ROLE_MODULES[res.role] || ['overview'])[0]);
    } catch (e) {
      notify(e.message);
    }
  };

  const logout = () => {
    localStorage.removeItem('nn_admin');
    setAdmin(null);
  };

  const runLiveDemo = async () => {
    await api('/v1/auth/otp/verify', 'POST', { userId: 'demo_anchor', phone: '9800000001', consentAccepted: true });
    await api('/v1/preferences', 'PUT', { userId: 'demo_anchor', foodMode: 'BOTH', pureVegOnly: false });
    const match = await api('/v1/waves/match?userId=demo_anchor&query=Biryani');
    await api(`/v1/waves/${match.wave_id}/join`, 'POST', { userId: 'demo_anchor', itemId: match.item_id, qty: 2, dropMode: 'HUB_DROP' });
    await api(`/v1/waves/${match.wave_id}/close`, 'POST', { allowSoloFallback: true });
    notify('Live Wave Demo Executed & Synced');
    load();
  };

  const exportLedgerCsv = () => {
    const rows = [['EntryType', 'Debit', 'Credit', 'AmountINR', 'Timestamp']];
    for (const e of state.ledgerEntries || []) {
      rows.push([e.entryType, e.debitAccount, e.creditAccount, e.amount, e.createdAt || '']);
    }
    const csv = rows.map((r) => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'nomnom_double_entry_ledger.csv';
    a.click();
    URL.revokeObjectURL(url);
    notify('Ledger CSV Exported');
  };

  if (!admin) {
    return (
      <div className="min-h-screen relative overflow-hidden flex flex-col justify-between p-4 md:p-8 bg-stone-950">
        <video
          src="https://videos.pexels.com/video-files/4253333/4253333-uhd_2560_1440_25fps.mp4"
          poster={DISH_IMAGES.itm_jain_thali}
          autoPlay
          muted
          loop
          playsInline
          className="absolute inset-0 z-0 pointer-events-none w-full h-full object-cover scale-105 opacity-80"
        />
        <div className="absolute inset-0 z-[1] pointer-events-none bg-gradient-to-br from-black/75 via-stone-950/55 to-emerald-950/65 backdrop-blur-[1px]" />

        {/* Top Floating Nav */}
        <div className="relative z-10 w-full max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="bg-white/95 rounded-2xl p-1.5 shadow-lg">
              <img src="/images/nomnom_logo.png" alt="Nom Nom" className="w-8 h-8 object-contain" />
            </div>
            <div>
              <span className="font-black text-lg tracking-tight text-white">NOM <span className="text-emerald-400">NOM</span></span>
              <span className="ml-2 px-2 py-0.5 rounded-full bg-white/15 border border-white/25 text-[10px] font-extrabold text-emerald-300 uppercase">Ops Console</span>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-white">
            <span className="px-3 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/20">📍 {liveAddress}</span>
            <Link to="/" className="px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/20">Customer App</Link>
            <Link to="/rider" className="px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/20">Rider Portal</Link>
            <Link to="/restaurant" className="px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/20">Restaurant KDS →</Link>
          </div>
        </div>

        {/* Main Creative Split Stage */}
        <div className="relative z-10 w-full max-w-6xl mx-auto my-6 grid lg:grid-cols-12 gap-8 items-center">
          {/* Left Editorial Ops Hero */}
          <div className="lg:col-span-6 text-white space-y-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-500/20 backdrop-blur-md border border-emerald-400/35 text-[11px] font-extrabold uppercase tracking-wider text-emerald-200">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
              Internal Control Plane • TLS + Strict RBAC
            </div>

            <h1 className="text-4xl md:text-5xl font-black tracking-tight leading-[1.08] drop-shadow-lg">
              Central Command for{' '}
              <span className="bg-gradient-to-r from-emerald-300 via-teal-200 to-amber-200 bg-clip-text text-transparent">
                Waves, Fleet &amp; FinOps.
              </span>
            </h1>

            <p className="text-sm md:text-base text-white/85 max-w-lg leading-relaxed">
              Role-based access control for Operations, Finance, Support &amp; Platform Configuration across all hyperlocal food zones.
            </p>

            {/* Floating Dish + Network Highlights */}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <div className="flex -space-x-3">
                <img src={DISH_IMAGES.itm_biryani} alt="Biryani" className="w-12 h-12 rounded-full object-cover ring-2 ring-emerald-400 shadow-lg" />
                <img src={DISH_IMAGES.itm_paneer_biryani} alt="Paneer" className="w-12 h-12 rounded-full object-cover ring-2 ring-white/80 shadow-lg" />
                <img src={DISH_IMAGES.itm_butter_chicken} alt="Butter Chicken" className="w-12 h-12 rounded-full object-cover ring-2 ring-amber-300 shadow-lg" />
                <img src={DISH_IMAGES.itm_fries} alt="Fries" className="w-12 h-12 rounded-full object-cover ring-2 ring-white/80 shadow-lg" />
              </div>
              <div className="text-xs">
                <div className="font-extrabold text-white">Live Hyperlocal Kitchen &amp; Fleet Grid</div>
                <div className="text-emerald-300 font-semibold">Double-entry FinOps &amp; instant KYC approvals</div>
              </div>
            </div>

            {/* Live Ops Command Preview */}
            <div className="max-w-lg rounded-2xl bg-white/10 backdrop-blur-xl border border-white/20 p-3.5 shadow-2xl flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <img src={DISH_IMAGES.itm_jain_thali} alt="Ops Grid" className="w-12 h-12 rounded-xl object-cover ring-1 ring-white/30" />
                <div>
                  <div className="text-xs font-extrabold text-white">H3 Corridor Waves • Live FinOps Audit</div>
                  <div className="text-[11px] text-emerald-300 font-bold">Rider KYC • Partner Onboarding • Support Desk</div>
                </div>
              </div>
              <span className="px-2.5 py-1 rounded-xl bg-emerald-500 text-white text-[10px] font-extrabold shrink-0">🛡️ RBAC</span>
            </div>

            <div className="grid grid-cols-3 gap-2.5 max-w-lg pt-1">
              <div className="p-3 rounded-2xl bg-white/10 backdrop-blur-md border border-white/15">
                <div className="text-lg font-black text-emerald-300">RBAC</div>
                <div className="text-[11px] font-bold text-white/80">Audit Trail</div>
              </div>
              <div className="p-3 rounded-2xl bg-white/10 backdrop-blur-md border border-white/15">
                <div className="text-lg font-black text-amber-300">FinOps</div>
                <div className="text-[11px] font-bold text-white/80">Double-Entry</div>
              </div>
              <div className="p-3 rounded-2xl bg-white/10 backdrop-blur-md border border-white/15">
                <div className="text-lg font-black text-teal-300">24/7</div>
                <div className="text-[11px] font-bold text-white/80">Live Support</div>
              </div>
            </div>
          </div>

          {/* Right Frosted Glass Auth Form */}
          <div className="lg:col-span-6 rounded-[28px] overflow-hidden bg-white/95 backdrop-blur-2xl shadow-[0_30px_80px_-15px_rgba(0,0,0,0.65)] border border-white/60 flex flex-col justify-between">
            <div className="h-1.5 w-full bg-gradient-to-r from-emerald-500 via-teal-400 to-amber-400" />
            <div className="p-7 md:p-9 flex flex-col justify-between space-y-6">
              <div className="space-y-5">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <h2 className="text-xl font-black text-stone-900">Ops Console Sign In</h2>
                    <p className="text-xs text-stone-500">Enter your Nom Nom work email or Admin ID &amp; security PIN</p>
                  </div>
                  <span className="px-3 py-1.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-extrabold">🛡️ OPS</span>
                </div>

              <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-stone-100">
                <button type="button" onClick={() => setAdminAuthMode('pin')} className={`py-2 rounded-lg text-xs font-extrabold transition ${adminAuthMode === 'pin' ? 'bg-white shadow text-stone-950' : 'text-stone-500'}`}>Password / PIN</button>
                <button type="button" onClick={() => setAdminAuthMode('otp')} className={`py-2 rounded-lg text-xs font-extrabold transition ${adminAuthMode === 'otp' ? 'brand-grad text-white shadow' : 'text-stone-500'}`}>OTP Sign In</button>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="text-xs font-bold text-stone-600">Work Email or Admin ID</label>
                  <input
                    value={adminIdInput}
                    onChange={(e) => setAdminIdInput(e.target.value)}
                    placeholder="super@nomnom.in or super_admin"
                    className="w-full mt-1 px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-200 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-orange-400"
                  />
                </div>

                {adminAuthMode === 'pin' ? (
                  <>
                    <div>
                      <label className="text-xs font-bold text-stone-600">Security PIN / Password</label>
                      <div className="mt-1 flex items-center rounded-xl bg-stone-50 border border-stone-200 overflow-hidden focus-within:ring-2 focus-within:ring-orange-400">
                        <input
                          type={showPin ? 'text' : 'password'}
                          value={pinInput}
                          onChange={(e) => setPinInput(e.target.value)}
                          placeholder="••••"
                          className="w-full px-3.5 py-2.5 bg-transparent text-sm font-semibold outline-none"
                        />
                        <button type="button" onClick={() => setShowPin(!showPin)} className="px-3 text-xs font-bold text-stone-500 hover:text-stone-900">
                          {showPin ? 'Hide' : 'Show'}
                        </button>
                      </div>
                    </div>
                    <button onClick={() => login()} className="w-full py-3 rounded-xl brand-grad text-white font-extrabold text-sm shadow-lg">
                      Sign In to Ops Console →
                    </button>
                  </>
                ) : (
                  <>
                    {adminOtpSent && (
                      <div className="space-y-2">
                        {adminDevOtp && (
                          <div className="px-3 py-2 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold flex justify-between items-center">
                            <span>📩 Sandbox OTP: <b className="tracking-widest">{adminDevOtp}</b></span>
                            <button type="button" onClick={() => setAdminOtpInput(adminDevOtp)} className="underline text-[#16A34A]">Fill</button>
                          </div>
                        )}
                        <input
                          value={adminOtpInput}
                          onChange={(e) => setAdminOtpInput(e.target.value.replace(/\D/g, '').slice(0, 4))}
                          placeholder="Enter 4-digit OTP"
                          maxLength={4}
                          className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-200 text-sm font-extrabold tracking-[0.4em] text-center"
                        />
                      </div>
                    )}
                    {!adminOtpSent ? (
                      <button onClick={sendAdminOtp} className="w-full py-3 rounded-xl brand-grad text-white font-extrabold text-sm shadow-lg">Send Admin OTP →</button>
                    ) : (
                      <button onClick={verifyAdminOtp} className="w-full py-3 rounded-xl brand-grad text-white font-extrabold text-sm shadow-lg">Verify OTP &amp; Sign In →</button>
                    )}
                  </>
                )}
              </div>

              <div className="pt-2 border-t border-stone-100">
                <button
                  type="button"
                  onClick={() => setShowSandboxRoles(!showSandboxRoles)}
                  className="text-xs font-bold text-stone-500 hover:text-stone-900 flex items-center gap-1"
                >
                  {showSandboxRoles ? '▾ Hide Sandbox Quick Role Access' : '▸ Sandbox Quick Role Access (Demo)'}
                </button>
                {showSandboxRoles && (
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mt-3">
                    {[
                      { id: 'super_admin', label: 'Super Admin' },
                      { id: 'ops_admin', label: 'Ops Admin' },
                      { id: 'admin_finops', label: 'Finance Admin' },
                      { id: 'support_admin', label: 'Support Admin' },
                      { id: 'config_admin', label: 'Config Admin' },
                    ].map((r) => (
                      <button key={r.id} onClick={() => login(r.id, '1234')} className="py-2 px-3 rounded-xl bg-stone-50 hover:bg-orange-50 border border-stone-200 text-xs font-bold text-stone-800">
                        {r.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="flex justify-between text-xs text-stone-500 pt-4 border-t border-stone-100">
              <Link to="/" className="hover:underline">← Customer App</Link>
              <div className="flex gap-3">
                <Link to="/rider" className="hover:underline">Rider Portal</Link>
                <Link to="/restaurant" className="hover:underline">Restaurant KDS</Link>
              </div>
            </div>
          </div>
          </div>
        </div>
        {toast && <div role="status" aria-live="polite" className="fixed bottom-6 right-6 z-50 px-5 py-3 rounded-2xl bg-red-600 text-white font-bold text-xs shadow-xl">{toast}</div>}
        <div className="relative z-10 w-full max-w-6xl mx-auto text-center text-[11px] text-white/65 font-semibold">
          Nom Nom Hyperlocal Food Commerce • Enterprise Control Plane
        </div>
      </div>
    );
  }

  const bal = (v) => (typeof v === 'number' ? v : v?.posted || 0);
  const allowed = ROLE_MODULES[admin.role] || ['overview'];
  const rentalRev = bal(state.balances?.nomnom_usage_rental_revenue);
  const avgTemp = state.routes?.[0]?.crateTempCelsius ?? 66.2;
  const q = globalQuery.trim().toLowerCase();
  const filteredUsers = (state.users || []).filter((u) => !q || u.userId.toLowerCase().includes(q));
  const filteredOrders = (state.orders || []).filter((o) => (orderFilter === 'ALL' || o.status === orderFilter) && (!q || o.orderId.toLowerCase().includes(q) || (o.itemName || '').toLowerCase().includes(q)));
  const groups = ['Analytics', 'Operations', 'Logistics', 'Finance', 'Governance'];

  return (
    <div className="min-h-screen flex flex-col lg:flex-row text-stone-900">
      {/* Collapsible Fresh Saffron-to-Mint Light Glass Sidebar */}
      {sidebarMode !== 'hidden' && (
        <aside className={`${sidebarMode === 'compact' ? 'lg:w-20' : 'lg:w-72'} w-full lg:sticky lg:top-0 lg:h-screen lg:overflow-y-auto bg-gradient-to-b from-white via-[#FFF9F3] to-[#F0FDF4] text-stone-900 p-3.5 flex flex-col justify-between shrink-0 border-r border-orange-200/60 shadow-sm transition-all duration-200`}>
          <div>
            <div className={`flex items-center ${sidebarMode === 'compact' ? 'justify-center' : 'justify-start'} px-1.5 py-1.5 mb-3 border-b border-orange-100 pb-3`}>
              <div className="flex items-center gap-2.5">
                <img src="/images/nomnom_logo.png" alt="Nom Nom" className="w-9 h-9 object-contain shrink-0" />
                {sidebarMode === 'full' && (
                  <div>
                    <div className="font-extrabold text-sm text-stone-900 tracking-tight">Nom Nom Ops</div>
                    <span className="inline-block px-2 py-0.5 rounded-md bg-orange-100 text-[#EA580C] border border-orange-200 text-[10px] font-extrabold tracking-wide">{admin.role}</span>
                  </div>
                )}
              </div>
            </div>

            <div className="space-y-2.5">
              {groups.map((grp) => {
                const items = MODULES.filter((m) => m.group === grp && allowed.includes(m.id));
                if (!items.length) return null;
                return (
                  <div key={grp}>
                    {sidebarMode === 'full' && (
                      <div className="px-3 mb-1 text-[10px] font-extrabold uppercase tracking-widest text-stone-400">{grp}</div>
                    )}
                    <nav className="space-y-0.5">
                      {items.map((m) => {
                        const active = tab === m.id;
                        return (
                          <button
                            key={m.id}
                            title={m.label}
                            onClick={() => setTab(m.id)}
                            className={`w-full flex items-center ${sidebarMode === 'compact' ? 'justify-center px-2' : 'gap-2.5 px-3'} py-1.5 rounded-xl text-[13px] font-bold transition ${active ? 'brand-grad text-white shadow-md' : 'text-stone-800 hover:bg-orange-100/60 hover:text-stone-950'}`}
                          >
                            <NavIcon id={m.id} active={active} />
                            {sidebarMode === 'full' && <span className="truncate">{m.label}</span>}
                          </button>
                        );
                      })}
                    </nav>
                  </div>
                );
              })}
            </div>
          </div>
        </aside>
      )}

      <main className="flex-1 flex flex-col min-w-0">
        {/* Pro Glass Navbar with Sidebar Toggle, Breadcrumb, Search & Actions */}
        <header className="glass border-b border-stone-200/80 px-5 py-3 flex flex-wrap justify-between items-center gap-3 sticky top-0 z-20">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarMode((m) => (m === 'full' ? 'compact' : m === 'compact' ? 'hidden' : 'full'))}
              title="Toggle Sidebar"
              className="w-9 h-9 rounded-xl bg-white hover:bg-orange-50 border border-stone-200 shadow-sm flex items-center justify-center text-stone-700 hover:text-[#F97316] transition"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-[18px] h-[18px]">
                <rect x="3" y="3" width="18" height="18" rx="3" />
                <path d="M9 3v18" />
              </svg>
            </button>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg font-extrabold tracking-tight text-slate-950">{MODULES.find((m) => m.id === tab)?.label}</h1>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-300 text-[10.5px] font-extrabold">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#16A34A] animate-pulse" /> LIVE
                </span>
              </div>
              <p className="text-[11.5px] font-semibold text-slate-500">
                <button onClick={detectLocation} className="hover:text-[#F97316] font-bold">📍 {detectingLoc ? 'Detecting GPS...' : liveAddress}</button> • H3 Res-9 • Crate: <b className="text-emerald-700">{avgTemp}°C</b>
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2">
                <circle cx="11" cy="11" r="8" /><path d="m21 21-4.3-4.3" />
              </svg>
              <input
                value={globalQuery}
                onChange={(e) => setGlobalQuery(e.target.value)}
                placeholder="Search orders, users..."
                className="w-48 sm:w-56 pl-8 pr-3 py-2 rounded-xl bg-slate-50 border border-slate-300 text-xs font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-orange-500/30"
              />
            </div>
            <button onClick={runLiveDemo} className="px-3.5 py-2 rounded-xl brand-grad text-white text-xs font-extrabold shadow-md hover:opacity-95 transition">▶ Live Demo</button>
            <button onClick={load} title="Refresh Data" className="px-3 py-2 rounded-xl bg-white hover:bg-orange-50 border border-stone-200 shadow-sm text-xs font-bold text-stone-800">↻ Sync</button>
            <div className="relative">
              <button
                onClick={() => { setNotifOpen((v) => !v); setProfileOpen(false); }}
                title="Live Alerts & Support"
                className="relative w-9 h-9 rounded-xl bg-white hover:bg-orange-50 border border-stone-200 shadow-sm flex items-center justify-center text-stone-700 transition"
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-[18px] h-[18px]">
                  <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9M13.73 21a2 2 0 0 1-3.46 0" />
                </svg>
                {((state.supportTickets || []).filter((t) => t.status === 'OPEN').length > 0 || (state.routes || []).some((r) => r.thermalAlert)) && (
                  <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-[#F97316] ring-2 ring-white" />
                )}
              </button>
              {notifOpen && (
                <div className="absolute right-0 mt-2 w-72 rounded-2xl bg-white border border-stone-200 shadow-xl p-3 z-50 text-xs space-y-2">
                  <div className="font-extrabold text-stone-950 border-b border-stone-100 pb-1.5">Live Ops Alerts</div>
                  <div className="p-2 rounded-xl bg-emerald-50 text-emerald-800 font-semibold">IoT Thermal Crate: {avgTemp}°C (Safe)</div>
                  <div className="p-2 rounded-xl bg-orange-50 text-orange-800 font-semibold">Open Support Tickets: {(state.supportTickets || []).filter((t) => t.status === 'OPEN').length}</div>
                </div>
              )}
            </div>
            <div className="relative">
              <button
                onClick={() => { setProfileOpen((v) => !v); setNotifOpen(false); }}
                className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white hover:bg-orange-50 border border-stone-200 shadow-sm text-xs font-bold text-stone-900 transition"
              >
                <span className="w-6 h-6 rounded-lg brand-grad text-white flex items-center justify-center text-[11px] font-extrabold uppercase">{(admin.adminId || 'A')[0]}</span>
                <span className="hidden sm:inline">{admin.adminId}</span>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" className="w-3.5 h-3.5 text-stone-500"><path d="m6 9 6 6 6-6" /></svg>
              </button>
              {profileOpen && (
                <div className="absolute right-0 mt-2 w-56 rounded-2xl bg-white border border-stone-200 shadow-xl py-2 z-50 text-xs">
                  <div className="px-3.5 py-2 border-b border-stone-100">
                    <div className="font-extrabold text-stone-950">{admin.adminId}</div>
                    <div className="text-[10px] font-bold text-[#F97316]">{admin.role}</div>
                  </div>
                  <Link to="/" className="block px-3.5 py-2 font-semibold text-stone-700 hover:bg-orange-50 hover:text-stone-950">Customer Web (/)</Link>
                  <Link to="/restaurant" className="block px-3.5 py-2 font-semibold text-stone-700 hover:bg-orange-50 hover:text-stone-950">Restaurant KDS (/restaurant)</Link>
                  <Link to="/rider" className="block px-3.5 py-2 font-semibold text-stone-700 hover:bg-orange-50 hover:text-stone-950">Rider Portal (/rider)</Link>
                  <Link to="/mobile-preview" className="block px-3.5 py-2 font-semibold text-[#15803D] hover:bg-emerald-50">API Contract (/mobile-preview)</Link>
                  <div className="border-t border-stone-100 mt-1 pt-1">
                    <button onClick={logout} className="w-full text-left px-3.5 py-2 font-bold text-red-600 hover:bg-red-50">Sign Out</button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        <div className="p-6 space-y-6 max-w-[1440px] w-full mx-auto">
          {/* Hero Command Strip (Half-Orange to Half-Green Brand Gradient) */}
          <div className="rounded-2xl brand-grad text-white p-5 shadow-lg flex flex-wrap justify-between items-center gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-full bg-white/20 backdrop-blur text-[10px] font-extrabold uppercase tracking-wider">Command Center</span>
                <span className="text-xs text-white/90 font-semibold">H3 Res-9 • 893da10b4c7ffff</span>
              </div>
              <h2 className="text-lg font-extrabold tracking-tight">Welcome back, {admin.adminId} — {liveAddress} is operating at 96% Thermal SLA</h2>
            </div>
            <div className="flex flex-wrap gap-2">
              <button onClick={() => setTab('restaurants')} className="px-3.5 py-2 rounded-xl bg-white/20 hover:bg-white/30 backdrop-blur border border-white/25 text-xs font-extrabold transition">+ Onboard Outlet</button>
              <button onClick={() => setTab('users')} className="px-3.5 py-2 rounded-xl bg-white/20 hover:bg-white/30 backdrop-blur border border-white/25 text-xs font-extrabold transition">+ Add Customer</button>
              <button onClick={exportLedgerCsv} className="px-3.5 py-2 rounded-xl bg-white text-[#15803D] hover:bg-emerald-50 text-xs font-extrabold shadow-sm transition">Export Ledger CSV</button>
            </div>
          </div>

          {/* 4 Pro KPI Cards with Top Accent Bars, Icon Badges & Hover Lift */}
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            <div className="bg-white border border-slate-200/90 border-t-4 border-t-[#F97316] rounded-2xl p-5 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition space-y-3">
              <div className="flex justify-between items-center">
                <div className="w-10 h-10 rounded-xl bg-orange-50 border border-orange-100 flex items-center justify-center"><NavIcon id="waves" className="w-5 h-5 text-[#F97316]" /></div>
                <span className="px-2.5 py-0.5 rounded-full bg-orange-50 text-[#F97316] border border-orange-200/60 text-[11px] font-extrabold">+18.4% ↑</span>
              </div>
              <div className="flex justify-between items-end">
                <div>
                  <div className="text-xs font-bold text-slate-500">Active Meal Waves</div>
                  <div className="text-3xl font-extrabold text-slate-950 tabular-nums mt-0.5">{state.waves.length}</div>
                </div>
                <AreaSpark id="sp1" color="#F97316" points="0,22 18,18 36,15 54,11 72,8 90,4" />
              </div>
            </div>

            <div className="bg-white border border-slate-200/90 border-t-4 border-t-sky-500 rounded-2xl p-5 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition space-y-3">
              <div className="flex justify-between items-center">
                <div className="w-10 h-10 rounded-xl bg-sky-50 border border-sky-100 flex items-center justify-center"><NavIcon id="orders" className="w-5 h-5 text-sky-600" /></div>
                <span className="px-2.5 py-0.5 rounded-full bg-sky-50 text-sky-700 border border-sky-200/60 text-[11px] font-extrabold">{state.users.length} Users</span>
              </div>
              <div className="flex justify-between items-end">
                <div>
                  <div className="text-xs font-bold text-slate-500">Total Orders</div>
                  <div className="text-3xl font-extrabold text-slate-950 tabular-nums mt-0.5">{state.orders.length}</div>
                </div>
                <AreaSpark id="sp2" color="#0284C7" points="0,24 18,20 36,14 54,13 72,7 90,3" />
              </div>
            </div>

            <div className="bg-white border border-slate-200/90 border-t-4 border-t-[#16A34A] rounded-2xl p-5 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition space-y-3">
              <div className="flex justify-between items-center">
                <div className="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-100 flex items-center justify-center"><NavIcon id="pricing" className="w-5 h-5 text-[#16A34A]" /></div>
                <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-[#16A34A] border border-emerald-200/60 text-[11px] font-extrabold">₹20/Order</span>
              </div>
              <div className="flex justify-between items-end">
                <div>
                  <div className="text-xs font-bold text-slate-500">Usage Rental Revenue</div>
                  <div className="text-3xl font-extrabold text-slate-950 tabular-nums mt-0.5">₹{rentalRev}</div>
                </div>
                <AreaSpark id="sp3" color="#16A34A" points="0,23 18,19 36,16 54,12 72,6 90,2" />
              </div>
            </div>

            <div className="bg-white border border-slate-200/90 border-t-4 border-t-amber-500 rounded-2xl p-5 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition space-y-3">
              <div className="flex justify-between items-center">
                <div className="w-10 h-10 rounded-xl bg-amber-50 border border-amber-100 flex items-center justify-center"><NavIcon id="riders" className="w-5 h-5 text-amber-600" /></div>
                <span className={surgeData?.surgeActive ? 'px-2.5 py-0.5 rounded-full border text-[11px] font-extrabold bg-red-50 text-red-700 border-red-200' : 'px-2.5 py-0.5 rounded-full border text-[11px] font-extrabold bg-emerald-50 text-[#16A34A] border-emerald-200'}>{surgeData?.surgeActive ? '⚡ ' + surgeData.surgeMultiplier + '× Surge' : 'No Surge'}</span>
              </div>
              <div className="flex justify-between items-end">
                <div>
                  <div className="text-xs font-bold text-slate-500">IoT Crate / Surge</div>
                  <div className="text-3xl font-extrabold text-slate-950 tabular-nums mt-0.5">{avgTemp}°C</div>
                  {surgeData && <div className="text-[11px] text-slate-500 mt-0.5">Delivery Fee: ₹{surgeData.feeInr} {surgeData.isPeakHour ? '(Peak Hour)' : ''}</div>}
                </div>
                <AreaSpark id="sp4" color="#D97706" points="0,11 18,12 36,9 54,11 72,8 90,9" />
              </div>
            </div>
          </div>

          {/* Executive Overview */}
          {tab === 'overview' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* 7-Day Volume Chart */}
                <div className="lg:col-span-8 bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-5">
                  <div className="flex justify-between items-center">
                    <div>
                      <h2 className="font-extrabold text-base text-slate-950">7-Day Meal Wave Volume &amp; Conversion Funnel</h2>
                      <p className="text-xs text-slate-500">Real-time H3 Res-9 demand aggregation in {liveAddress}</p>
                    </div>
                    <span className="px-3 py-1 rounded-lg bg-slate-100 text-xs font-bold text-slate-700">Weekly View</span>
                  </div>

                  <div className="grid grid-cols-7 gap-4 items-end h-40 pt-4 px-2 border-b border-slate-200">
                    {[
                      { d: 'Mon', h: 42, v: 24 },
                      { d: 'Tue', h: 58, v: 35 },
                      { d: 'Wed', h: 52, v: 31 },
                      { d: 'Thu', h: 74, v: 46 },
                      { d: 'Fri', h: 92, v: 58 },
                      { d: 'Sat', h: 84, v: 52 },
                      { d: 'Today', h: 98, v: Math.max(13, state.orders.length) },
                    ].map((b) => (
                      <div key={b.d} className="flex flex-col items-center gap-1.5 h-full justify-end">
                        <span className="text-[11px] font-extrabold text-slate-700">{b.v}</span>
                        <div className="w-full max-w-[36px] rounded-t-xl brand-grad shadow-sm" style={{ height: `${b.h}%` }} />
                        <span className="text-[11px] font-bold text-slate-500 pb-1">{b.d}</span>
                      </div>
                    ))}
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {[
                      { label: 'Intent Capture', pct: '88%', color: 'text-sky-700' },
                      { label: 'Wave Join Rate', pct: '68%', color: 'text-[#F97316]' },
                      { label: 'Tier 2 Unlocked', pct: '54%', color: 'text-amber-700' },
                      { label: 'Thermal SLA', pct: '96%', color: 'text-[#16A34A]' },
                    ].map((k) => (
                      <div key={k.label} className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80">
                        <div className="text-xs text-slate-600 font-bold">{k.label}</div>
                        <div className={`text-xl font-extrabold mt-0.5 ${k.color}`}>{k.pct}</div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* H3 Hex Radar + Fulfilment Split */}
                <div className="lg:col-span-4 space-y-6">
                  <div className="bg-gradient-to-br from-[#FFF7ED] via-white to-[#ECFDF5] text-stone-900 rounded-2xl p-6 shadow-sm border border-emerald-200/80 space-y-4">
                    <div className="flex justify-between items-center">
                      <div>
                        <div className="text-xs font-extrabold text-[#F97316] uppercase tracking-wider">H3 Res-9 Spatial Mesh</div>
                        <div className="text-base font-extrabold text-stone-950">{liveAddress} Corridor Radar</div>
                      </div>
                      <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-[#15803D] border border-emerald-200 text-[11px] font-extrabold">500m Cap</span>
                    </div>
                    <svg viewBox="0 0 240 120" className="w-full h-28">
                      <polygon points="60,15 95,35 95,75 60,95 25,75 25,35" fill="#F97316" fillOpacity="0.16" stroke="#F97316" strokeWidth="2" />
                      <polygon points="130,25 165,45 165,85 130,105 95,85 95,45" fill="#16A34A" fillOpacity="0.20" stroke="#16A34A" strokeWidth="2" />
                      <polygon points="190,15 225,35 225,75 190,95 155,75 155,35" fill="#0EA5E9" fillOpacity="0.12" stroke="#0EA5E9" strokeWidth="1.5" />
                      <circle cx="60" cy="55" r="5" fill="#F97316" />
                      <circle cx="130" cy="65" r="6" fill="#16A34A" />
                      <line x1="60" y1="55" x2="130" y2="65" stroke="#D97706" strokeWidth="2" strokeDasharray="4 3" />
                      <text x="36" y="112" fill="#44403C" fontSize="9" fontWeight="bold">Paradise (0m)</text>
                      <text x="106" y="116" fill="#15803D" fontSize="9" fontWeight="bold">Tower B Hub</text>
                      <text x="166" y="112" fill="#57534E" fontSize="9" fontWeight="bold">Satvik (255m)</text>
                    </svg>
                  </div>

                  <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm flex items-center gap-5">
                    <svg viewBox="0 0 36 36" className="w-20 h-20 shrink-0 -rotate-90">
                      <circle cx="18" cy="18" r="15.9" fill="none" stroke="#F1F5F9" strokeWidth="3.8" />
                      <circle cx="18" cy="18" r="15.9" fill="none" stroke="#16A34A" strokeWidth="3.8" strokeDasharray="62 100" />
                      <circle cx="18" cy="18" r="15.9" fill="none" stroke="#F97316" strokeWidth="3.8" strokeDasharray="38 100" strokeDashoffset="-62" />
                    </svg>
                    <div className="space-y-1.5 text-xs">
                      <div className="font-extrabold text-sm text-slate-950">Fulfilment Split</div>
                      <div className="flex items-center gap-2 font-semibold text-slate-700"><span className="w-2.5 h-2.5 rounded-full bg-[#16A34A]" /> Gate Hub Drop (₹0): <b>62%</b></div>
                      <div className="flex items-center gap-2 font-semibold text-slate-700"><span className="w-2.5 h-2.5 rounded-full bg-[#F97316]" /> Doorstep Wave: <b>38%</b></div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Recent Live Orders Table with Quick Actions */}
              <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
                <div className="flex justify-between items-center">
                  <h2 className="font-extrabold text-base text-slate-950">Recent Live Orders</h2>
                  <button onClick={() => setTab('orders')} className="text-xs font-bold text-[#F97316] hover:underline">Manage all orders →</button>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead><tr className="border-b border-slate-200 text-slate-500 uppercase text-[11px]"><th className="py-2.5">Order ID</th><th>Item</th><th>Customer</th><th>Drop Mode</th><th>Payable</th><th>Status</th><th className="text-right">Action</th></tr></thead>
                    <tbody className="divide-y divide-slate-100">
                      {filteredOrders.slice(-6).reverse().map((o) => (
                        <tr key={o.orderId} className="hover:bg-slate-50">
                          <td className="py-3 font-mono font-bold text-slate-800">{o.orderId}</td>
                          <td className="font-bold text-slate-950">{o.itemName}</td>
                          <td className="font-medium text-slate-600">{o.userId}</td>
                          <td><span className="px-2.5 py-0.5 rounded-md bg-slate-100 text-slate-800 font-bold text-[11px]">{o.dropMode}</span></td>
                          <td className="font-extrabold text-slate-950">₹{o.finalPayable}</td>
                          <td><span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-[#16A34A] border border-emerald-200 font-bold text-[11px]">{o.status}</span></td>
                          <td className="text-right">
                            <button onClick={async () => { await api(`/v1/admin/orders/${o.orderId}/override`, 'POST', { action: 'FORCE_FULFILL', actor: admin.adminId }); notify('Fulfilled'); load(); }} className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-emerald-50 hover:text-emerald-700 font-bold text-[11px]">Fulfill</button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {aiInsights && (
                <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
                  <div className="flex flex-wrap justify-between items-center gap-2">
                    <div>
                      <h2 className="font-extrabold text-base text-slate-950">🤖 AI Ripple Demand Forecaster &amp; MCP Agents</h2>
                      <p className="text-xs text-slate-500">H3 Cell: <b>{aiInsights.forecast?.h3Cell}</b> • Predicted Orders: <b>{aiInsights.forecast?.predictedOrders}</b> • Daily Nudge Cap: <b>{aiInsights.rippleNudgeDailyCap}/user</b></p>
                    </div>
                    <span className={`px-3 py-1 rounded-full text-[11px] font-extrabold ${aiInsights.forecast?.shouldSeedAnchor ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-700'}`}>
                      {aiInsights.forecast?.shouldSeedAnchor ? '⚡ Auto-Anchor Wave Ready' : 'Monitoring Demand'}
                    </span>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                    <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                      <div className="font-extrabold text-slate-700">Top Hot-Zone Dish Clusters</div>
                      <div className="flex flex-wrap gap-2">
                        {(aiInsights.forecast?.topHotZoneClusters || []).map((c) => (
                          <span key={c.cluster} className="px-2.5 py-1 rounded-full bg-white border border-slate-200 font-bold text-slate-800">
                            {c.cluster}: {c.orders} orders
                          </span>
                        ))}
                      </div>
                    </div>
                    <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                      <div className="font-extrabold text-slate-700">Active MCP AI Tools ({(aiInsights.mcpTools || []).length})</div>
                      <div className="flex flex-wrap gap-1.5">
                        {(aiInsights.mcpTools || []).map((t) => (
                          <span key={t.name} title={t.description} className="px-2.5 py-1 rounded-lg bg-emerald-50 border border-emerald-200 font-mono text-[11px] font-bold text-emerald-800">
                            {t.name}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Users & Dietary CRUD */}
          {tab === 'users' && (
            <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
              <div className="flex flex-wrap justify-between items-center gap-3">
                <h2 className="font-extrabold text-base">Users &amp; Dietary Control ({filteredUsers.length})</h2>
                <div className="flex flex-wrap gap-2">
                  <input value={newUserPhone} onChange={(e) => setNewUserPhone(e.target.value)} className="w-36 px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold" />
                  <button onClick={async () => { await api('/v1/auth/otp/verify', 'POST', { userId: `cust_${newUserPhone.slice(-4)}`, phone: newUserPhone, consentAccepted: true }); notify('User Added'); load(); }} className="px-4 py-2 rounded-xl brand-grad text-white text-xs font-bold">+ Add User</button>
                </div>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead><tr className="border-b border-slate-200 text-slate-500 uppercase text-[11px]"><th className="py-2.5">User ID</th><th>Dietary Mode</th><th>Shield</th><th>Wallet</th><th className="text-right">Actions</th></tr></thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredUsers.map((u) => (
                      <tr key={u.userId} className="hover:bg-slate-50">
                        <td className="py-3 font-extrabold">{u.userId}</td>
                        <td><span className="px-2.5 py-0.5 rounded-full bg-slate-100 font-bold">{u.foodMode || 'UNSET'}</span></td>
                        <td>{u.pureVegOnly ? 'Pure Veg Shield' : 'Standard'}</td>
                        <td className="font-extrabold text-[#16A34A]">₹{bal(state.balances?.[`wallet_${u.userId}`])}</td>
                        <td className="text-right space-x-2">
                          <button onClick={async () => { await api('/v1/admin/users/credit', 'POST', { userId: u.userId, amount: 50, actor: admin.adminId }); notify('+₹50 Credited'); load(); }} className="px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 font-bold">+₹50</button>
                          <button onClick={async () => { await api(`/v1/admin/users/${u.userId}`, 'DELETE'); notify('User Deleted'); load(); }} className="px-2.5 py-1 rounded-lg bg-red-50 text-red-600 font-bold">Delete</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Restaurants & Menus CRUD */}
          {tab === 'restaurants' && (
            <div className="space-y-6">
              <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
                <div className="flex flex-wrap justify-between items-center gap-3">
                  <h2 className="font-extrabold text-base">Restaurants, KYC &amp; Price Parity ({state.outlets.length})</h2>
                  <div className="flex flex-wrap gap-2">
                    <input value={newOutletName} onChange={(e) => setNewOutletName(e.target.value)} className="px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold" />
                    <button onClick={async () => {
                      const dr = await api('/v1/restaurant/onboarding/draft', 'POST', { ownerName: 'Owner', restaurantName: newOutletName, fssaiNo: 'FSSAI-9988', pureVegKitchen: true, initialDish: { name: 'Special Thali', priceInr: 210 } });
                      await api(`/v1/restaurant/onboarding/${dr.caseId}/activate`, 'POST', { acceptedCommercialTerms: true, payOnboardingFee: true });
                      notify('Outlet Activated');
                      load();
                    }} className="px-4 py-2 rounded-xl brand-grad text-white text-xs font-bold">+ Activate Outlet</button>
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {state.outlets.map((o) => (
                    <div key={o.outletId} className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
                      <div className="flex justify-between items-start">
                        <div>
                          <div className="font-extrabold text-sm text-slate-950">{o.name}</div>
                          <div className="text-xs text-slate-500">{o.outletId} • {o.hygieneShield}</div>
                        </div>
                        <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${o.status === 'Active' ? 'bg-emerald-100 text-[#16A34A]' : 'bg-red-100 text-red-600'}`}>{o.status}</span>
                      </div>
                      <div className="space-y-1">
                        {(o.menu || []).map((m) => (
                          <div key={m.itemId} className="flex justify-between items-center text-xs bg-white px-3 py-1.5 rounded-xl border border-slate-200">
                            <span><b>{m.name}</b> • ₹{m.priceInr} • {m.maxThermalDecayMin}m</span>
                            <button
                              onClick={() => {
                                setEditingNutrition({ outletId: o.outletId, itemId: m.itemId, name: m.name });
                                setNutritionForm({
                                  calories: m.nutrition?.calories || '',
                                  protein: m.nutrition?.protein || '',
                                  carbs: m.nutrition?.carbs || '',
                                  fat: m.nutrition?.fat || '',
                                  allergens: m.allergens || [],
                                });
                              }}
                              className="text-sky-600 font-bold text-[10px]"
                              title="Edit nutrition and allergens"
                            >
                              🥗
                            </button>
                            <button onClick={async () => { await api(`/v1/admin/outlets/${o.outletId}/menu/${m.itemId}`, 'DELETE'); notify('Dish Removed'); load(); }} className="text-red-600 font-bold">✕</button>
                          </div>
                        ))}
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <button onClick={async () => { await api(`/v1/admin/outlets/${o.outletId}`, 'PATCH', { status: o.status === 'Active' ? 'Suspended' : 'Active', actor: admin.adminId }); notify('Status Updated'); load(); }} className="px-3 py-1.5 rounded-xl bg-orange-100 text-orange-800 text-xs font-bold">Toggle Active</button>
                        <select defaultValue={o.outletType || ''} onChange={async (e) => { if (!e.target.value) return; await api(`/v1/outlets/${o.outletId}/type`, 'PUT', { outletType: e.target.value }); notify(`Type: ${e.target.value}`); load(); }} className="px-2 py-1.5 rounded-xl border text-xs font-bold bg-white">
                          <option value="">Set Type</option>
                          <option value="DINE_IN">🍽️ Dine-In</option>
                          <option value="DELIVERY_ONLY">🛵 Delivery Only</option>
                          <option value="GHOST_KITCHEN">👻 Ghost Kitchen</option>
                          <option value="CLOUD_KITCHEN">☁️ Cloud Kitchen</option>
                        </select>
                        <button onClick={async () => { await api(`/v1/outlets/${o.outletId}/hours`, 'PUT', { schedule: o.operatingHours || { mon:{open:'09:00',close:'22:00'}, tue:{open:'09:00',close:'22:00'}, wed:{open:'09:00',close:'22:00'}, thu:{open:'09:00',close:'22:00'}, fri:{open:'09:00',close:'22:00'}, sat:{open:'10:00',close:'23:00'}, sun:{open:'10:00',close:'22:00'} }, timezone: o.timezone || cfgForm.defaultTimeZone }); notify('Operating hours saved'); load(); }} className="px-3 py-1.5 rounded-xl bg-sky-100 text-sky-800 text-xs font-bold">Set Hours</button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm flex flex-wrap items-center gap-2">
                <b className="text-xs mr-2">Add Menu Dish:</b>
                <select value={newDishOutlet} onChange={(e) => setNewDishOutlet(e.target.value)} className="px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold">
                  {state.outlets.map((o) => <option key={o.outletId} value={o.outletId}>{o.name}</option>)}
                </select>
                <input value={newDishName} onChange={(e) => setNewDishName(e.target.value)} className="px-3 py-2 rounded-xl border border-slate-300 text-xs font-semibold" />
                <input type="number" value={newDishPrice} onChange={(e) => setNewDishPrice(Number(e.target.value))} className="w-24 px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold" />
                <button onClick={async () => { await api(`/v1/admin/outlets/${newDishOutlet}/menu`, 'POST', { name: newDishName, priceInr: newDishPrice, foodType: 'VEG' }); notify('Menu Item Added'); load(); }} className="px-4 py-2 rounded-xl brand-grad text-white text-xs font-bold">+ Add Dish</button>
              </div>

              <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-3">
                <h3 className="font-extrabold text-sm">Restaurant Onboarding Applications ({(state.onboardingCases || []).length})</h3>
                {(state.onboardingCases || []).map((c) => (
                  <div key={c.caseId} className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex flex-wrap justify-between items-center gap-2 text-xs">
                    <div><b>{c.restaurantName}</b> • Owner: {c.ownerName} • FSSAI: {c.fssaiNo} • <span className="font-bold text-[#F97316]">{c.status}</span></div>
                    {c.status !== 'Active' && (
                      <button onClick={async () => { await api(`/v1/restaurant/onboarding/${c.caseId}/activate`, 'POST', { acceptedCommercialTerms: true, payOnboardingFee: true }); notify('Onboarding Approved & Activated'); load(); }} className="px-3 py-1 rounded-lg brand-grad text-white font-bold">Approve &amp; Activate</button>
                    )}
                  </div>
                ))}
                {(state.onboardingCases || []).length === 0 && <p className="text-xs text-slate-500">No pending onboarding drafts.</p>}
              </div>
            </div>
          )}

          {/* Meal Waves */}
          {tab === 'waves' && (
            <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-3">
              <h2 className="font-extrabold text-base">Active &amp; Historical Meal Waves ({state.waves.length})</h2>
              <div className="space-y-2">
                {state.waves.map((w) => (
                  <div key={w.waveId} className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex flex-wrap justify-between items-center gap-2 text-xs">
                    <div><b>{w.waveId}</b> • {w.itemName} • <span className="px-2 py-0.5 rounded-full bg-orange-100 text-[#F97316] font-bold">Tier {w.currentTier}</span> ({w.confirmedCount} joined) • <b>{w.status}</b></div>
                    <div className="flex gap-2">
                      <button onClick={async () => { await api(`/v1/waves/${w.waveId}/extend`, 'POST', { extraMinutes: 5 }); notify('+5m Extended'); load(); }} className="px-2.5 py-1 rounded-lg bg-emerald-100 text-emerald-800 font-bold">+5m Extend</button>
                      <button onClick={async () => { await api(`/v1/admin/waves/${w.waveId}`, 'DELETE'); notify('Wave Deleted'); load(); }} className="px-2.5 py-1 rounded-lg bg-red-100 text-red-700 font-bold">Delete</button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Orders & Overrides */}
          {tab === 'orders' && (
            <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
              <div className="flex flex-wrap justify-between items-center gap-2">
                <h2 className="font-extrabold text-base">Orders &amp; Overrides ({filteredOrders.length})</h2>
                <div className="flex gap-1.5">
                  {['ALL', 'ConfirmedInWave', 'Fulfilled', 'AutoRefunded (IoT <55°C)'].map((f) => (
                    <button key={f} onClick={() => setOrderFilter(f)} className={`px-3 py-1 rounded-lg text-xs font-bold ${orderFilter === f ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-700'}`}>{f}</button>
                  ))}
                </div>
              </div>
              <div className="space-y-2 max-h-96 overflow-auto">
                {filteredOrders.map((o) => (
                  <div key={o.orderId} className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex flex-wrap justify-between items-center gap-2 text-xs">
                    <div><b>{o.orderId}</b> • {o.itemName} ({o.dropMode}) • ₹{o.finalPayable} • <span className="px-2 py-0.5 rounded-full bg-orange-100 text-[#F97316] font-bold">{o.status}</span></div>
                    <div className="flex gap-2">
                      <button onClick={async () => { await api(`/v1/admin/orders/${o.orderId}/override`, 'POST', { action: 'FORCE_FULFILL', actor: admin.adminId }); notify('Force Fulfilled'); load(); }} className="px-2.5 py-1 rounded-lg bg-emerald-100 text-emerald-800 font-bold">Force Fulfill</button>
                      <button onClick={async () => { await api(`/v1/admin/orders/${o.orderId}/override`, 'POST', { action: 'FORCE_REFUND', actor: admin.adminId }); notify('Order Refunded'); load(); }} className="px-2.5 py-1 rounded-lg bg-red-100 text-red-700 font-bold">Force Refund</button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Riders Onboarding, KYC & IoT Telemetry */}
          {tab === 'riders' && (
            <div className="space-y-6">
              <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
                <h2 className="font-extrabold text-base">Onboard &amp; Manage Delivery Partners ({(state.riders || []).length})</h2>
                <div className="grid grid-cols-1 sm:grid-cols-6 gap-2">
                  <input value={newRider.name} onChange={(e) => setNewRider({ ...newRider, name: e.target.value })} placeholder="Rider Name" className="px-3 py-2 rounded-xl border border-slate-300 text-xs font-semibold" />
                  <input value={newRider.phone} onChange={(e) => setNewRider({ ...newRider, phone: e.target.value })} placeholder="10-Digit Mobile" maxLength={10} className="px-3 py-2 rounded-xl border border-slate-300 text-xs font-semibold" />
                  <select value={newRider.vehicleType} onChange={(e) => setNewRider({ ...newRider, vehicleType: e.target.value })} className="px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold">
                    <option value="EV Scooter">EV Scooter</option>
                    <option value="Petrol Bike">Petrol Bike</option>
                    <option value="E-Cycle">E-Cycle</option>
                  </select>
                  <input value={newRider.licenseNo} onChange={(e) => setNewRider({ ...newRider, licenseNo: e.target.value })} placeholder="DL / KYC No" className="px-3 py-2 rounded-xl border border-slate-300 text-xs font-semibold" />
                  <input value={newRider.upiId} onChange={(e) => setNewRider({ ...newRider, upiId: e.target.value })} placeholder="UPI ID" className="px-3 py-2 rounded-xl border border-slate-300 text-xs font-semibold" />
                  <button onClick={async () => { try { await api('/v1/rider/register', 'POST', { ...newRider, zone: liveAddress }); setNewRider({ name: '', phone: '', vehicleType: 'EV Scooter', licenseNo: '', upiId: '' }); notify('Rider Onboarded'); load(); } catch (e) { notify(e.message); } }} className="px-4 py-2 rounded-xl brand-grad text-white text-xs font-extrabold">+ Onboard Rider</button>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead><tr className="border-b border-slate-200 text-slate-500 uppercase text-[11px]"><th className="py-2">Rider ID</th><th>Name &amp; Mobile</th><th>Vehicle</th><th>KYC</th><th>Duty</th><th className="text-right">Actions</th></tr></thead>
                    <tbody className="divide-y divide-slate-100">
                      {(state.riders || []).map((r) => (
                        <tr key={r.riderId} className="hover:bg-slate-50">
                          <td className="py-2.5 font-mono font-bold">{r.riderId}</td>
                          <td><b>{r.name}</b> • {r.phone}</td>
                          <td>{r.vehicleType}</td>
                          <td><span className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${r.kycStatus === 'VERIFIED' ? 'bg-emerald-100 text-[#16A34A]' : 'bg-red-100 text-red-700'}`}>{r.kycStatus}</span></td>
                          <td><span className="px-2 py-0.5 rounded-full bg-slate-100 font-bold">{r.status}</span></td>
                          <td className="text-right space-x-1.5">
                            <button onClick={async () => { await api(`/v1/admin/riders/${r.riderId}`, 'PATCH', { kycStatus: r.kycStatus === 'VERIFIED' ? 'SUSPENDED' : 'VERIFIED', actor: admin.adminId }); notify('Rider KYC Updated'); load(); }} className="px-2.5 py-1 rounded-lg bg-orange-50 text-[#F97316] font-bold">{r.kycStatus === 'VERIFIED' ? 'Suspend' : 'Verify'}</button>
                            <button onClick={async () => { await api(`/v1/admin/riders/${r.riderId}`, 'DELETE'); notify('Rider Removed'); load(); }} className="px-2.5 py-1 rounded-lg bg-red-50 text-red-600 font-bold">Delete</button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-3">
                <h2 className="font-extrabold text-base">Live IoT Thermal Routes ({state.routes.length})</h2>
                {state.routes.map((r) => (
                  <div key={r.routeId} className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex flex-wrap justify-between items-center gap-3 text-xs">
                    <div>
                      <b>{r.routeId}</b> ({r.mode}) • Temp: <b className={r.thermalAlert ? 'text-red-600' : 'text-[#16A34A]'}>{r.crateTempCelsius}°C</b> {r.thermalAlert ? 'ALERT (<55°C)' : 'Thermal Safe'}
                    </div>
                    <div className="flex gap-2">
                      <button onClick={async () => { await api('/v1/iot/thermal-reading', 'POST', { routeId: r.routeId, tempCelsius: 66.5 }); notify('Reset 66.5°C'); load(); }} className="px-3 py-1.5 rounded-xl bg-emerald-100 text-emerald-800 font-bold">Reset 66.5°C</button>
                      <button onClick={async () => { const res = await api('/v1/iot/thermal-reading', 'POST', { routeId: r.routeId, tempCelsius: 51.0 }); notify(`IoT <55°C Triggered (${res.autoRefundedOrders?.length || 0} auto-refunded)`); load(); }} className="px-3 py-1.5 rounded-xl bg-red-100 text-red-700 font-bold">Test &lt;55°C Auto-Refund</button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ₹20/Order Pricing */}
          {tab === 'pricing' && (
            <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
              <h2 className="font-extrabold text-base">₹20/Order Versioned Pricing Engine &amp; Simulator</h2>
              <div className="flex flex-wrap gap-2 items-center">
                <input type="number" value={simRate} onChange={(e) => setSimRate(Number(e.target.value))} className="w-28 px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold" />
                <button onClick={async () => setSimResult(await api('/v1/admin/pricing-plans/simulate', 'POST', { outletId: 'out_paradise_78', proposedPerOrderRate: simRate }))} className="px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold">Simulate 30-Day Impact</button>
                <button onClick={async () => { await api('/v1/admin/pricing-plans', 'POST', { outletId: 'out_paradise_78', onboardingFee: 999, perOrderRate: simRate, approvedBy: admin.adminId }); notify(`Plan Updated to ₹${simRate}/order`); load(); }} className="px-4 py-2 rounded-xl brand-grad text-white text-xs font-bold">Publish Effective-Dated Plan</button>
              </div>
              {simResult && <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold">Projected Monthly Revenue: ₹{simResult.projectedMonthlyInr ?? simResult.projectedMonthlyRentalInr ?? 0} (Delta: ₹{simResult.deltaInr ?? 0})</div>}

              <div className="pt-4 border-t border-slate-200 space-y-3">
                <h3 className="font-extrabold text-sm">Promo &amp; Coupon Engine ({(state.coupons || []).length})</h3>
                <div className="flex flex-wrap gap-2 items-center">
                  <input value={newCouponCode} onChange={(e) => setNewCouponCode(e.target.value)} className="px-3 py-1.5 rounded-xl border text-xs font-bold uppercase" />
                  <input type="number" value={newCouponDisc} onChange={(e) => setNewCouponDisc(Number(e.target.value))} className="w-24 px-3 py-1.5 rounded-xl border text-xs font-bold" />
                  <button onClick={async () => { await api('/v1/admin/coupons', 'POST', { code: newCouponCode, discountInr: newCouponDisc, actor: admin.adminId }); notify(`Coupon ${newCouponCode} Saved`); load(); }} className="px-3.5 py-1.5 rounded-xl brand-grad text-white text-xs font-bold">+ Save Coupon</button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {(state.coupons || []).map((c) => (
                    <span key={c.code} className="px-3 py-1 rounded-full bg-orange-50 border border-orange-200 text-xs font-bold text-[#F97316]">{c.code} (-₹{c.discountInr}, min ₹{c.minOrderInr})</span>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Double-Entry Ledger */}
          {tab === 'ledger' && (
            <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
              <div className="flex justify-between items-center">
                <h2 className="font-extrabold text-base">Double-Entry Ledger ({state.ledgerEntries.length} entries)</h2>
                <button onClick={exportLedgerCsv} className="px-4 py-2 rounded-xl brand-grad text-white text-xs font-bold">Export CSV</button>
              </div>
              <div className="max-h-80 overflow-auto space-y-1.5">
                {state.ledgerEntries.slice(-25).reverse().map((e, i) => (
                  <div key={i} className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs flex justify-between">
                    <span><b>{e.entryType}</b> • {e.debitAccount} → {e.creditAccount}</span>
                    <b className="text-[#16A34A]">₹{e.amount}</b>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Support Order Issue Tracker & Audit */}
          {tab === 'support' && (
            <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
              <div className="flex flex-wrap justify-between items-center gap-3">
                <h2 className="font-extrabold text-base">Customer Order Issue Tracker ({state.supportTickets.length} Tickets)</h2>
                <input value={supportQuery} onChange={(e) => setSupportQuery(e.target.value)} placeholder="Track by Order ID or Ticket ID..." className="w-60 px-3 py-2 rounded-xl border border-slate-300 text-xs font-semibold" />
              </div>
              <div className="space-y-2.5">
                {state.supportTickets
                  .filter((t) => !supportQuery || t.orderId.toLowerCase().includes(supportQuery.toLowerCase()) || t.ticketId.toLowerCase().includes(supportQuery.toLowerCase()))
                  .map((t) => {
                    const linkedOrder = (state.orders || []).find((o) => o.orderId === t.orderId);
                    return (
                      <div key={t.ticketId} className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex flex-wrap justify-between items-center gap-3 text-xs">
                        <div className="flex items-start gap-3">
                          {t.photoDataUrl && (
                            <img
                              src={t.photoDataUrl}
                              alt="Issue Evidence"
                              onClick={() => setPreviewPhoto(t.photoDataUrl)}
                              className="w-16 h-16 rounded-xl object-cover border border-slate-300 cursor-pointer hover:scale-105 transition shrink-0 shadow-sm"
                              title="Click to enlarge customer photo"
                            />
                          )}
                          <div className="space-y-1">
                            <div><b>{t.ticketId}</b> • <span className="px-2 py-0.5 rounded-full bg-orange-100 text-[#F97316] font-bold">{t.issueType}</span> • <b>{t.status}</b> {t.photoDataUrl && <span className="ml-1 px-1.5 py-0.5 rounded bg-sky-100 text-sky-700 text-[10px] font-bold">📷 Photo Attached</span>}</div>
                            <div className="text-slate-600">
                              Order: <b>{t.orderId}</b> {linkedOrder ? `(${linkedOrder.itemName || linkedOrder.dishName} • ₹${linkedOrder.finalPayable} • ${linkedOrder.status})` : ''} • {t.description}
                            </div>
                          </div>
                        </div>
                        {t.status === 'OPEN' && (
                          <div className="flex gap-2">
                            {linkedOrder && (
                              <button onClick={async () => { await api(`/v1/admin/orders/${linkedOrder.orderId}/override`, 'POST', { action: 'FORCE_REFUND', actor: admin.adminId }); await api(`/v1/support/tickets/${t.ticketId}/resolve`, 'POST', { resolution: 'REFUND_ISSUED', actor: admin.adminId }); notify('Ticket Resolved & Order Refunded'); load(); }} className="px-3 py-1.5 rounded-lg bg-red-100 text-red-700 font-bold">Resolve &amp; Refund Order</button>
                            )}
                            <button onClick={async () => { await api(`/v1/support/tickets/${t.ticketId}/resolve`, 'POST', { actor: admin.adminId }); notify('Ticket Resolved'); load(); }} className="px-3 py-1.5 rounded-lg bg-emerald-100 text-emerald-800 font-bold">Mark Resolved</button>
                          </div>
                        )}
                      </div>
                    );
                  })}
              </div>
            </div>
          )}

          {/* H3 & Wave Rules */}
          {tab === 'rules' && (
            <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
              <h2 className="font-extrabold text-base">Zero-Deploy H3 &amp; Wave Rule Builder</h2>
              <div className="grid grid-cols-2 md:grid-cols-5 gap-3 text-xs">
                <div><label className="font-bold text-slate-600">H3 Resolution</label><input type="number" value={cfgForm.h3Res} onChange={(e) => setCfgForm({ ...cfgForm, h3Res: Number(e.target.value) })} className="w-full mt-1 px-3 py-2 rounded-xl border border-slate-300 font-bold" /></div>
                <div><label className="font-bold text-slate-600">Wave Cutoff (min)</label><input type="number" value={cfgForm.waveCutoffMin} onChange={(e) => setCfgForm({ ...cfgForm, waveCutoffMin: Number(e.target.value) })} className="w-full mt-1 px-3 py-2 rounded-xl border border-slate-300 font-bold" /></div>
                <div><label className="font-bold text-slate-600">Corridor Radius (m)</label><input type="number" value={cfgForm.corridorRadiusM} onChange={(e) => setCfgForm({ ...cfgForm, corridorRadiusM: Number(e.target.value) })} className="w-full mt-1 px-3 py-2 rounded-xl border border-slate-300 font-bold" /></div>
                <div><label className="font-bold text-slate-600">Anchor Nudge Cap/Day</label><input type="number" value={cfgForm.anchorNudgeDailyCap} onChange={(e) => setCfgForm({ ...cfgForm, anchorNudgeDailyCap: Number(e.target.value) })} className="w-full mt-1 px-3 py-2 rounded-xl border border-slate-300 font-bold" /></div>
                <div><label className="font-bold text-slate-600">Default IANA Time Zone</label><input type="text" value={cfgForm.defaultTimeZone || ''} onChange={(e) => setCfgForm({ ...cfgForm, defaultTimeZone: e.target.value })} placeholder="e.g. Europe/Paris" className="w-full mt-1 px-3 py-2 rounded-xl border border-slate-300 font-bold" /></div>
              </div>
              <p className="text-[11px] text-slate-500">The default time zone is used for new outlet schedules and peak-fee windows. Each outlet can override it.</p>
              <button onClick={async () => { try { await api('/v1/admin/config', 'PUT', cfgForm); notify('Global rules saved'); load(); } catch (e) { notify(`Could not save global rules: ${e.message}`); } }} className="px-5 py-2.5 rounded-xl brand-grad text-white text-xs font-bold">Save Rules</button>
            </div>
          )}
          {editingNutrition && (
            <div className="fixed inset-0 z-50 bg-black/55 flex items-center justify-center p-4">
              <div className="card max-w-md w-full p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="font-extrabold">Nutrition &amp; Allergens — {editingNutrition.name}</h2>
                  <button type="button" onClick={() => setEditingNutrition(null)} className="px-2.5 py-1 rounded-lg bg-stone-100">✕</button>
                </div>
                <div className="grid grid-cols-2 gap-3 text-xs">
                  {[
                    ['calories', 'Calories (kcal)'],
                    ['protein', 'Protein (g)'],
                    ['carbs', 'Carbohydrates (g)'],
                    ['fat', 'Fat (g)'],
                  ].map(([key, label]) => (
                    <label key={key} className="font-bold text-slate-600">{label}
                      <input type="number" min="0" value={nutritionForm[key]} onChange={(e) => setNutritionForm({ ...nutritionForm, [key]: e.target.value })} className="w-full mt-1 px-3 py-2 rounded-xl border" />
                    </label>
                  ))}
                </div>
                <div className="flex flex-wrap gap-3 text-xs">
                  {['GLUTEN', 'DAIRY', 'NUTS', 'SOY', 'EGGS'].map((allergen) => (
                    <label key={allergen} className="flex items-center gap-1">
                      <input type="checkbox" checked={nutritionForm.allergens.includes(allergen)} onChange={(e) => setNutritionForm({
                        ...nutritionForm,
                        allergens: e.target.checked
                          ? [...nutritionForm.allergens, allergen]
                          : nutritionForm.allergens.filter((value) => value !== allergen),
                      })} />
                      {allergen}
                    </label>
                  ))}
                </div>
                <button type="button" onClick={saveMenuNutrition} className="w-full py-2.5 rounded-xl brand-grad text-white font-bold text-xs">Save Nutrition</button>
              </div>
            </div>
          )}
          {previewPhoto && (
            <div onClick={() => setPreviewPhoto('')} className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4">
              <div className="bg-white rounded-2xl p-3 max-w-md w-full space-y-2" onClick={(e) => e.stopPropagation()}>
                <div className="flex justify-between items-center text-xs font-extrabold">
                  <span>📷 Customer Support Evidence</span>
                  <button onClick={() => setPreviewPhoto('')} className="px-2 py-0.5 rounded bg-slate-100">✕</button>
                </div>
                <img src={previewPhoto} alt="Support Evidence Full" className="w-full rounded-xl max-h-[70vh] object-contain" />
              </div>
            </div>
          )}

          {/* RBAC Roles */}
          {tab === 'rbac' && (
            <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
              <div className="flex flex-wrap justify-between items-center gap-2">
                <h2 className="font-extrabold text-base">RBAC Admin Roles ({state.adminUsers.length})</h2>
                <div className="flex gap-2">
                  <input value={newAdmId} onChange={(e) => setNewAdmId(e.target.value)} placeholder="new_admin_id" className="px-3 py-1.5 rounded-xl border border-slate-300 text-xs" />
                  <select value={newAdmRole} onChange={(e) => setNewAdmRole(e.target.value)} className="px-3 py-1.5 rounded-xl border border-slate-300 text-xs font-bold">
                    {Object.keys(ROLE_MODULES).map((r) => <option key={r} value={r}>{r}</option>)}
                  </select>
                  <button onClick={async () => { if (!newAdmId) return; await api('/v1/admin/rbac/users', 'POST', { adminId: newAdmId, name: newAdmId, role: newAdmRole, actor: admin.adminId }); setNewAdmId(''); notify('Admin Role Added'); load(); }} className="px-4 py-1.5 rounded-xl brand-grad text-white text-xs font-bold">+ Add Role</button>
                </div>
              </div>
              {state.adminUsers.map((a) => (
                <div key={a.adminId} className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex justify-between items-center text-xs">
                  <span><b>{a.adminId}</b> ({a.name})</span>
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-full bg-orange-100 text-[#F97316] font-bold">{a.role}</span>
                    {a.adminId !== 'super_admin' && <button onClick={async () => { await api(`/v1/admin/rbac/users/${a.adminId}`, 'DELETE'); notify('Admin Deleted'); load(); }} className="px-2 py-0.5 rounded bg-red-100 text-red-700 font-bold">Delete</button>}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
      {toast && <div role="status" aria-live="polite" className="fixed bottom-6 right-6 px-4 py-2.5 rounded-xl bg-slate-900 text-white font-bold text-xs shadow-xl">{toast}</div>}
    </div>
  );
}
