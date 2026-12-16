import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, DISH_IMAGES, DEFAULT_DISH_IMG } from '../api/client.js';
import { useLiveLocation } from '../hooks/useLiveLocation.js';
import SiteFooter from '../components/SiteFooter.jsx';

export default function MobilePreview() {
  const [dishes, setDishes] = useState([]);
  const [wave, setWave] = useState(null);
  const [routes, setRoutes] = useState([]);
  const { address: liveAddress } = useLiveLocation();
  const [toast, setToast] = useState('');

  const notify = (m) => {
    setToast(m);
    setTimeout(() => setToast(''), 3000);
  };

  const load = async () => {
    await api('/v1/auth/otp/verify', 'POST', { userId: 'cust_3210', phone: '9876543210', consentAccepted: true }).catch(() => {});
    await api('/v1/preferences', 'PUT', { userId: 'cust_3210', foodMode: 'BOTH', dietaryTags: [], pureVegOnly: false }).catch(() => {});
    const [d, w, st] = await Promise.all([
      api('/v1/discovery/search?userId=cust_3210&query='),
      api('/v1/waves/match?userId=cust_3210&query=Biryani'),
      api('/v1/state'),
    ]);
    setDishes(d.results || []);
    setWave(w);
    setRoutes(st.routes || []);
  };

  useEffect(() => {
    load();
  }, []);

  return (
    <div className="min-h-screen bg-[#FFF9F5] p-6">
      <div className="max-w-6xl mx-auto">
        <div className="flex flex-wrap justify-between items-center gap-3 mb-8">
          <div className="flex items-center gap-3">
            <img src="/images/nomnom_logo.png" alt="Nom Nom" className="w-11 h-11 object-contain" />
            <div>
              <h1 className="text-2xl font-extrabold text-stone-900">Mobile API Contract Preview (External Kotlin &amp; Swift Team)</h1>
              <p className="text-xs text-stone-500">Live `/v1/*` REST &amp; WebSocket Contract Preview — `backend/shared/contracts/openapi.yaml`</p>
            </div>
          </div>
          <div className="flex gap-2">
            <Link to="/" className="px-4 py-2 rounded-xl bg-white border border-stone-200 text-xs font-bold shadow-sm">← Customer Web</Link>
            <Link to="/admin" className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#F97316] to-[#16A34A] text-white text-xs font-bold shadow-sm">⚡ Open /admin</Link>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 justify-items-center">
          {/* Customer App Mirror */}
          <div className="w-[360px] rounded-[42px] border-[10px] border-stone-900 bg-white shadow-2xl overflow-hidden flex flex-col h-[700px]">
            <div className="bg-gradient-to-r from-[#F97316] to-[#16A34A] text-white px-5 pt-4 pb-5">
              <div className="flex justify-between items-center text-[11px] font-bold opacity-90 mb-2">
                <span>9:41 AM</span>
                <span>5G • H3 Res-9</span>
              </div>
              <div className="text-lg font-extrabold">Nom Nom Customer</div>
              <div className="text-xs opacity-90">📍 {liveAddress} • ₹0 Gate Hub Drop</div>
            </div>

            <div className="p-4 space-y-3 overflow-auto flex-1 bg-[#FFF9F5]">
              {wave && (
                <div className="p-3.5 rounded-2xl bg-white border-2 border-[#F97316]/30 shadow-sm">
                  <div className="flex justify-between items-center">
                    <span className="text-xs font-extrabold text-[#F97316]">🌊 LIVE WAVE</span>
                    <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700">Save ₹{wave.pricing_estimate.estimated_saving_inr}</span>
                  </div>
                  <div className="font-extrabold text-sm mt-1">{wave.participants.interested_count} neighbours ordering {wave.dish}</div>
                  <div className="flex gap-2 mt-2.5">
                    <button
                      onClick={async () => {
                        await api(`/v1/waves/${wave.wave_id}/join`, 'POST', { userId: 'cust_3210', itemId: wave.item_id, dropMode: 'HUB_DROP' });
                        notify('Joined Hub Drop via Mobile API!');
                        load();
                      }}
                      className="flex-1 py-2 rounded-xl bg-gradient-to-r from-[#16A34A] to-[#F97316] text-white text-xs font-extrabold"
                    >
                      Join ₹0 Hub Drop
                    </button>
                  </div>
                </div>
              )}

              <div className="text-xs font-extrabold text-stone-500 uppercase tracking-wider">Dine-In Price Parity Menu</div>
              {dishes.map((d) => (
                <div key={d.itemId} className="p-2.5 rounded-2xl bg-white border border-stone-200 flex gap-3 items-center shadow-sm">
                  <img src={DISH_IMAGES[d.itemId] || DEFAULT_DISH_IMG} alt={d.name} className="w-16 h-16 rounded-xl object-cover shrink-0" />
                  <div className="flex-1 min-w-0">
                    <div className="font-extrabold text-xs truncate">{d.name}</div>
                    <div className="text-[11px] text-stone-500">{d.outletName}</div>
                    <div className="font-extrabold text-xs text-[#F97316] mt-0.5">₹{d.priceInr}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Rider App Mirror */}
          <div className="w-[360px] rounded-[42px] border-[10px] border-stone-900 bg-white shadow-2xl overflow-hidden flex flex-col h-[700px]">
            <div className="bg-stone-900 text-white px-5 pt-4 pb-5">
              <div className="flex justify-between items-center text-[11px] font-bold opacity-80 mb-2">
                <span>9:41 AM</span>
                <span>IoT Crate: 66.2°C</span>
              </div>
              <div className="text-lg font-extrabold">Nom Nom Rider</div>
              <div className="text-xs text-emerald-400">Corridor &amp; Hub-Drop Offline Sync</div>
            </div>

            <div className="p-4 space-y-3 overflow-auto flex-1 bg-stone-50">
              {routes.map((r) => (
                <div key={r.routeId} className="p-3.5 rounded-2xl bg-white border border-stone-200 space-y-2 shadow-sm">
                  <div className="flex justify-between items-center">
                    <b className="text-xs">Route {r.routeId}</b>
                    <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[11px] font-bold">{r.crateTempCelsius}°C</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {(r.stops || []).flatMap((s) => (s.orderIds || []).map((oid) => (
                      <button
                        key={oid}
                        onClick={async () => {
                          await api(`/v1/orders/${oid}/verify-pod`, 'POST', { qrSeal: `QR_${oid}` });
                          notify(`Rider PoD verified (${oid})!`);
                          load();
                        }}
                        className="px-2.5 py-1.5 rounded-lg bg-gradient-to-r from-[#F97316] to-[#16A34A] text-white text-[11px] font-bold"
                      >
                        ✓ PoD {oid}
                      </button>
                    )))}
                  </div>
                </div>
              ))}
              {routes.length === 0 && <p className="text-xs text-stone-500">No active routes yet. Dispatch a wave in Restaurant KDS.</p>}
            </div>
          </div>
        </div>
      </div>
      <SiteFooter onSocialClick={(m) => { setToast(m); setTimeout(() => setToast(''), 2500); }} />
      {toast && <div className="fixed bottom-6 right-6 px-4 py-2.5 rounded-xl bg-stone-900 text-white font-bold text-xs shadow-xl">{toast}</div>}
    </div>
  );
}
