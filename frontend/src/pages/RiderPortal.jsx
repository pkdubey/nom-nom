import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, DISH_IMAGES } from '../api/client.js';
import { useLiveLocation } from '../hooks/useLiveLocation.js';

export default function RiderPortal() {
  const [riderId, setRiderId] = useState(localStorage.getItem('nn_rider_id') || '');
  const [phoneInput, setPhoneInput] = useState('9876543210');
  const [otpInput, setOtpInput] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [authError, setAuthError] = useState('');
  const [authTab, setAuthTab] = useState('login'); // 'login' | 'register'
  const [regStep, setRegStep] = useState(1);
  const [regForm, setRegForm] = useState({ name: '', phone: '', vehicleType: 'EV Scooter', licenseNo: '', upiId: '' });
  const [regError, setRegError] = useState('');
  const [state, setState] = useState({ routes: [], riders: [], orders: [], supportTickets: [] });
  const [showSupportModal, setShowSupportModal] = useState(false);
  const [supIssue, setSupIssue] = useState('ROUTE_ISSUE');
  const [supOrderId, setSupOrderId] = useState('');
  const [supDesc, setSupDesc] = useState('');
  const [lockerOtpInput, setLockerOtpInput] = useState('');
  const [dutyStatus, setDutyStatus] = useState('ON_DUTY');
  const [riderTab, setRiderTab] = useState('deliveries'); // 'deliveries' | 'earnings' | 'incentives' | 'profile'
  const [upiInput, setUpiInput] = useState('ravi@okaxis');
  const [payoutHistory, setPayoutHistory] = useState([]);
  const { address: liveAddress, detecting: detectingLoc, detectLocation } = useLiveLocation();
  const [toast, setToast] = useState('');

  const notify = (m) => {
    setToast(m);
    setTimeout(() => setToast(''), 3200);
  };

  const [carbonData, setCarbonData] = useState(null);
  const load = async () => setState(await api('/v1/state'));
  const loadCarbon = async () => { if (!riderId) return; const c = await api(`/v1/riders/${riderId}/carbon-footprint`).catch(() => null); setCarbonData(c); };
  useEffect(() => { load(); if (riderId) loadCarbon(); }, [riderId]);

  const sendRiderOtp = async () => {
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

  const verifyRiderOtp = async () => {
    setAuthError('');
    try {
      const res = await api('/v1/rider/auth/otp/verify', 'POST', { phone: phoneInput, otp: otpInput });
      if (res.needsOnboarding) {
        setRegForm((f) => ({ ...f, phone: res.phone }));
        setAuthTab('register');
        setRegStep(1);
        notify('New number detected! Complete quick 3-step KYC to start earning.');
        return;
      }
      localStorage.setItem('nn_rider_id', res.rider.riderId);
      setRiderId(res.rider.riderId);
      notify(`Welcome back, ${res.rider.name}!`);
    } catch (e) {
      setAuthError(e.message);
    }
  };

  const logout = () => {
    localStorage.removeItem('nn_rider_id');
    setRiderId('');
    setOtpSent(false);
    setOtpInput('');
  };

  const completeRiderRegistration = async () => {
    setRegError('');
    try {
      const r = await api('/v1/rider/register', 'POST', { ...regForm, zone: liveAddress });
      localStorage.setItem('nn_rider_id', r.riderId);
      setRiderId(r.riderId);
      notify(`🎉 Welcome ${r.name}! You are ON DUTY.`);
    } catch (e) {
      setRegError(e.message);
    }
  };

  if (!riderId) {
    return (
      <div className="min-h-screen relative overflow-hidden flex flex-col justify-between p-4 md:p-8 bg-stone-950">
        <video
          src="https://videos.pexels.com/video-files/2620043/2620043-uhd_2560_1440_25fps.mp4"
          poster={DISH_IMAGES.itm_paneer_biryani}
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
              <span className="ml-2 px-2 py-0.5 rounded-full bg-white/15 border border-white/25 text-[10px] font-extrabold text-emerald-300 uppercase">Delivery Fleet</span>
            </div>
          </div>
          {carbonData && (
            <div className="card p-4 border border-emerald-200 bg-emerald-50/70 text-xs">
              <div className="font-extrabold text-emerald-900">{carbonData.badge} Delivery Impact</div>
              <div className="text-emerald-800 mt-1">Estimated CO₂ saved: <b>{carbonData.co2SavedKg} kg</b> • Completed deliveries: {carbonData.completedDeliveries}</div>
            </div>
          )}
          <div className="flex items-center gap-2 text-xs font-bold text-white">
            <button type="button" onClick={detectLocation} className="px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/20 flex items-center gap-1.5">
              <span>📍 {liveAddress}</span>
              <span className="text-emerald-300 underline">GPS</span>
            </button>
            <Link to="/" className="px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/20">Customer App</Link>
            <Link to="/restaurant" className="px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/20">Restaurant Partner →</Link>
          </div>
        </div>

        {/* Main Creative Food-Delivery Split Stage */}
        <div className="relative z-10 w-full max-w-6xl mx-auto my-6 grid lg:grid-cols-12 gap-8 items-center">
          {/* Left Editorial Food Fleet Hero */}
          <div className="lg:col-span-6 text-white space-y-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-500/20 backdrop-blur-md border border-emerald-400/35 text-[11px] font-extrabold uppercase tracking-wider text-emerald-200">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
              Single-Hub Meal Waves • Zero Elevator Wait
            </div>

            <h1 className="text-4xl md:text-5xl font-black tracking-tight leading-[1.08] drop-shadow-lg">
              Deliver hot waves.{' '}
              <span className="bg-gradient-to-r from-emerald-300 via-teal-200 to-amber-200 bg-clip-text text-transparent">
                Earn up to ₹35,000/mo.
              </span>
            </h1>

            <p className="text-sm md:text-base text-white/85 max-w-lg leading-relaxed">
              Drop batched orders at society Gate Hubs &amp; tech parks with 2.4x higher hourly earnings, IoT thermal crates, and instant UPI payouts.
            </p>

            {/* Floating Dish + Fleet Strip */}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <div className="flex -space-x-3">
                <img src={DISH_IMAGES.itm_biryani} alt="Biryani" className="w-12 h-12 rounded-full object-cover ring-2 ring-emerald-400 shadow-lg" />
                <img src={DISH_IMAGES.itm_paneer_biryani} alt="Paneer" className="w-12 h-12 rounded-full object-cover ring-2 ring-white/80 shadow-lg" />
                <img src={DISH_IMAGES.itm_butter_chicken} alt="Butter Chicken" className="w-12 h-12 rounded-full object-cover ring-2 ring-amber-300 shadow-lg" />
                <img src={DISH_IMAGES.itm_fries} alt="Fries" className="w-12 h-12 rounded-full object-cover ring-2 ring-white/80 shadow-lg" />
              </div>
              <div className="text-xs">
                <div className="font-extrabold text-white">2.4x Orders Per Trip</div>
                <div className="text-emerald-300 font-semibold">₹0 joining fee + accidental insurance</div>
              </div>
            </div>

            {/* Live Wave Drop Route Preview */}
            <div className="max-w-lg rounded-2xl bg-white/10 backdrop-blur-xl border border-white/20 p-3.5 shadow-2xl flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <img src={DISH_IMAGES.itm_paneer_biryani} alt="Wave Crate" className="w-12 h-12 rounded-xl object-cover ring-1 ring-white/30" />
                <div>
                  <div className="text-xs font-extrabold text-white">Gate Hub Wave • 3 Orders, 1 Stop</div>
                  <div className="text-[11px] text-emerald-300 font-bold">66.8°C Thermal Crate • Zero Elevator Wait</div>
                </div>
              </div>
              <span className="px-2.5 py-1 rounded-xl bg-emerald-500 text-white text-[10px] font-extrabold shrink-0">⚡ +₹135 UPI</span>
            </div>

            <div className="grid grid-cols-3 gap-2.5 max-w-lg pt-1">
              <div className="p-3 rounded-2xl bg-white/10 backdrop-blur-md border border-white/15">
                <div className="text-lg font-black text-emerald-300">₹35K+</div>
                <div className="text-[11px] font-bold text-white/80">Monthly Avg</div>
              </div>
              <div className="p-3 rounded-2xl bg-white/10 backdrop-blur-md border border-white/15">
                <div className="text-lg font-black text-amber-300">66°C</div>
                <div className="text-[11px] font-bold text-white/80">IoT Crate</div>
              </div>
              <div className="p-3 rounded-2xl bg-white/10 backdrop-blur-md border border-white/15">
                <div className="text-lg font-black text-teal-300">Instant</div>
                <div className="text-[11px] font-bold text-white/80">UPI Shift Pay</div>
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
                  <h2 className="text-xl font-black text-stone-900">Delivery Partner Login</h2>
                  <p className="text-xs text-stone-500">Sign in with your registered mobile number &amp; OTP</p>
                </div>
                <span className="px-3 py-1.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-extrabold">🛵 Fleet</span>
              </div>

              <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-stone-100">
                <button onClick={() => setAuthTab('login')} className={`py-2.5 rounded-lg text-xs font-extrabold transition ${authTab === 'login' ? 'bg-white shadow text-stone-950' : 'text-stone-500'}`}>Partner Sign In</button>
                <button onClick={() => { setAuthTab('register'); setRegStep(1); }} className={`py-2.5 rounded-lg text-xs font-extrabold transition ${authTab === 'register' ? 'brand-grad text-white shadow' : 'text-stone-500'}`}>Join as Delivery Partner</button>
              </div>

              {authTab === 'login' ? (
                <div className="space-y-4">
                  {authError && <div className="p-2.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-bold">{authError}</div>}
                  <div>
                    <label className="text-xs font-bold text-stone-600">Mobile Number</label>
                    <div className="mt-1 flex items-center rounded-xl border border-stone-200 bg-stone-50 overflow-hidden focus-within:ring-2 focus-within:ring-orange-400">
                      <span className="px-3 py-2.5 text-xs font-extrabold text-stone-600 border-r border-stone-200 bg-stone-100">+91</span>
                      <input
                        value={phoneInput}
                        onChange={(e) => setPhoneInput(e.target.value.replace(/\D/g, '').slice(0, 10))}
                        placeholder="Enter 10-digit mobile number"
                        maxLength={10}
                        className="w-full px-3.5 py-2.5 bg-transparent text-sm font-semibold outline-none"
                      />
                    </div>
                  </div>

                  {otpSent && (
                    <div>
                      <div className="flex justify-between items-center">
                        <label className="text-xs font-bold text-stone-600">Enter 4-Digit OTP</label>
                        <button type="button" onClick={sendRiderOtp} className="text-[11px] font-bold text-[#F97316] hover:underline">Resend OTP</button>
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
                    <button onClick={sendRiderOtp} className="w-full py-3 rounded-xl brand-grad text-white font-extrabold text-sm shadow-lg">Send OTP →</button>
                  ) : (
                    <button onClick={verifyRiderOtp} className="w-full py-3 rounded-xl brand-grad text-white font-extrabold text-sm shadow-lg">Verify OTP &amp; Go Online →</button>
                  )}

                  <p className="text-[11px] text-stone-400 text-center">
                    Demo Partner Mobile: <b className="text-stone-600">9876543210</b> • New numbers auto-redirect to 3-step KYC
                  </p>
                </div>
              ) : (
            <div className="space-y-4">
              <div className="flex justify-between text-[11px] font-extrabold text-stone-400">
                <span className={regStep >= 1 ? 'text-[#F97316]' : ''}>1. Personal &amp; Zone</span>
                <span className={regStep >= 2 ? 'text-[#F97316]' : ''}>2. Vehicle &amp; KYC</span>
                <span className={regStep >= 3 ? 'text-[#16A34A]' : ''}>3. UPI Payout</span>
              </div>
              {regError && <div className="p-2.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-bold">{regError}</div>}

              {regStep === 1 && (
                <div className="space-y-3">
                  <input value={regForm.name} onChange={(e) => setRegForm({ ...regForm, name: e.target.value })} placeholder="Full Name" className="w-full px-3.5 py-2.5 rounded-xl border text-xs font-semibold" />
                  <input value={regForm.phone} onChange={(e) => setRegForm({ ...regForm, phone: e.target.value })} placeholder="10-Digit Mobile Number" maxLength={10} className="w-full px-3.5 py-2.5 rounded-xl border text-xs font-semibold" />
                  <div className="p-2.5 rounded-xl bg-orange-50 border border-orange-200 text-xs font-semibold text-stone-700 flex justify-between items-center">
                    <span>📍 {detectingLoc ? 'Detecting GPS...' : liveAddress}</span>
                    <button type="button" onClick={detectLocation} className="text-[#F97316] font-extrabold underline">Refresh GPS</button>
                  </div>
                  <button onClick={() => setRegStep(2)} className="w-full py-2.5 rounded-xl brand-grad text-white font-extrabold text-xs">Next: Vehicle &amp; KYC →</button>
                </div>
              )}

              {regStep === 2 && (
                <div className="space-y-3">
                  <select value={regForm.vehicleType} onChange={(e) => setRegForm({ ...regForm, vehicleType: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl border text-xs font-semibold">
                    <option value="EV Scooter">EV Scooter (Zero Fuel Cost)</option>
                    <option value="Petrol Bike">Petrol Motorcycle / Scooter</option>
                    <option value="E-Cycle">E-Cycle (Short Hub Drops)</option>
                  </select>
                  <input value={regForm.licenseNo} onChange={(e) => setRegForm({ ...regForm, licenseNo: e.target.value })} placeholder="Driving License / Aadhaar Last 4" className="w-full px-3.5 py-2.5 rounded-xl border text-xs font-semibold" />
                  <div className="flex gap-2">
                    <button onClick={() => setRegStep(1)} className="px-4 py-2.5 rounded-xl border text-xs font-bold">← Back</button>
                    <button onClick={() => setRegStep(3)} className="flex-1 py-2.5 rounded-xl brand-grad text-white font-extrabold text-xs">Next: UPI Payout →</button>
                  </div>
                </div>
              )}

              {regStep === 3 && (
                <div className="space-y-3">
                  <input value={regForm.upiId} onChange={(e) => setRegForm({ ...regForm, upiId: e.target.value })} placeholder="Instant Payout UPI ID (e.g. name@okaxis)" className="w-full px-3.5 py-2.5 rounded-xl border text-xs font-semibold" />
                  <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 font-semibold">Includes IoT Thermal Crate + Instant UPI Withdrawals</div>
                  <div className="flex gap-2">
                    <button onClick={() => setRegStep(2)} className="px-4 py-2.5 rounded-xl border text-xs font-bold">← Back</button>
                    <button onClick={completeRiderRegistration} className="flex-1 py-2.5 rounded-xl brand-grad text-white font-extrabold text-xs">Complete Registration &amp; Go Online →</button>
                  </div>
                </div>
              )}
            </div>
          )}
            </div>

            <div className="flex justify-between text-xs text-stone-500 pt-4 border-t border-stone-100">
              <Link to="/" className="hover:underline">← Customer App</Link>
              <Link to="/restaurant" className="hover:underline">Restaurant Partner →</Link>
            </div>
            </div>
          </div>
        </div>
        {toast && <div className="fixed bottom-6 right-6 z-50 px-5 py-3 rounded-2xl bg-stone-900 text-white font-bold text-xs shadow-2xl">{toast}</div>}
        <div className="relative z-10 w-full max-w-6xl mx-auto text-center text-[11px] text-white/65 font-semibold">
          Nom Nom Hyperlocal Food Commerce • Zero-Wait Gate Hub Delivery Fleet
        </div>
      </div>
    );
  }

  const temp = state.routes?.[0]?.crateTempCelsius ?? 66.2;
  const currentRider = (state.riders || []).find((r) => r.riderId === riderId) || { riderId, name: 'Partner', phone: '9876543210', vehicleType: 'EV Scooter', licenseNo: 'DL-VERIFIED', kycStatus: 'VERIFIED', upiId: 'ravi@okaxis' };
  const allOrders = state.orders || [];
  const fulfilledCount = allOrders.filter((o) => o.status === 'FULFILLED').length;
  const basePay = 645 + (state.routes || []).length * 20;
  const hubBonus = fulfilledCount * 15;
  const totalEarnable = basePay + hubBonus;

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF7F2]">
      <header className="glass border-b border-[#F1EDE8] px-4 md:px-6 py-3 flex flex-wrap justify-between items-center gap-3 sticky top-0 z-20">
        <div className="flex items-center gap-3">
          <img src="/images/nomnom_logo.png" alt="Nom Nom" className="w-10 h-10 object-contain" />
          <div>
            <div className="flex items-center gap-2">
              <span className="font-extrabold text-sm">{currentRider.name} • NOM NOM RIDER</span>
              <span className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${dutyStatus === 'ON_DUTY' ? 'bg-emerald-100 text-[#16A34A]' : 'bg-stone-200 text-stone-600'}`}>
                {dutyStatus === 'ON_DUTY' ? '● ON DUTY' : '○ OFFLINE'}
              </span>
            </div>
            <div className="text-[11px] text-stone-500">{riderId} • {currentRider.vehicleType || 'EV Scooter'} • <button onClick={detectLocation} className="hover:text-[#F97316] font-semibold">📍 {detectingLoc ? 'Detecting GPS...' : liveAddress}</button></div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={async () => {
              const next = dutyStatus === 'ON_DUTY' ? 'OFFLINE' : 'ON_DUTY';
              await api('/v1/rider/duty', 'POST', { riderId, status: next });
              setDutyStatus(next);
              notify(`Status: ${next}`);
            }}
            className={`px-3 py-1.5 rounded-xl text-xs font-extrabold border ${dutyStatus === 'ON_DUTY' ? 'bg-emerald-50 text-[#16A34A] border-emerald-200' : 'bg-stone-100 text-stone-600 border-stone-300'}`}
          >
            {dutyStatus === 'ON_DUTY' ? '● ON DUTY' : '○ GO ONLINE'}
          </button>
          <button onClick={() => setShowSupportModal(true)} className="px-3 py-1.5 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200 text-xs font-bold">🆘 Support</button>
          <button onClick={logout} className="px-3 py-1.5 rounded-xl bg-red-50 text-red-600 text-xs font-bold">🚪 Logout</button>
        </div>
      </header>

      {/* Swiggy/Zomato Partner Navigation Tabs */}
      <div className="bg-white border-b border-stone-200 px-4 md:px-6">
        <div className="max-w-6xl mx-auto flex gap-2 overflow-x-auto py-2.5">
          {[
            { id: 'deliveries', label: `🛵 Live Deliveries (${(state.routes || []).length})` },
            { id: 'earnings', label: `💰 Earnings & UPI (₹${totalEarnable})` },
            { id: 'incentives', label: '🏆 Incentives & SLA' },
            { id: 'profile', label: '🪪 Profile & KYC' },
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => setRiderTab(t.id)}
              className={`px-4 py-2 rounded-xl text-xs font-extrabold whitespace-nowrap transition ${riderTab === t.id ? 'brand-grad text-white shadow-sm' : 'bg-stone-100 text-stone-600 hover:bg-stone-200'}`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      <main className="max-w-6xl w-full mx-auto p-4 md:p-6 space-y-6">
        {dutyStatus === 'OFFLINE' && (
          <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 flex flex-wrap justify-between items-center gap-3">
            <div className="text-xs font-bold text-amber-900">You are currently OFFLINE. Go Online to receive high-density Meal Wave routes &amp; peak surge bonuses.</div>
            <button
              onClick={async () => {
                await api('/v1/rider/duty', 'POST', { riderId, status: 'ON_DUTY' });
                setDutyStatus('ON_DUTY');
                notify('You are now ON DUTY!');
              }}
              className="px-4 py-2 rounded-xl brand-grad text-white text-xs font-extrabold"
            >
              Go Online Now →
            </button>
          </div>
        )}

        {riderTab === 'deliveries' && (
          <>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="card p-5"><div className="text-xs text-stone-500 font-semibold">Active Routes</div><div className="text-3xl font-extrabold text-[#F97316] mt-1">{(state.routes || []).length}</div><div className="text-[11px] text-stone-400 mt-1">High-density corridor drops</div></div>
              <div className="card p-5 space-y-2">
                <div className="flex justify-between items-center"><span className="text-xs text-stone-500 font-semibold">IoT Thermal Crate</span><span className="text-[10px] font-bold text-emerald-700">Min Safe: 55°C</span></div>
                <div className={`text-3xl font-extrabold ${temp < 55 ? 'text-red-600' : 'text-[#16A34A]'}`}>{temp}°C</div>
                <div className="w-full h-2 rounded-full bg-stone-100 overflow-hidden"><div className={`h-full ${temp < 55 ? 'bg-red-500' : 'bg-[#16A34A]'}`} style={{ width: `${Math.min(100, temp)}%` }} /></div>
              </div>
              <div className="card p-5 flex justify-between items-center gap-3">
                <div>
                  <div className="text-xs text-stone-500 font-semibold">Today's Payout</div>
                  <div className="text-3xl font-extrabold text-amber-600 mt-1">₹{totalEarnable}</div>
                  <div className="text-[11px] text-stone-400 mt-1">Base ₹{basePay} + Hub Bonus ₹{hubBonus}</div>
                </div>
                <button onClick={() => setRiderTab('earnings')} className="px-3.5 py-2 rounded-xl brand-grad text-white text-xs font-extrabold shadow-sm shrink-0">Withdraw UPI</button>
              </div>
            </div>

            <div className="card p-6 space-y-4">
              <div className="flex flex-wrap justify-between items-center gap-3">
                <div>
                  <h2 className="font-extrabold text-base">🛵 Assigned Corridor &amp; Hub-Drop Routes</h2>
                  <p className="text-xs text-stone-500">Follow Pickup → Gate Hub → PoD OTP flow for each batch</p>
                </div>
                <input value={lockerOtpInput} onChange={(e) => setLockerOtpInput(e.target.value)} placeholder="6-Digit Locker OTP (optional)..." className="w-60 px-3.5 py-2 rounded-xl bg-stone-50 border border-stone-200 text-xs font-semibold" />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {(state.routes || []).map((r) => {
                  const stage = r.status || 'ASSIGNED';
                  const progressStages = ['ASSIGNED', 'PICKED_UP', 'AT_HUB'];
                  const currentProgress = stage === 'DELIVERED' ? progressStages.length : progressStages.indexOf(stage);
                  return (
                    <div key={r.routeId} className="p-5 rounded-2xl bg-stone-50 border border-stone-200 space-y-3">
                      <div className="flex justify-between items-center">
                        <b className="text-sm">Route {r.routeId} ({r.mode})</b>
                        <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${r.thermalAlert ? 'bg-red-100 text-red-700' : 'bg-emerald-100 text-[#16A34A]'}`}>🌡️ {r.crateTempCelsius}°C</span>
                      </div>
                      <div className="text-xs text-stone-500">Thermal Cap: {r.maxThermalDecayMin}m • Stops: {(r.stops || []).length} • Tamper QR Active</div>

                      {/* Step-by-step Rider Delivery Progress */}
                      <div className="grid grid-cols-3 gap-1.5 text-[10px] font-bold">
                        {progressStages.map((st, idx) => {
                          return (
                            <button
                              key={st}
                              disabled={currentProgress < 0 || currentProgress === progressStages.length || idx > currentProgress + 1 || idx < currentProgress}
                              onClick={async () => {
                                try {
                                  await api(`/v1/rider/routes/${r.routeId}/progress`, 'POST', { riderId, status: st });
                                  await load();
                                  notify(`Route ${r.routeId}: ${st.replace('_', ' ')}`);
                                } catch (e) {
                                  notify(`Could not update route: ${e.message}`);
                                }
                              }}
                              className={`py-1.5 rounded-lg border text-center disabled:cursor-not-allowed ${idx <= currentProgress ? 'bg-emerald-600 text-white border-emerald-600' : 'bg-white text-stone-500 border-stone-200'}`}
                            >
                              {idx === 0 ? '1. Assigned' : idx === 1 ? '2. Picked Up' : '3. At Gate Hub'}
                            </button>
                          );
                        })}
                      </div>

                      <div className="flex flex-wrap gap-2">
                        {(r.stops || []).flatMap((s) => (s.orderIds || []).map((oid) => {
                          const ord = allOrders.find((o) => o.orderId === oid);
                          return (
                            <div key={oid} className="flex items-center gap-1.5">
                            <button
                              onClick={async () => {
                                await api(`/v1/orders/${oid}/verify-pod`, 'POST', lockerOtpInput ? { lockerOtp: lockerOtpInput } : { qrSeal: `QR_${oid}` });
                                notify(`PoD Verified (${oid}) & ₹20 Metered!`);
                                load();
                              }}
                              className="px-3 py-1.5 rounded-xl brand-grad text-white text-xs font-bold shadow-sm"
                            >
                              ✓ Verify PoD ({oid.slice(0, 10)}) {ord?.status === 'FULFILLED' ? '✅' : ''}
                            </button>
                            {ord && <span className="px-2 py-0.5 rounded-full bg-stone-100 text-stone-600 text-[10px] font-bold">{ord.dropMode === 'HUB_DROP' ? '⚡ Hub' : '🛵 Door'}</span>}
                          </div>
                          );
                        }))}
                        <button
                          onClick={async () => {
                            const out = await api('/v1/iot/thermal-reading', 'POST', { routeId: r.routeId, tempCelsius: 51.2 });
                            notify(`⚠️ Crate 51.2°C (<55°C): ${out.autoRefundedOrders?.length || 0} order(s) auto-refunded!`);
                            load();
                          }}
                          className="px-3 py-1.5 rounded-xl bg-red-50 text-red-700 border border-red-200 text-xs font-bold"
                        >
                          🌡️ Simulate &lt;55°C Auto-Refund
                        </button>
                      </div>
                    </div>
                  );
                })}
                {(state.routes || []).length === 0 && (
                  <p className="text-xs text-stone-500">No routes dispatched yet. Mark a wave Ready in <Link to="/restaurant" className="text-[#F97316] font-bold underline">Restaurant KDS</Link>.</p>
                )}
              </div>
            </div>
          </>
        )}

        {riderTab === 'earnings' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-6 card p-6 space-y-4">
              <h2 className="font-extrabold text-base">💰 Earnings Breakdown &amp; Instant UPI</h2>
              <div className="p-4 rounded-2xl bg-gradient-to-br from-emerald-50 to-orange-50/40 border border-emerald-200 space-y-2.5 text-sm">
                <div className="flex justify-between"><span>Base Corridor Pay:</span><b>₹{basePay}</b></div>
                <div className="flex justify-between"><span>Gate Hub Density Bonus ({fulfilledCount} drops):</span><b className="text-[#16A34A]">+ ₹{hubBonus}</b></div>
                <div className="flex justify-between"><span>Peak Surge Multiplier:</span><b>1.2x Active</b></div>
                <div className="flex justify-between border-t border-emerald-200 pt-2.5 text-base"><b>Withdrawable Balance:</b><b className="text-[#F97316]">₹{totalEarnable}</b></div>
              </div>
              <div className="flex gap-2">
                <input value={upiInput} onChange={(e) => setUpiInput(e.target.value)} placeholder="UPI ID (e.g. ravi@okaxis)" className="flex-1 px-3.5 py-2.5 rounded-xl border text-xs font-semibold" />
                <button
                  onClick={async () => {
                    const res = await api('/v1/rider/payout', 'POST', { riderId, amountInr: totalEarnable, upiId: upiInput || 'ravi@okaxis' });
                    setPayoutHistory([{ id: `pay_${Date.now()}`, amount: totalEarnable, upiId: res.upiId, ts: new Date().toLocaleTimeString() }, ...payoutHistory]);
                    notify(`💸 ₹${totalEarnable} settled instantly to ${res.upiId}!`);
                  }}
                  className="px-4 py-2.5 rounded-xl brand-grad text-white text-xs font-extrabold shadow"
                >
                  Withdraw Instant UPI →
                </button>
              </div>
            </div>

            <div className="lg:col-span-6 card p-6 space-y-3">
              <h2 className="font-extrabold text-base">🧾 Settlement History</h2>
              <div className="space-y-2 max-h-64 overflow-auto">
                {payoutHistory.map((p) => (
                  <div key={p.id} className="p-3 rounded-xl bg-stone-50 border border-stone-200 flex justify-between items-center text-xs">
                    <div><b>₹{p.amount}</b> → {p.upiId} <div className="text-stone-400">{p.ts}</div></div>
                    <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-[#16A34A] font-bold">SETTLED</span>
                  </div>
                ))}
                {payoutHistory.length === 0 && <p className="text-xs text-stone-500">No withdrawals yet this session. Tap Withdraw Instant UPI to settle.</p>}
              </div>
            </div>
          </div>
        )}

        {riderTab === 'incentives' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {carbonData && (
              <div className="card p-5 col-span-full space-y-2">
                <h2 className="font-extrabold text-base">🌱 Your Eco Impact</h2>
                <div className="flex flex-wrap gap-3 text-xs">
                  <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200"><div className="font-extrabold text-emerald-800">{carbonData.badge}</div><div className="text-emerald-700 mt-0.5">CO₂ Saved: <b>{carbonData.co2SavedKg} kg</b></div></div>
                  <div className="p-3 rounded-xl bg-sky-50 border border-sky-200"><div className="font-extrabold text-sky-800">Hub Drops</div><div className="text-sky-700 mt-0.5"><b>{carbonData.hubDropOrders}</b> eco deliveries</div></div>
                  <div className="p-3 rounded-xl bg-teal-50 border border-teal-200"><div className="font-extrabold text-teal-800">Trees Equivalent</div><div className="text-teal-700 mt-0.5"><b>{carbonData.treesEquivalent}</b> trees/yr</div></div>
                </div>
              </div>
            )}
            <div className="card p-6 space-y-4">
              <h2 className="font-extrabold text-base">🏆 Daily Drop Target Bonus</h2>
              <div className="p-4 rounded-2xl bg-orange-50 border border-orange-200 space-y-2">
                <div className="flex justify-between text-xs font-bold"><span>Today's Fulfilled Drops</span><span>{fulfilledCount} / 10 Drops</span></div>
                <div className="w-full h-3 rounded-full bg-white overflow-hidden border border-orange-200">
                  <div className="h-full brand-grad" style={{ width: `${Math.min(100, (fulfilledCount / 10) * 100)}%` }} />
                </div>
                <p className="text-xs text-stone-600">Complete 10 drops today to unlock <b>₹250 Extra Milestone Bonus</b>!</p>
              </div>
            </div>
            <div className="card p-6 space-y-3">
              <h2 className="font-extrabold text-base">📊 Partner SLA &amp; Ratings</h2>
              <div className="grid grid-cols-3 gap-3 text-center">
                <div className="p-3 rounded-xl bg-stone-50 border"><div className="text-xl font-extrabold text-emerald-600">98.4%</div><div className="text-[11px] text-stone-500">On-Time SLA</div></div>
                <div className="p-3 rounded-xl bg-stone-50 border"><div className="text-xl font-extrabold text-amber-500">4.9 ★</div><div className="text-[11px] text-stone-500">Customer Rating</div></div>
                <div className="p-3 rounded-xl bg-stone-50 border"><div className="text-xl font-extrabold text-[#F97316]">100%</div><div className="text-[11px] text-stone-500">&gt;55°C Thermal</div></div>
              </div>
            </div>
          </div>
        )}

        {riderTab === 'profile' && (
          <div className="card p-6 max-w-2xl space-y-4">
            <div className="flex justify-between items-center">
              <h2 className="font-extrabold text-base">🪪 Partner Profile &amp; KYC</h2>
              <span className={`px-3 py-1 rounded-full text-xs font-extrabold ${currentRider.kycStatus === 'VERIFIED' ? 'bg-emerald-100 text-[#16A34A]' : 'bg-red-100 text-red-700'}`}>{currentRider.kycStatus || 'VERIFIED'}</span>
            </div>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="p-3 rounded-xl bg-stone-50 border"><b>Partner ID:</b><div className="text-stone-600 mt-0.5">{currentRider.riderId}</div></div>
              <div className="p-3 rounded-xl bg-stone-50 border"><b>Name:</b><div className="text-stone-600 mt-0.5">{currentRider.name}</div></div>
              <div className="p-3 rounded-xl bg-stone-50 border"><b>Vehicle:</b><div className="text-stone-600 mt-0.5">{currentRider.vehicleType || 'EV Scooter'}</div></div>
              <div className="p-3 rounded-xl bg-stone-50 border"><b>License / KYC:</b><div className="text-stone-600 mt-0.5">{currentRider.licenseNo || 'DL-VERIFIED'}</div></div>
              <div className="p-3 rounded-xl bg-stone-50 border col-span-2"><b>Active Zone:</b><div className="text-stone-600 mt-0.5">📍 {liveAddress}</div></div>
            </div>
          </div>
        )}
      </main>
      {showSupportModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="card max-w-md w-full p-6 space-y-4 relative max-h-[88vh] overflow-y-auto">
            <button onClick={() => setShowSupportModal(false)} className="absolute top-4 right-4 w-8 h-8 rounded-full bg-stone-100 hover:bg-stone-200 text-xs font-bold">✕</button>
            <div>
              <h2 className="text-lg font-extrabold">🆘 Rider Support &amp; SOS Desk</h2>
              <p className="text-xs text-stone-500">Raise a delivery, thermal crate, payout, or SOS ticket directly to Ops Admin</p>
            </div>
            <div className="space-y-3 text-xs">
              <select value={supIssue} onChange={(e) => setSupIssue(e.target.value)} className="w-full px-3 py-2 rounded-xl border bg-white font-bold">
                <option value="ROUTE_ISSUE">Route / Customer Unavailable</option>
                <option value="THERMAL_CRATE">IoT Thermal Crate Alert (&lt;55°C)</option>
                <option value="PAYOUT_UPI">UPI Payout / Earnings Query</option>
                <option value="SOS_EMERGENCY">SOS / Vehicle Breakdown</option>
              </select>
              <input value={supOrderId} onChange={(e) => setSupOrderId(e.target.value)} placeholder="Order ID or Route ID (optional)" className="w-full px-3 py-2 rounded-xl border font-semibold" />
              <textarea value={supDesc} onChange={(e) => setSupDesc(e.target.value)} placeholder="Describe the issue..." rows={2} className="w-full px-3 py-2 rounded-xl border font-semibold" />
              <button
                onClick={async () => {
                  await api('/v1/support/tickets', 'POST', {
                    orderId: supOrderId.trim() || `rider_${riderId}`,
                    userId: riderId,
                    issueType: supIssue,
                    description: supDesc.trim() || `${supIssue} reported by ${currentRider.name}`,
                  });
                  setSupDesc('');
                  setSupOrderId('');
                  notify('🎫 Rider Support Ticket Sent to Ops Admin!');
                  load();
                }}
                className="w-full py-2.5 rounded-xl brand-grad text-white font-extrabold"
              >
                Submit Support Ticket →
              </button>
            </div>
            <div className="space-y-2 pt-2 border-t border-stone-100 text-xs">
              <div className="font-extrabold text-stone-700">Your Support Tickets</div>
              {(state.supportTickets || []).filter((t) => t.userId === riderId).map((t) => (
                <div key={t.ticketId} className="p-2.5 rounded-xl bg-stone-50 border flex justify-between items-center">
                  <div><b>{t.issueType}</b> <div className="text-[11px] text-stone-500">{t.description}</div></div>
                  <span className={`px-2 py-0.5 rounded-full font-bold ${t.status === 'RESOLVED' ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}`}>{t.status}</span>
                </div>
              ))}
              {(state.supportTickets || []).filter((t) => t.userId === riderId).length === 0 && (
                <p className="text-[11px] text-stone-400">No support tickets raised yet.</p>
              )}
            </div>
          </div>
        </div>
      )}
      {toast && <div role="status" aria-live="polite" className="fixed bottom-6 right-6 z-50 px-4 py-2.5 rounded-xl bg-stone-900 text-white font-bold text-xs shadow-xl">{toast}</div>}
    </div>
  );
}
