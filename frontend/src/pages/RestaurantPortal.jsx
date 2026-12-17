import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, DISH_IMAGES } from '../api/client.js';
import { useLiveLocation } from '../hooks/useLiveLocation.js';

export default function RestaurantPortal() {
  const [outletId, setOutletId] = useState(localStorage.getItem('nn_outlet_id') || '');
  const [phoneInput, setPhoneInput] = useState('9811111111');
  const [outletCodeInput, setOutletCodeInput] = useState('');
  const [otpInput, setOtpInput] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [authError, setAuthError] = useState('');
  const [authTab, setAuthTab] = useState('login'); // 'login' | 'register'
  const [regStep, setRegStep] = useState(1);
  const [regForm, setRegForm] = useState({ restaurantName: '', ownerName: '', fssaiNo: '', pureVegKitchen: false, dishName: '', dishPrice: 220, acceptedTerms: true });
  const [regError, setRegError] = useState('');
  const [state, setState] = useState({ outlets: [], waves: [], orders: [], coupons: [], supportTickets: [] });
  const [showSupportModal, setShowSupportModal] = useState(false);
  const [supIssue, setSupIssue] = useState('KDS_DISPATCH');
  const [supOrderId, setSupOrderId] = useState('');
  const [supDesc, setSupDesc] = useState('');
  const [invoice, setInvoice] = useState(null);
  const [restTab, setRestTab] = useState('kds'); // 'kds' | 'menu' | 'offers' | 'payouts' | 'insights'
  const [waveFilter, setWaveFilter] = useState('ALL');
  const [menuQuery, setMenuQuery] = useState('');
  const [editingItemId, setEditingItemId] = useState('');
  const [editingPrice, setEditingPrice] = useState(0);
  const [newDishName, setNewDishName] = useState('');
  const [newDishPrice, setNewDishPrice] = useState(180);
  const [newDishType, setNewDishType] = useState('VEG');
  const [kotTicket, setKotTicket] = useState(null);
  const { address: liveAddress, detecting: detectingLoc, detectLocation } = useLiveLocation();
  const [toast, setToast] = useState('');
  const [outletType, setOutletType] = useState('');
  const [showHoursModal, setShowHoursModal] = useState(false);
  const [hoursForm, setHoursForm] = useState({ mon: { open: '09:00', close: '22:00' }, tue: { open: '09:00', close: '22:00' }, wed: { open: '09:00', close: '22:00' }, thu: { open: '09:00', close: '22:00' }, fri: { open: '09:00', close: '22:00' }, sat: { open: '10:00', close: '23:00' }, sun: { open: '10:00', close: '22:00' } });
  const [hoursTimezone, setHoursTimezone] = useState('Asia/Kolkata');
  const [isOpenNow, setIsOpenNow] = useState(null);
  const [operatingStatus, setOperatingStatus] = useState(null);
  const [showNutriModal, setShowNutriModal] = useState(false);
  const [nutriItem, setNutriItem] = useState(null);
  const [nutriForm, setNutriForm] = useState({ calories: '', protein: '', carbs: '', fat: '', allergens: [] });

  const printKotTicket = (ticket) => {
    try {
      const html = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <title>KOT-${ticket.kotNo}</title>
  <style>
    @page { size: 80mm auto; margin: 4mm; }
    body { font-family: 'Courier New', monospace; width: 72mm; margin: 0 auto; color: #111; font-size: 12px; line-height: 1.4; }
    .center { text-align: center; }
    .bold { font-weight: bold; }
    .line { border-top: 1px dashed #333; margin: 6px 0; }
    .row { display: flex; justify-content: space-between; }
    .title { font-size: 15px; font-weight: 900; letter-spacing: 0.5px; }
    .item { font-size: 14px; font-weight: 900; margin: 6px 0; }
  </style>
</head>
<body>
  <div class="center title">NOM NOM KITCHEN KOT</div>
  <div class="center bold">${ticket.outletName}</div>
  <div class="center" style="font-size:10px;">${ticket.outletId} • ${ticket.dietary}</div>
  <div class="line"></div>
  <div class="row"><span><b>KOT #:</b> ${ticket.kotNo}</span><span><b>Tier:</b> ${ticket.tier}</span></div>
  <div class="row"><span><b>Wave:</b> ${ticket.waveId}</span><span><b>Status:</b> ${ticket.status}</span></div>
  <div><b>Time:</b> ${ticket.printedAt}</div>
  <div class="line"></div>
  <div class="row bold"><span>ITEM</span><span>QTY</span></div>
  <div class="row item"><span>${ticket.title}</span><span>${ticket.count}x</span></div>
  <div class="line"></div>
  <div class="center" style="font-size:11px;"><b>IoT Thermal Crate SLA: 67.0°C</b></div>
  <div class="center" style="font-size:10px;">Zero-Commission Batch Ticket • Pack &amp; Seal</div>
</body>
</html>`;
      const iframe = document.createElement('iframe');
      iframe.style.position = 'fixed';
      iframe.style.right = '0';
      iframe.style.bottom = '0';
      iframe.style.width = '0';
      iframe.style.height = '0';
      iframe.style.border = '0';
      document.body.appendChild(iframe);
      const doc = iframe.contentWindow.document;
      doc.open();
      doc.write(html);
      doc.close();
      setTimeout(() => {
        iframe.contentWindow.focus();
        iframe.contentWindow.print();
        setTimeout(() => {
          if (iframe.parentNode) iframe.parentNode.removeChild(iframe);
        }, 1500);
      }, 200);
      notify(`🖨️ KOT #${ticket.kotNo} sent to printer`);
    } catch {
      notify('KOT Preview opened — use Print KOT button');
    }
  };

  const notify = (m) => {
    setToast(m);
    setTimeout(() => setToast(''), 3200);
  };

  const checkIsOpen = async (id) => {
    try {
      const result = await api(`/v1/outlets/${id}/is-open`);
      setIsOpenNow(result.isOpen);
      setOperatingStatus(result);
    } catch (e) {
      setIsOpenNow(null);
      setOperatingStatus(null);
      notify(`Could not check outlet hours: ${e.message}`);
    }
  };

  const saveHours = async () => {
    try {
      await api(`/v1/outlets/${outletId}/hours`, 'PUT', { schedule: hoursForm, timezone: hoursTimezone });
      notify('Operating hours saved!');
      setShowHoursModal(false);
      load();
    } catch (e) {
      notify(`Could not save operating hours: ${e.message}`);
    }
  };

  const saveOutletType = async (type) => {
    try {
      await api(`/v1/outlets/${outletId}/type`, 'PUT', { outletType: type });
      setOutletType(type);
      notify(`Outlet type set to ${type}`);
      load();
    } catch (e) {
      notify(`Could not update outlet type: ${e.message}`);
    }
  };

  const saveNutrition = async () => {
    if (!nutriItem) return;
    try {
      await api(`/v1/outlets/${outletId}/menu/${nutriItem.itemId}/nutrition`, 'PUT', {
        calories: Number(nutriForm.calories) || null,
        protein: nutriForm.protein || null,
        carbs: nutriForm.carbs || null,
        fat: nutriForm.fat || null,
        allergens: nutriForm.allergens,
      });
      notify(`Nutrition saved for ${nutriItem.name}`);
      setShowNutriModal(false);
      load();
    } catch (e) {
      notify(`Could not save nutrition: ${e.message}`);
    }
  };

  const load = async () => {
    const st = await api('/v1/state');
    setState(st);
    if (outletId) {
      const currentOutlet = st.outlets.find((item) => item.outletId === outletId);
      if (currentOutlet) {
        setOutletType(currentOutlet.outletType || '');
        setHoursTimezone(currentOutlet.timezone || st.config?.defaultTimeZone || 'Asia/Kolkata');
        if (currentOutlet.operatingHours) {
          setHoursForm(Object.fromEntries(
            ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'].map((day) => [day, currentOutlet.operatingHours[day] || null]),
          ));
        }
      }
      setInvoice(await api(`/v1/restaurant/${outletId}/invoice`).catch(() => null));
    }
  };

  useEffect(() => {
    load();
    if (outletId) checkIsOpen(outletId);
  }, [outletId]);

  const sendPartnerOtp = async () => {
    setAuthError('');
    try {
      const res = await api('/v1/auth/otp/send', 'POST', { phone: phoneInput });
      setOtpSent(true);
      setOtpInput(res.devOtpHint || '');
      notify(`OTP sent to +91 ${res.phone} (Sandbox OTP: ${res.devOtpHint})`);
    } catch (e) {
      setAuthError(e.message);
    }
  };

  const verifyPartnerOtp = async () => {
    setAuthError('');
    try {
      const res = await api('/v1/restaurant/auth/otp/verify', 'POST', {
        phone: phoneInput,
        outletCode: outletCodeInput,
        otp: otpInput,
      });
      if (res.needsOnboarding) {
        setAuthTab('register');
        setRegStep(1);
        notify('Outlet not found for this mobile. Register your restaurant below!');
        return;
      }
      localStorage.setItem('nn_outlet_id', res.outlet.outletId);
      setOutletId(res.outlet.outletId);
      notify(`Welcome back, ${res.outlet.name}!`);
    } catch (e) {
      setAuthError(e.message);
    }
  };

  const logout = () => {
    localStorage.removeItem('nn_outlet_id');
    setOutletId('');
    setOtpSent(false);
    setOtpInput('');
  };

  const completeRestaurantOnboarding = async () => {
    setRegError('');
    try {
      if (!regForm.restaurantName.trim() || !regForm.ownerName.trim() || !regForm.fssaiNo.trim()) {
        throw new Error('Please fill Restaurant Name, Owner Name, and FSSAI License');
      }
      const draft = await api('/v1/restaurant/onboarding/draft', 'POST', {
        ownerName: regForm.ownerName.trim(),
        restaurantName: regForm.restaurantName.trim(),
        fssaiNo: regForm.fssaiNo.trim(),
        pureVegKitchen: regForm.pureVegKitchen,
        initialDish: { name: regForm.dishName.trim() || 'Signature Thali', priceInr: Number(regForm.dishPrice || 220) },
      });
      const act = await api(`/v1/restaurant/onboarding/${draft.caseId}/activate`, 'POST', {
        acceptedCommercialTerms: regForm.acceptedTerms,
        payOnboardingFee: true,
      });
      localStorage.setItem('nn_outlet_id', act.outletId);
      setOutletId(act.outletId);
      notify(`🎉 ${regForm.restaurantName} Activated!`);
    } catch (e) {
      setRegError(e.message);
    }
  };

  if (!outletId) {
    return (
      <div className="min-h-screen relative overflow-hidden flex flex-col justify-between p-4 md:p-8 bg-stone-950">
        <video
          src="https://videos.pexels.com/video-files/3196094/3196094-uhd_2560_1440_25fps.mp4"
          poster={DISH_IMAGES.itm_biryani}
          autoPlay
          muted
          loop
          playsInline
          className="absolute inset-0 z-0 pointer-events-none w-full h-full object-cover scale-105 opacity-80"
        />
        <div className="absolute inset-0 z-[1] pointer-events-none bg-gradient-to-br from-black/75 via-stone-950/50 to-emerald-950/65 backdrop-blur-[1px]" />

        {/* Top Floating Nav */}
        <div className="relative z-10 w-full max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="bg-white/95 rounded-2xl p-1.5 shadow-lg">
              <img src="/images/nomnom_logo.png" alt="Nom Nom" className="w-8 h-8 object-contain" />
            </div>
            <div>
              <span className="font-black text-lg tracking-tight text-white">NOM <span className="text-emerald-400">NOM</span></span>
              <span className="ml-2 px-2 py-0.5 rounded-full bg-white/15 border border-white/25 text-[10px] font-extrabold text-emerald-300 uppercase">Partner KDS</span>
            </div>
          </div>
          <div className="flex items-center gap-2 text-xs font-bold text-white">
            <button type="button" onClick={detectLocation} className="px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/20 flex items-center gap-1.5">
              <span>📍 {liveAddress}</span>
              <span className="text-emerald-300 underline">GPS</span>
            </button>
            <Link to="/" className="px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/20">Customer App</Link>
            <Link to="/rider" className="px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/20">Delivery Partner →</Link>
          </div>
        </div>

        {/* Main Creative Food-Delivery Split Stage */}
        <div className="relative z-10 w-full max-w-6xl mx-auto my-6 grid lg:grid-cols-12 gap-8 items-center">
          {/* Left Editorial Food Hero (No boxy card) */}
          <div className="lg:col-span-6 text-white space-y-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-500/20 backdrop-blur-md border border-emerald-400/35 text-[11px] font-extrabold uppercase tracking-wider text-emerald-200">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
              0% Commission • ₹20/Order Flat KDS
            </div>

            <h1 className="text-4xl md:text-5xl font-black tracking-tight leading-[1.08] drop-shadow-lg">
              Cook hot meals.{' '}
              <span className="bg-gradient-to-r from-emerald-300 via-teal-200 to-amber-200 bg-clip-text text-transparent">
                Keep 100% of every order.
              </span>
            </h1>

            <p className="text-sm md:text-base text-white/85 max-w-lg leading-relaxed">
              Dine-In Price Parity with automated Meal Wave batch tickets, Pure Veg &amp; Jain Dietary Shield, and same-day UPI payouts.
            </p>

            {/* Floating Dish + Live Kitchen Highlights */}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <div className="flex -space-x-3">
                <img src={DISH_IMAGES.itm_biryani} alt="Biryani" className="w-12 h-12 rounded-full object-cover ring-2 ring-emerald-400 shadow-lg" />
                <img src={DISH_IMAGES.itm_paneer_biryani} alt="Paneer" className="w-12 h-12 rounded-full object-cover ring-2 ring-white/80 shadow-lg" />
                <img src={DISH_IMAGES.itm_butter_chicken} alt="Butter Chicken" className="w-12 h-12 rounded-full object-cover ring-2 ring-amber-300 shadow-lg" />
                <img src={DISH_IMAGES.itm_fries} alt="Fries" className="w-12 h-12 rounded-full object-cover ring-2 ring-white/80 shadow-lg" />
              </div>
              <div className="text-xs">
                <div className="font-extrabold text-white">120+ Cloud Kitchens &amp; Restaurants</div>
                <div className="text-emerald-300 font-semibold">Saving 28% legacy commission daily</div>
              </div>
            </div>

            {/* Live Kitchen Wave Ticket Preview */}
            <div className="max-w-lg rounded-2xl bg-white/10 backdrop-blur-xl border border-white/20 p-3.5 shadow-2xl flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <img src={DISH_IMAGES.itm_biryani} alt="Live Order" className="w-12 h-12 rounded-xl object-cover ring-1 ring-white/30" />
                <div>
                  <div className="text-xs font-extrabold text-white">Chicken Biryani • 5 Orders Batched</div>
                  <div className="text-[11px] text-emerald-300 font-bold">₹1,300 Gross • ₹0 Commission Saved ₹364</div>
                </div>
              </div>
              <span className="px-2.5 py-1 rounded-xl bg-[#800020] text-white text-[10px] font-extrabold shrink-0 border border-white/20">🔥 Preparing</span>
            </div>

            <div className="grid grid-cols-3 gap-2.5 max-w-lg pt-1">
              <div className="p-3 rounded-2xl bg-white/10 backdrop-blur-md border border-white/15">
                <div className="text-lg font-black text-emerald-300">0%</div>
                <div className="text-[11px] font-bold text-white/80">Commission</div>
              </div>
              <div className="p-3 rounded-2xl bg-white/10 backdrop-blur-md border border-white/15">
                <div className="text-lg font-black text-amber-300">67°C</div>
                <div className="text-[11px] font-bold text-white/80">Thermal SLA</div>
              </div>
              <div className="p-3 rounded-2xl bg-white/10 backdrop-blur-md border border-white/15">
                <div className="text-lg font-black text-teal-300">Same-Day</div>
                <div className="text-[11px] font-bold text-white/80">UPI Payout</div>
              </div>
            </div>
          </div>

          {/* Right Frosted Glass Auth Card */}
          <div className="lg:col-span-6 rounded-[28px] overflow-hidden bg-white/95 backdrop-blur-2xl shadow-[0_30px_80px_-15px_rgba(0,0,0,0.65)] border border-white/60 flex flex-col justify-between">
            <div className="h-1.5 w-full bg-gradient-to-r from-emerald-500 via-teal-400 to-amber-400" />
            <div className="p-7 md:p-9 flex flex-col justify-between space-y-6">
            <div className="space-y-5">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h2 className="text-xl font-black text-stone-900">Restaurant Partner Login</h2>
                  <p className="text-xs text-stone-500">Sign in with your registered owner mobile number &amp; OTP</p>
                </div>
                <span className="px-3 py-1.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-extrabold">🍳 KDS</span>
              </div>

              <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-stone-100">
                <button onClick={() => setAuthTab('login')} className={`py-2.5 rounded-lg text-xs font-extrabold transition ${authTab === 'login' ? 'bg-white shadow text-stone-950' : 'text-stone-500'}`}>Partner Sign In</button>
                <button onClick={() => { setAuthTab('register'); setRegStep(1); }} className={`py-2.5 rounded-lg text-xs font-extrabold transition ${authTab === 'register' ? 'brand-grad text-white shadow' : 'text-stone-500'}`}>Register Restaurant</button>
              </div>

              {authTab === 'login' ? (
                <div className="space-y-4">
                  {authError && <div className="p-2.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-bold">{authError}</div>}
                  <div>
                    <label className="text-xs font-bold text-stone-600">Owner Mobile Number</label>
                    <div className="mt-1 flex items-center rounded-xl border border-stone-200 bg-stone-50 overflow-hidden focus-within:ring-2 focus-within:ring-orange-400">
                      <span className="px-3 py-2.5 text-xs font-extrabold text-stone-600 border-r border-stone-200 bg-stone-100">+91</span>
                      <input
                        value={phoneInput}
                        onChange={(e) => setPhoneInput(e.target.value.replace(/\D/g, '').slice(0, 10))}
                        placeholder="Enter registered 10-digit mobile"
                        maxLength={10}
                        className="w-full px-3.5 py-2.5 bg-transparent text-sm font-semibold outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-bold text-stone-600">Restaurant / Outlet ID (Optional)</label>
                    <input
                      value={outletCodeInput}
                      onChange={(e) => setOutletCodeInput(e.target.value)}
                      placeholder="e.g. out_paradise_78 (optional)"
                      className="w-full mt-1 px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-200 text-xs font-semibold"
                    />
                  </div>

                  {otpSent && (
                    <div>
                      <div className="flex justify-between items-center">
                        <label className="text-xs font-bold text-stone-600">Enter 4-Digit OTP</label>
                        <button type="button" onClick={sendPartnerOtp} className="text-[11px] font-bold text-[#F97316] hover:underline">Resend OTP</button>
                      </div>
                      <input
                        value={otpInput}
                        onChange={(e) => setOtpInput(e.target.value.replace(/\D/g, '').slice(0, 4))}
                        placeholder="4-digit OTP"
                        maxLength={4}
                        className="w-full mt-1 px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-200 text-sm font-extrabold tracking-[0.4em] text-center"
                      />
                    </div>
                  )}

                  {!otpSent ? (
                    <button onClick={sendPartnerOtp} className="w-full py-3 rounded-xl brand-grad text-white font-extrabold text-sm shadow-lg">Send OTP →</button>
                  ) : (
                    <button onClick={verifyPartnerOtp} className="w-full py-3 rounded-xl brand-grad text-white font-extrabold text-sm shadow-lg">Verify &amp; Open KDS →</button>
                  )}

                  <p className="text-[11px] text-stone-400 text-center">
                    Demo Outlets: <b className="text-stone-600">9811111111</b> (Paradise) • <b className="text-stone-600">9822222222</b> (Satvik)
                  </p>
                </div>
              ) : (
            <div className="space-y-4">
              <div className="flex justify-between text-[11px] font-extrabold text-stone-400">
                <span className={regStep >= 1 ? 'text-[#F97316]' : ''}>1. Outlet Info</span>
                <span className={regStep >= 2 ? 'text-[#F97316]' : ''}>2. FSSAI &amp; KYC</span>
                <span className={regStep >= 3 ? 'text-[#16A34A]' : ''}>3. Menu &amp; ₹20 Plan</span>
              </div>
              {regError && <div className="p-2.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-bold">{regError}</div>}

              {regStep === 1 && (
                <div className="space-y-3">
                  <input value={regForm.restaurantName} onChange={(e) => setRegForm({ ...regForm, restaurantName: e.target.value })} placeholder="Restaurant / Cloud Kitchen Name" className="w-full px-3.5 py-2.5 rounded-xl border text-xs font-semibold" />
                  <input value={regForm.ownerName} onChange={(e) => setRegForm({ ...regForm, ownerName: e.target.value })} placeholder="Owner Full Name" className="w-full px-3.5 py-2.5 rounded-xl border text-xs font-semibold" />
                  <div className="p-2.5 rounded-xl bg-orange-50 border border-orange-200 text-xs font-semibold text-stone-700 flex justify-between items-center">
                    <span>📍 {detectingLoc ? 'Detecting GPS...' : liveAddress}</span>
                    <button type="button" onClick={detectLocation} className="text-[#F97316] font-extrabold underline">Refresh GPS</button>
                  </div>
                  <label className="flex items-center gap-2 text-xs font-bold"><input type="checkbox" checked={regForm.pureVegKitchen} onChange={(e) => setRegForm({ ...regForm, pureVegKitchen: e.target.checked })} /> 100% Pure Veg Kitchen (Dietary Shield)</label>
                  <button onClick={() => setRegStep(2)} className="w-full py-2.5 rounded-xl brand-grad text-white font-extrabold text-xs">Next: FSSAI &amp; KYC →</button>
                </div>
              )}

              {regStep === 2 && (
                <div className="space-y-3">
                  <input value={regForm.fssaiNo} onChange={(e) => setRegForm({ ...regForm, fssaiNo: e.target.value })} placeholder="14-Digit FSSAI License Number" className="w-full px-3.5 py-2.5 rounded-xl border text-xs font-semibold" />
                  <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 font-semibold">Instant Digital KYC + Bank Settlement Verification</div>
                  <div className="flex gap-2">
                    <button onClick={() => setRegStep(1)} className="px-4 py-2.5 rounded-xl border text-xs font-bold">← Back</button>
                    <button onClick={() => setRegStep(3)} className="flex-1 py-2.5 rounded-xl brand-grad text-white font-extrabold text-xs">Next: Menu &amp; Commercials →</button>
                  </div>
                </div>
              )}

              {regStep === 3 && (
                <div className="space-y-3">
                  <div className="grid grid-cols-3 gap-2">
                    <input value={regForm.dishName} onChange={(e) => setRegForm({ ...regForm, dishName: e.target.value })} placeholder="Signature Dish Name" className="col-span-2 px-3 py-2.5 rounded-xl border text-xs font-semibold" />
                    <input type="number" value={regForm.dishPrice} onChange={(e) => setRegForm({ ...regForm, dishPrice: Number(e.target.value) })} placeholder="₹ Price" className="px-3 py-2.5 rounded-xl border text-xs font-bold" />
                  </div>
                  <label className="flex items-center gap-2 text-xs font-bold"><input type="checkbox" checked={regForm.acceptedTerms} onChange={(e) => setRegForm({ ...regForm, acceptedTerms: e.target.checked })} /> Accept ₹20/order usage rental &amp; Dine-In Price Parity</label>
                  <div className="flex gap-2">
                    <button onClick={() => setRegStep(2)} className="px-4 py-2.5 rounded-xl border text-xs font-bold">← Back</button>
                    <button onClick={completeRestaurantOnboarding} className="flex-1 py-2.5 rounded-xl brand-grad text-white font-extrabold text-xs">Activate &amp; Open KDS →</button>
                  </div>
                </div>
              )}
            </div>
          )}
            </div>

            <div className="flex justify-between text-xs text-stone-500 pt-4 border-t border-stone-100">
              <Link to="/" className="hover:underline">← Customer App</Link>
              <Link to="/rider" className="hover:underline">Delivery Partner →</Link>
            </div>
            </div>
          </div>
        </div>
        {toast && <div className="fixed bottom-6 right-6 z-50 px-5 py-3 rounded-2xl bg-stone-900 text-white font-bold text-xs shadow-2xl">{toast}</div>}
        <div className="relative z-10 w-full max-w-6xl mx-auto text-center text-[11px] text-white/65 font-semibold">
          Nom Nom Hyperlocal Food Commerce • Zero Commission Kitchen Network
        </div>
      </div>
    );
  }

  const outlet = state.outlets.find((o) => o.outletId === outletId) || { name: outletId, status: 'Active', menu: [] };
  const myWaves = (state.waves || []).filter((w) => w.outletId === outletId || (w.outletIds || []).includes(outletId));
  const myOrders = (state.orders || []).filter((o) => o.outletId === outletId || (o.items || []).some((it) => it.outletId === outletId));
  const totalPortions = myWaves.reduce((s, w) => s + (w.confirmedCount ?? w.members?.length ?? 0), 0);
  const grossSales = Number(myOrders.reduce((s, o) => s + (o.finalPayable || o.basePrice || 0), 0).toFixed(2));
  const subtotal = Number((invoice?.usageRentalSubtotalInr ?? 0).toFixed(2));
  const gst = Number((subtotal * 0.18).toFixed(2));
  const totalPayable = Number((subtotal + gst).toFixed(2));
  const filteredWaves = myWaves.filter((w) => waveFilter === 'ALL' || String(w.status || '').toUpperCase().includes(waveFilter));
  const filteredMenu = (outlet.menu || []).filter((m) => !menuQuery.trim() || m.name.toLowerCase().includes(menuQuery.trim().toLowerCase()));
  const ratedOrders = myOrders.filter((o) => o.rating);
  const avgRating = ratedOrders.length ? (ratedOrders.reduce((s, o) => s + o.rating, 0) / ratedOrders.length).toFixed(1) : (outlet.rating || 4.5);

  const downloadInvoiceCsv = () => {
    const csv = [
      'Outlet ID,Outlet Name,Eligible Orders,Rate INR,Subtotal INR,GST 18%,Total Payable INR',
      `${outletId},"${outlet.name}",${invoice?.eligibleOrderCount ?? 0},${invoice?.activeRateInr ?? 20},${subtotal},${gst},${totalPayable}`,
    ].join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `nomnom_invoice_${outletId}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    notify('Commercial Invoice CSV Downloaded!');
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF7F2]">
      <header className="glass border-b border-[#F1EDE8] px-4 md:px-6 py-3 flex flex-wrap justify-between items-center gap-3 sticky top-0 z-20">
        <div className="flex items-center gap-3">
          <img src="/images/nomnom_logo.png" alt="Nom Nom" className="w-10 h-10 object-contain" />
          <div>
            <div className="flex items-center gap-2">
              <span className="font-extrabold text-sm">{outlet.name} — KDS</span>
              <span className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${outlet.status === 'Active' ? 'bg-emerald-100 text-[#16A34A]' : 'bg-amber-100 text-amber-800'}`}>
                {outlet.status === 'Active' ? '● ONLINE' : '⏸ PAUSED'}
              </span>
            </div>
            <div className="text-[11px] text-stone-500">{outletId} • <button onClick={detectLocation} className="hover:text-[#F97316] font-semibold">📍 {detectingLoc ? 'Detecting GPS...' : liveAddress}</button> • {outlet.hygieneShield || 'STANDARD'}{outlet.outletType ? <span className="ml-1 px-1.5 py-0.5 rounded bg-sky-100 text-sky-700 font-bold">{outlet.outletType}</span> : null}</div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={async () => {
              const next = outlet.status === 'Active' ? 'Suspended' : 'Active';
              await api(`/v1/admin/outlets/${outletId}`, 'PATCH', { status: next, actor: outletId });
              notify(`Outlet ${next === 'Active' ? 'OPEN (Accepting Waves)' : 'PAUSED'}`);
              load();
            }}
            className={`px-3 py-1.5 rounded-xl text-xs font-extrabold border ${outlet.status === 'Active' ? 'bg-emerald-50 text-[#16A34A] border-emerald-200' : 'bg-amber-50 text-amber-700 border-amber-200'}`}
          >
            {outlet.status === 'Active' ? '● Accepting Orders' : '⏸ Store PAUSED (Tap to Open)'}
          </button>
          <button onClick={() => setShowHoursModal(true)} className="px-3 py-1.5 rounded-xl bg-sky-50 hover:bg-sky-100 text-sky-800 border border-sky-200 text-xs font-bold">🕐 Hours{isOpenNow === false ? ' (Closed)' : isOpenNow === true ? ' (Open)' : ''}</button>
          <button onClick={() => setShowSupportModal(true)} className="px-3 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 text-xs font-bold">🎧 Support</button>
          <button onClick={logout} className="px-3 py-1.5 rounded-xl bg-red-50 text-red-600 text-xs font-bold">🚪 Logout</button>
        </div>
      </header>

      {/* Swiggy/Zomato Restaurant Partner Tabs */}
      <div className="bg-white border-b border-stone-200 px-4 md:px-6">
        <div className="max-w-7xl mx-auto flex gap-2 overflow-x-auto py-2.5">
          {[
            { id: 'kds', label: `👨‍🍳 Live Orders & KDS (${myWaves.length})` },
            { id: 'menu', label: `🍽️ Menu & Inventory (${(outlet.menu || []).length})` },
            { id: 'offers', label: '⚡ Offers & Surplus' },
            { id: 'payouts', label: `🧾 Payouts & ₹20 Invoice` },
            { id: 'insights', label: `⭐ Insights & Reviews (${avgRating}★)` },
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => setRestTab(t.id)}
              className={`px-4 py-2 rounded-xl text-xs font-extrabold whitespace-nowrap transition ${restTab === t.id ? 'brand-grad text-white shadow-sm' : 'bg-stone-100 text-stone-600 hover:bg-stone-200'}`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      <main className="max-w-7xl w-full mx-auto p-4 md:p-6 space-y-6">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="card p-5"><div className="text-xs text-stone-500 font-semibold">Active Wave Batches</div><div className="text-3xl font-extrabold text-[#F97316] mt-1">{myWaves.length}</div><div className="text-[11px] text-stone-400 mt-1">Consolidated prep tickets</div></div>
          <div className="card p-5"><div className="text-xs text-stone-500 font-semibold">Queued Portions</div><div className="text-3xl font-extrabold text-sky-600 mt-1">{totalPortions}</div><div className="text-[11px] text-stone-400 mt-1">80% readiness rider sync</div></div>
          <div className="card p-5"><div className="text-xs text-stone-500 font-semibold">Gross Order Sales</div><div className="text-2xl md:text-3xl font-extrabold text-stone-900 mt-1 tabular-nums truncate">₹{grossSales.toLocaleString('en-IN', { maximumFractionDigits: 2 })}</div><div className="text-[11px] text-stone-400 mt-1">{myOrders.length} total orders</div></div>
          <div className="card p-5"><div className="text-xs text-stone-500 font-semibold">₹20/Order Usage Rental</div><div className="text-2xl md:text-3xl font-extrabold text-[#16A34A] mt-1 tabular-nums truncate">₹{subtotal.toLocaleString('en-IN', { maximumFractionDigits: 2 })}</div><div className="text-[11px] text-stone-400 mt-1">Zero 28% aggregator commission</div></div>
        </div>

        {restTab === 'kds' && (
          <div className="card p-6 space-y-4">
            <div className="flex flex-wrap justify-between items-center gap-3">
              <div>
                <h2 className="font-extrabold text-base">👨‍🍳 Consolidated Meal Wave Batch Tickets ({filteredWaves.length})</h2>
                <div className="flex gap-1.5 mt-2 flex-wrap">
                  {['ALL', 'OPEN', 'PREPARING', 'DISPATCHED'].map((f) => (
                    <button key={f} onClick={() => setWaveFilter(f)} className={`px-3 py-1 rounded-full text-[11px] font-bold ${waveFilter === f ? 'brand-grad text-white' : 'bg-stone-100 text-stone-600'}`}>{f}</button>
                  ))}
                </div>
              </div>
              <button
                onClick={async () => {
                  await api('/v1/restaurant/surplus-waves', 'POST', { outletId, itemId: outlet.menu?.[0]?.itemId || 'itm_biryani', discountPct: 45 });
                  notify('⚡ 45% Flash Surplus Wave Launched!');
                  load();
                }}
                className="px-3.5 py-2 rounded-xl brand-grad text-white text-xs font-extrabold shadow-sm"
              >
                ⚡ Launch 45% Surplus
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredWaves.map((w) => {
                const count = w.confirmedCount ?? w.members?.length ?? 0;
                const title = w.itemName || w.dishName || w.itemId || 'Consolidated Wave Batch';
                return (
                  <div key={w.waveId} className="p-4 rounded-2xl bg-stone-50 border border-stone-200 space-y-3">
                    <div className="flex justify-between items-center">
                      <div>
                        <b className="text-sm">{title}</b>
                        <span className="ml-2 px-2 py-0.5 rounded-full bg-white border border-stone-200 text-[11px] font-bold">{count} order(s) • Tier {w.currentTier || 1}</span>
                      </div>
                      <span className="px-2.5 py-0.5 rounded-full bg-orange-100 text-[#F97316] text-xs font-extrabold">{w.status}</span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <button onClick={async () => { await api(`/v1/kds/waves/${w.waveId}/accept`, 'POST', {}); notify('Batch Accepted'); load(); }} className="px-3 py-1.5 rounded-xl bg-emerald-600 text-white text-xs font-bold">✓ Accept</button>
                      <button onClick={async () => { await api(`/v1/kds/waves/${w.waveId}/preparing`, 'POST', {}); notify('Preparing'); load(); }} className="px-3 py-1.5 rounded-xl bg-[#800020] hover:bg-[#66001A] text-white text-xs font-extrabold shadow-sm">🔥 Preparing</button>
                      <button onClick={async () => { await api(`/v1/kds/waves/${w.waveId}/ready`, 'POST', {}); notify('Ready & Dispatched to Rider!'); load(); }} className="px-3 py-1.5 rounded-xl brand-grad text-white text-xs font-bold shadow-sm">📦 Ready &amp; Dispatch</button>
                      <button
                        onClick={() => {
                          const ticket = {
                            kotNo: String(w.waveId || '').slice(-4).toUpperCase() || Math.floor(1000 + Math.random() * 9000),
                            waveId: w.waveId,
                            outletId,
                            outletName: outlet.name,
                            dietary: outlet.dietaryCertification || 'STANDARD',
                            title,
                            count: Math.max(1, count),
                            tier: w.currentTier || 1,
                            status: w.status || 'CONFIRMED',
                            printedAt: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
                          };
                          setKotTicket(ticket);
                          printKotTicket(ticket);
                        }}
                        className="px-3 py-1.5 rounded-xl bg-white hover:bg-stone-100 border border-stone-200 text-stone-700 text-xs font-bold"
                      >
                        🖨️ KOT
                      </button>
                      <button onClick={async () => { await api(`/v1/kds/waves/${w.waveId}/oos`, 'POST', { itemId: w.itemId }); notify('Marked OOS -> Auto-Refunded!'); load(); }} className="px-3 py-1.5 rounded-xl bg-red-50 text-red-600 border border-red-200 text-xs font-bold">OOS Auto-Refund</button>
                    </div>
                  </div>
                );
              })}
              {filteredWaves.length === 0 && <p className="text-xs text-stone-500">No wave batches in this filter.</p>}
            </div>
          </div>
        )}

        {restTab === 'menu' && (
          <div className="card p-6 space-y-4">
            <div className="flex flex-wrap justify-between items-center gap-3">
              <h2 className="font-extrabold text-base">🍽️ Menu &amp; Inventory (Dine-In Price Parity)</h2>
              <div className="flex items-center gap-2">
                <select value={outletType || outlet.outletType || ''} onChange={(e) => saveOutletType(e.target.value)} className="px-3 py-2 rounded-xl border text-xs font-bold bg-white" title="Outlet Type">
                  <option value="">Kitchen Type</option>
                  <option value="DINE_IN">🍽️ Dine-In</option>
                  <option value="DELIVERY_ONLY">🛵 Delivery Only</option>
                  <option value="GHOST_KITCHEN">👻 Ghost Kitchen</option>
                  <option value="CLOUD_KITCHEN">☁️ Cloud Kitchen</option>
                </select>
                <input value={menuQuery} onChange={(e) => setMenuQuery(e.target.value)} placeholder="Search menu items..." className="w-48 px-3.5 py-2 rounded-xl bg-stone-50 border border-stone-200 text-xs font-semibold" />
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {filteredMenu.map((m) => (
                <div key={m.itemId} className="p-3.5 rounded-2xl bg-stone-50 border border-stone-200 flex flex-wrap justify-between items-center gap-2 text-xs">
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className={`w-2.5 h-2.5 rounded-sm ${m.foodType === 'VEG' ? 'bg-emerald-600' : 'bg-red-600'}`} />
                      <b>{m.name}</b>
                      {m.isJain && <span className="px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800 text-[10px] font-bold">Jain</span>}
                    </div>
                    {editingItemId === m.itemId ? (
                      <div className="flex items-center gap-1.5 mt-1">
                        <input type="number" value={editingPrice} onChange={(e) => setEditingPrice(Number(e.target.value))} className="w-20 px-2 py-1 rounded-lg border text-xs font-bold bg-white" />
                        <button
                          onClick={async () => {
                            await api(`/v1/admin/outlets/${outletId}/menu/${m.itemId}`, 'PATCH', { priceInr: editingPrice });
                            setEditingItemId('');
                            notify(`${m.name} price updated to ₹${editingPrice}`);
                            load();
                          }}
                          className="px-2 py-1 rounded-lg bg-emerald-600 text-white font-bold"
                        >
                          Save
                        </button>
                        <button onClick={() => setEditingItemId('')} className="px-2 py-1 rounded-lg border bg-white">Cancel</button>
                      </div>
                    ) : (
                      <>
                        <div className="text-stone-500 mt-0.5">Dine-In Parity: <b>₹{m.priceInr}</b> • Thermal Cap: {m.maxThermalDecayMin}m</div>
                        {m.allergens?.length > 0 && <div className="text-[10px] text-amber-700 font-bold mt-0.5">⚠️ Allergens: {m.allergens.join(', ')}</div>}
                        {m.nutrition?.calories && <div className="text-[10px] text-sky-700 font-bold">{m.nutrition.calories} kcal • P:{m.nutrition.protein}g C:{m.nutrition.carbs}g F:{m.nutrition.fat}g</div>}
                      </>
                    )}
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => { setEditingItemId(m.itemId); setEditingPrice(m.priceInr); }}
                      className="px-2.5 py-1.5 rounded-lg bg-white border border-stone-200 text-stone-700 font-bold hover:bg-stone-100"
                    >
                      Edit ₹
                    </button>
                    <button
                      onClick={() => { setNutriItem(m); setNutriForm({ calories: m.nutrition?.calories || '', protein: m.nutrition?.protein || '', carbs: m.nutrition?.carbs || '', fat: m.nutrition?.fat || '', allergens: m.allergens || [] }); setShowNutriModal(true); }}
                      className="px-2.5 py-1.5 rounded-lg bg-amber-50 border border-amber-200 text-amber-700 font-bold hover:bg-amber-100"
                      title="Edit Allergens & Nutrition"
                    >
                      🥗
                    </button>
                    <button
                      onClick={async () => {
                        await api(`/v1/admin/outlets/${outletId}/menu/${m.itemId}`, 'PATCH', { available: !m.available });
                        notify(`${m.name}: ${!m.available ? 'In Stock' : 'Marked OOS'}`);
                        load();
                      }}
                      className={`px-3 py-1.5 rounded-full font-bold ${m.available ? 'bg-emerald-100 text-[#16A34A]' : 'bg-red-100 text-red-600'}`}
                    >
                      {m.available ? '● In Stock' : '○ Out of Stock'}
                    </button>
                    <button
                      onClick={async () => {
                        await api(`/v1/admin/outlets/${outletId}/menu/${m.itemId}`, 'DELETE');
                        notify(`${m.name} deleted from menu`);
                        load();
                      }}
                      className="px-2 py-1.5 rounded-lg bg-red-50 text-red-600 border border-red-200 font-bold"
                      title="Delete Dish"
                    >
                      🗑️
                    </button>
                  </div>
                </div>
              ))}
            </div>
            <div className="flex flex-wrap gap-2 pt-3 border-t border-stone-100">
              <input value={newDishName} onChange={(e) => setNewDishName(e.target.value)} placeholder="New dish name..." className="flex-1 min-w-44 px-3.5 py-2 rounded-xl border text-xs font-semibold" />
              <select value={newDishType} onChange={(e) => setNewDishType(e.target.value)} className="px-3 py-2 rounded-xl border text-xs font-bold">
                <option value="VEG">Veg</option>
                <option value="NON_VEG">Non-Veg</option>
              </select>
              <input type="number" value={newDishPrice} onChange={(e) => setNewDishPrice(Number(e.target.value))} className="w-24 px-3 py-2 rounded-xl border text-xs font-bold" />
              <button
                onClick={async () => {
                  if (!newDishName.trim()) return;
                  await api(`/v1/admin/outlets/${outletId}/menu`, 'POST', { name: newDishName, priceInr: newDishPrice, foodType: newDishType });
                  setNewDishName('');
                  notify('Dish Added to Live Menu!');
                  load();
                }}
                className="px-4 py-2 rounded-xl brand-grad text-white text-xs font-bold"
              >
                + Add Dish
              </button>
            </div>
          </div>
        )}

        {restTab === 'offers' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="card p-6 space-y-4">
              <h2 className="font-extrabold text-base">⚡ Flash Surplus Wave (Zero Food Waste)</h2>
              <p className="text-xs text-stone-500">Clear end-of-shift kitchen inventory with a 45% Flash Meal Wave pushed to nearby Gate Hubs.</p>
              <button
                onClick={async () => {
                  await api('/v1/restaurant/surplus-waves', 'POST', { outletId, itemId: outlet.menu?.[0]?.itemId || 'itm_biryani', discountPct: 45 });
                  notify('⚡ 45% Flash Surplus Wave Launched!');
                  load();
                }}
                className="w-full py-3 rounded-xl brand-grad text-white text-xs font-extrabold shadow"
              >
                ⚡ Launch 45% Surplus Wave Now
              </button>
            </div>
            <div className="card p-6 space-y-3">
              <h2 className="font-extrabold text-base">🏷️ Active Platform Promo Codes</h2>
              <div className="space-y-2">
                {(state.coupons || []).map((c) => (
                  <div key={c.code} className="p-3 rounded-xl bg-stone-50 border flex justify-between items-center text-xs">
                    <div><b>{c.code}</b> • ₹{c.discountInr} OFF (Min ₹{c.minOrderInr})</div>
                    <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 font-bold">ACTIVE</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {restTab === 'payouts' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-6 card p-6 space-y-4">
              <div className="flex justify-between items-center">
                <h2 className="font-extrabold text-base">🧾 Commercial ₹20/Order Usage Statement</h2>
                <button onClick={downloadInvoiceCsv} className="px-3 py-1.5 rounded-xl bg-stone-100 hover:bg-stone-200 text-xs font-bold">⬇ Export CSV</button>
              </div>
              {invoice ? (
                <div className="p-4 rounded-2xl bg-gradient-to-br from-emerald-50 to-orange-50/40 border border-emerald-200 space-y-2.5 text-sm">
                  <div className="flex justify-between"><span>Eligible Fulfilled Orders:</span><b>{invoice.eligibleOrderCount ?? 0}</b></div>
                  <div className="flex justify-between"><span>Active Per-Order Rate:</span><b>₹{invoice.activeRateInr ?? 20}/order</b></div>
                  <div className="flex justify-between"><span>Monthly Usage Rental Subtotal:</span><b className="text-[#16A34A]">₹{subtotal}</b></div>
                  <div className="flex justify-between"><span>GST (18%):</span><b>₹{gst}</b></div>
                  <div className="flex justify-between border-t border-emerald-200 pt-2.5 text-base"><b>Total Payable:</b><b className="text-[#F97316]">₹{totalPayable}</b></div>
                </div>
              ) : (
                <p className="text-xs text-stone-500">Loading commercial statement...</p>
              )}
            </div>
            <div className="lg:col-span-6 card p-6 space-y-3">
              <h2 className="font-extrabold text-base">💰 Net Settlement vs Legacy Apps</h2>
              <div className="p-4 rounded-2xl bg-stone-50 border space-y-2 text-xs">
                <div className="flex justify-between"><span>Gross Order Sales:</span><b>₹{grossSales}</b></div>
                <div className="flex justify-between"><span>Nom Nom ₹20 Usage Fee + GST:</span><b className="text-rose-600">- ₹{totalPayable}</b></div>
                <div className="flex justify-between text-sm font-extrabold border-t pt-2"><span>Net Restaurant Settlement:</span><span className="text-emerald-700">₹{Math.max(0, Number((grossSales - totalPayable).toFixed(2)))}</span></div>
                <div className="p-2.5 rounded-xl bg-emerald-100 text-emerald-900 font-bold mt-2">
                  🎉 You saved ~₹{Math.max(0, Math.round(grossSales * 0.28 - totalPayable))} compared to 28% legacy commissions!
                </div>
              </div>
            </div>
          </div>
        )}

        {restTab === 'insights' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="card p-6 space-y-3">
              <h2 className="font-extrabold text-base">⭐ Customer Ratings &amp; Reviews ({avgRating} ★)</h2>
              <div className="space-y-2 max-h-64 overflow-auto">
                {ratedOrders.map((o) => (
                  <div key={o.orderId} className="p-3 rounded-xl bg-stone-50 border text-xs">
                    <div className="flex justify-between"><b>{o.itemName || o.dishName}</b><span className="text-amber-600 font-extrabold">★ {o.rating}/5</span></div>
                    <div className="text-stone-600 mt-1">{o.review || 'Great quality & hot delivery!'}</div>
                  </div>
                ))}
                {ratedOrders.length === 0 && <p className="text-xs text-stone-500">No customer reviews yet. Ratings appear here automatically as orders are rated.</p>}
              </div>
            </div>
            <div className="card p-6 space-y-3">
              <h2 className="font-extrabold text-base">🛡️ Kitchen Hygiene &amp; Compliance</h2>
              <div className="space-y-2 text-xs">
                <div className="p-3 rounded-xl bg-stone-50 border flex justify-between"><span>Dietary Shield:</span><b>{outlet.hygieneShield || 'STANDARD'}</b></div>
                <div className="p-3 rounded-xl bg-stone-50 border flex justify-between"><span>Pure Veg Kitchen:</span><b>{outlet.pureVegKitchen ? 'Yes (Verified)' : 'Mixed Kitchen'}</b></div>
                <div className="p-3 rounded-xl bg-stone-50 border flex justify-between"><span>Outlet Status:</span><b>{outlet.status}</b></div>
              </div>
            </div>
          </div>
        )}
      </main>
      {showSupportModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="card max-w-md w-full p-6 space-y-4 relative max-h-[88vh] overflow-y-auto">
            <button onClick={() => setShowSupportModal(false)} className="absolute top-4 right-4 w-8 h-8 rounded-full bg-stone-100 hover:bg-stone-200 text-xs font-bold">✕</button>
            <div>
              <h2 className="text-lg font-extrabold">🎧 Restaurant Partner Support</h2>
              <p className="text-xs text-stone-500">Report rider delay, KDS wave, or ₹20 invoice queries to Ops Admin</p>
            </div>
            <div className="space-y-3 text-xs">
              <select value={supIssue} onChange={(e) => setSupIssue(e.target.value)} className="w-full px-3 py-2 rounded-xl border bg-white font-bold">
                <option value="KDS_DISPATCH">Rider Pickup / Dispatch Delay</option>
                <option value="INVOICE_BILLING">₹20 Usage Fee / Payout Query</option>
                <option value="MENU_SYNC">Menu / Price Parity Issue</option>
              </select>
              <input value={supOrderId} onChange={(e) => setSupOrderId(e.target.value)} placeholder="Order ID or Wave ID (optional)" className="w-full px-3 py-2 rounded-xl border font-semibold" />
              <textarea value={supDesc} onChange={(e) => setSupDesc(e.target.value)} placeholder="Describe your partner issue..." rows={2} className="w-full px-3 py-2 rounded-xl border font-semibold" />
              <button
                onClick={async () => {
                  await api('/v1/support/tickets', 'POST', {
                    orderId: supOrderId.trim() || `outlet_${outletId}`,
                    userId: outletId,
                    issueType: supIssue,
                    description: supDesc.trim() || `${supIssue} from ${outlet.name}`,
                  });
                  setSupDesc('');
                  setSupOrderId('');
                  notify('🎫 Partner Support Ticket Sent to Ops Admin!');
                  load();
                }}
                className="w-full py-2.5 rounded-xl brand-grad text-white font-extrabold"
              >
                Submit Partner Ticket →
              </button>
            </div>
            <div className="space-y-2 pt-2 border-t border-stone-100 text-xs">
              <div className="font-extrabold text-stone-700">Your Support Tickets</div>
              {(state.supportTickets || []).filter((t) => t.userId === outletId).map((t) => (
                <div key={t.ticketId} className="p-2.5 rounded-xl bg-stone-50 border flex justify-between items-center">
                  <div><b>{t.issueType}</b> <div className="text-[11px] text-stone-500">{t.description}</div></div>
                  <span className={`px-2 py-0.5 rounded-full font-bold ${t.status === 'RESOLVED' ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}`}>{t.status}</span>
                </div>
              ))}
              {(state.supportTickets || []).filter((t) => t.userId === outletId).length === 0 && (
                <p className="text-[11px] text-stone-400">No support tickets raised yet.</p>
              )}
            </div>
          </div>
        </div>
      )}
      {kotTicket && (
        <div className="fixed inset-0 z-50 bg-black/55 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 shadow-2xl space-y-4 border border-stone-200">
            <div className="flex justify-between items-center">
              <h3 className="font-black text-base text-stone-900">🖨️ Kitchen Order Ticket</h3>
              <button onClick={() => setKotTicket(null)} className="px-2.5 py-1 rounded-full bg-stone-100 text-xs font-bold">✕</button>
            </div>
            <div className="p-4 rounded-2xl bg-stone-50 border border-dashed border-stone-300 font-mono text-xs space-y-2 text-stone-800">
              <div className="text-center font-black text-sm">NOM NOM KITCHEN KOT</div>
              <div className="text-center font-bold">{kotTicket.outletName}</div>
              <div className="text-center text-[10px] text-stone-500">{kotTicket.outletId} • {kotTicket.dietary}</div>
              <div className="border-t border-dashed border-stone-300 my-1" />
              <div className="flex justify-between"><span><b>KOT #:</b> {kotTicket.kotNo}</span><span><b>Tier:</b> {kotTicket.tier}</span></div>
              <div className="flex justify-between"><span><b>Wave:</b> {kotTicket.waveId}</span><span><b>{kotTicket.status}</b></span></div>
              <div><b>Time:</b> {kotTicket.printedAt}</div>
              <div className="border-t border-dashed border-stone-300 my-1" />
              <div className="flex justify-between font-black text-sm">
                <span>{kotTicket.title}</span>
                <span>{kotTicket.count}x</span>
              </div>
              <div className="border-t border-dashed border-stone-300 my-1" />
              <div className="text-center text-[10px] font-bold text-emerald-700">IoT Thermal Crate SLA: 67.0°C</div>
            </div>
            <div className="flex gap-2">
              <button onClick={() => printKotTicket(kotTicket)} className="flex-1 py-2.5 rounded-xl brand-grad text-white text-xs font-extrabold shadow-sm">🖨️ Print / Save PDF</button>
              <button onClick={() => setKotTicket(null)} className="px-4 py-2.5 rounded-xl bg-stone-100 text-stone-700 text-xs font-bold">Close</button>
            </div>
          </div>
        </div>
      )}

      {/* Operating Hours Modal */}
      {showHoursModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="card max-w-lg w-full p-6 space-y-4 relative max-h-[90vh] overflow-y-auto">
            <button onClick={() => setShowHoursModal(false)} className="absolute top-4 right-4 w-8 h-8 rounded-full bg-stone-100 text-xs font-bold">✕</button>
            <h2 className="text-base font-extrabold">🕐 Operating Hours</h2>
            {operatingStatus && <p className="text-xs text-stone-600">Current local time: <b>{operatingStatus.localTime}</b> • {operatingStatus.timezone} • {operatingStatus.isOpen ? 'Open now' : 'Closed now'}</p>}
            <label className="block text-xs font-bold text-stone-600">Outlet time zone (IANA)
              <input value={hoursTimezone} onChange={(e) => setHoursTimezone(e.target.value)} placeholder="e.g. Europe/Paris" className="w-full mt-1 px-3 py-2 rounded-xl border font-semibold" />
            </label>
            <div className="space-y-2">
              {Object.entries(hoursForm).map(([day, slot]) => (
                <div key={day} className="flex items-center gap-2 text-xs">
                  <span className="w-8 font-extrabold uppercase text-stone-600">{day}</span>
                  {slot ? (
                    <>
                      <input type="time" value={slot.open} onChange={(e) => setHoursForm((current) => ({ ...current, [day]: { ...slot, open: e.target.value } }))} className="px-2 py-1.5 rounded-lg border font-semibold" />
                      <span className="text-stone-400">to</span>
                      <input type="time" value={slot.close} onChange={(e) => setHoursForm((current) => ({ ...current, [day]: { ...slot, close: e.target.value } }))} className="px-2 py-1.5 rounded-lg border font-semibold" />
                      <button type="button" onClick={() => setHoursForm((current) => ({ ...current, [day]: null }))} className="text-rose-700 font-bold">Closed</button>
                    </>
                  ) : (
                    <>
                      <span className="flex-1 text-stone-500">Closed</span>
                      <button type="button" onClick={() => setHoursForm((current) => ({ ...current, [day]: { open: '09:00', close: '22:00' } }))} className="text-emerald-700 font-bold">Set hours</button>
                    </>
                  )}
                </div>
              ))}
            </div>
            <button onClick={saveHours} className="w-full py-2.5 rounded-xl brand-grad text-white font-extrabold text-xs">Save Hours →</button>
          </div>
        </div>
      )}

      {/* Allergen & Nutrition Modal */}
      {showNutriModal && nutriItem && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="card max-w-md w-full p-6 space-y-4 relative">
            <button onClick={() => setShowNutriModal(false)} className="absolute top-4 right-4 w-8 h-8 rounded-full bg-stone-100 text-xs font-bold">✕</button>
            <h2 className="text-base font-extrabold">🥗 Allergens & Nutrition — {nutriItem.name}</h2>
            <div className="grid grid-cols-2 gap-2 text-xs">
              {[['calories', 'Calories (kcal)'], ['protein', 'Protein (g)'], ['carbs', 'Carbs (g)'], ['fat', 'Fat (g)']].map(([k, label]) => (
                <div key={k}>
                  <label className="font-bold text-stone-600">{label}</label>
                  <input type="number" value={nutriForm[k]} onChange={(e) => setNutriForm({ ...nutriForm, [k]: e.target.value })} className="w-full mt-1 px-2.5 py-1.5 rounded-lg border font-semibold" />
                </div>
              ))}
            </div>
            <div>
              <label className="text-xs font-bold text-stone-600">Allergens</label>
              <div className="flex flex-wrap gap-2 mt-1">
                {['GLUTEN', 'DAIRY', 'NUTS', 'SOY', 'EGGS'].map((a) => (
                  <label key={a} className="flex items-center gap-1 text-xs font-semibold cursor-pointer">
                    <input type="checkbox" checked={nutriForm.allergens.includes(a)} onChange={(e) => setNutriForm({ ...nutriForm, allergens: e.target.checked ? [...nutriForm.allergens, a] : nutriForm.allergens.filter((x) => x !== a) })} />
                    {a}
                  </label>
                ))}
              </div>
            </div>
            <button onClick={saveNutrition} className="w-full py-2.5 rounded-xl brand-grad text-white font-extrabold text-xs">Save Nutrition →</button>
          </div>
        </div>
      )}

      {toast && <div role="status" aria-live="polite" className="fixed bottom-6 right-6 z-50 px-4 py-2.5 rounded-xl bg-stone-900 text-white font-bold text-xs shadow-xl">{toast}</div>}
    </div>
  );
}
