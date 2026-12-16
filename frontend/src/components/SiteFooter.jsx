import React from 'react';
import { Link } from 'react-router-dom';

export default function SiteFooter({ onSocialClick }) {
  return (
    <footer className="border-t border-stone-200 bg-white/95 mt-12 pt-12 pb-20 sm:pb-14 px-4 sm:px-6 lg:pr-24">
      <div className="max-w-7xl mx-auto space-y-10">
        <div className="grid grid-cols-2 md:grid-cols-6 gap-8 text-xs">
          <div className="space-y-3 col-span-2 md:col-span-1">
            <div className="flex items-center gap-2.5">
              <img src="/images/nomnom_logo.png" alt="Nom Nom" className="w-9 h-9 object-contain" />
              <span className="font-black text-lg tracking-tight">
                <span className="text-stone-950">NOM</span>{' '}
                <span className="text-[#059669]">NOM</span>
              </span>
            </div>
            <p className="text-stone-500 leading-relaxed">
              Community-powered hyperlocal food commerce. Dine-in price parity &amp; ₹0 Gate Hub Drop.
            </p>
            <p className="text-stone-400 font-semibold">© 2026 Nom Nom Ltd.</p>
          </div>

          <div className="space-y-2.5">
            <div className="font-extrabold text-stone-950 text-[13px]">For Restaurants</div>
            <div><Link to="/restaurant" className="text-stone-600 hover:text-[#059669] font-semibold">Partner With Us</Link></div>
            <div><Link to="/restaurant" className="text-stone-600 hover:text-[#059669] font-semibold">Kitchen KDS &amp; ₹20/Order</Link></div>
          </div>

          <div className="space-y-2.5">
            <div className="font-extrabold text-stone-950 text-[13px]">For Delivery Partners</div>
            <div><Link to="/rider" className="text-stone-600 hover:text-[#059669] font-semibold">Ride With Us</Link></div>
            <div><Link to="/rider" className="text-stone-600 hover:text-[#059669] font-semibold">Corridor &amp; Hub Routes</Link></div>
          </div>

          <div className="space-y-2.5">
            <div className="font-extrabold text-stone-950 text-[13px]">Learn More</div>
            <div><Link to="/privacy" className="text-stone-600 hover:text-[#059669] font-semibold">Privacy</Link></div>
            <div><Link to="/security" className="text-stone-600 hover:text-[#059669] font-semibold">Security</Link></div>
            <div><Link to="/terms" className="text-stone-600 hover:text-[#059669] font-semibold">Terms of Service</Link></div>
            <div><Link to="/support" className="text-stone-600 hover:text-[#059669] font-semibold">Help &amp; Support</Link></div>
            <div><Link to="/report-fraud" className="text-stone-600 hover:text-red-600 font-semibold">Report a Fraud</Link></div>
            <div><Link to="/blog" className="text-stone-600 hover:text-[#059669] font-semibold">Blog</Link></div>
          </div>

          <div className="space-y-2.5">
            <div className="font-extrabold text-stone-950 text-[13px]">Platform &amp; Ops</div>
            <div><Link to="/mobile-preview" className="text-stone-600 hover:text-[#059669] font-semibold">Mobile App Preview</Link></div>
            <div><Link to="/admin" className="text-stone-600 hover:text-stone-950 font-semibold">Enterprise Ops Admin</Link></div>
          </div>

          <div className="space-y-3">
            <div className="font-extrabold text-stone-950 text-[13px]">Social Links</div>
            <div className="flex flex-wrap gap-2">
              {[
                { name: 'LinkedIn', path: <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-4 0v7h-4v-7a6 6 0 0 1 6-6zM2 9h4v12H2zM4 2a2 2 0 1 1 0 4 2 2 0 0 1 0-4z" /> },
                { name: 'Instagram', path: <><rect x="2" y="2" width="20" height="20" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.5" cy="6.5" r="1" /></> },
                { name: 'X', path: <path d="M4 4l16 16M20 4L4 20" /> },
                { name: 'YouTube', path: <><rect x="2" y="5" width="20" height="14" rx="4" /><polygon points="10,9 16,12 10,15" fill="currentColor" /></> },
              ].map((s) => (
                <a
                  key={s.name}
                  href="#social"
                  onClick={(e) => {
                    e.preventDefault();
                    if (onSocialClick) onSocialClick(`Nom Nom on ${s.name}`);
                  }}
                  title={s.name}
                  className="w-8 h-8 rounded-full bg-stone-100 hover:bg-emerald-50 text-stone-700 hover:text-[#059669] border border-stone-200 flex items-center justify-center transition"
                >
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4">
                    {s.path}
                  </svg>
                </a>
              ))}
            </div>
          </div>
        </div>

        <div className="border-t border-stone-200 pt-6 flex flex-col sm:flex-row justify-between items-center gap-4 text-center sm:text-left">
          <div className="text-xs sm:text-sm font-extrabold text-stone-800">For better experience, download the Nom Nom app now</div>
          <div className="flex flex-wrap justify-center sm:justify-end gap-2.5 sm:gap-3">
            <Link to="/mobile-preview" className="px-4 py-2 rounded-xl bg-stone-950 hover:bg-stone-800 text-white flex items-center gap-2 shadow-sm transition">
              <svg viewBox="0 0 24 24" className="w-5 h-5 shrink-0" fill="none">
                <path d="M3.6 2.3c-.4.4-.6 1-.6 1.7v16c0 .7.2 1.3.6 1.7l.1.1 9-9v-.2l-9-9-.1-.3z" fill="#32BBFF" />
                <path d="M15.7 15.1l-3-3v-.2l3-3 .1.1 3.5 2c1 .6 1 1.5 0 2.1l-3.5 2-.1 0z" fill="#FFCE00" />
                <path d="M15.8 15l-3.1-3.1-9 9c.3.4.9.4 1.5.1l10.6-6z" fill="#F14336" />
                <path d="M15.8 9L5.2 3c-.6-.3-1.2-.3-1.5.1l9 9 3.1-3.1z" fill="#00F076" />
              </svg>
              <div className="text-left leading-tight"><div className="text-[8px] uppercase text-stone-300">Get it on</div><div className="text-[11px] font-extrabold">Google Play</div></div>
            </Link>
            <Link to="/mobile-preview" className="px-4 py-2 rounded-xl bg-stone-950 hover:bg-stone-800 text-white flex items-center gap-2 shadow-sm transition">
              <svg viewBox="0 0 24 24" className="w-5 h-5 shrink-0" fill="currentColor">
                <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M15.96 6.33c.67-.81 1.12-1.94.99-3.08-.96.04-2.13.64-2.82 1.45-.61.71-1.15 1.86-1.01 2.96 1.07.08 2.17-.52 2.84-1.33z" />
              </svg>
              <div className="text-left leading-tight"><div className="text-[8px] text-stone-300">Download on the</div><div className="text-[11px] font-extrabold">App Store</div></div>
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
