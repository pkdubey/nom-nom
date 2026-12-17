import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, DISH_IMAGES, DEFAULT_DISH_IMG } from '../api/client.js';
import { useLiveLocation } from '../hooks/useLiveLocation.js';
import { downloadOrderInvoicePdf } from '../utils/pdfInvoice.js';
import SiteFooter from '../components/SiteFooter.jsx';

export default function CustomerPortal() {
  const [authUser, setAuthUser] = useState(localStorage.getItem('nn_cust_id') || '');
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [phoneInput, setPhoneInput] = useState('');
  const [nameInput, setNameInput] = useState('');
  const [otpInput, setOtpInput] = useState('');
  const [devOtp, setDevOtp] = useState('');
  const [otpStep, setOtpStep] = useState(false);
  const [resendSec, setResendSec] = useState(0);
  const [authError, setAuthError] = useState('');

  const [foodMode, setFoodMode] = useState('BOTH');
  const [pureVegOnly, setPureVegOnly] = useState(false);
  const [isJain, setIsJain] = useState(false);
  const [showDietModal, setShowDietModal] = useState(false);

  const [query, setQuery] = useState('');
  const [dishes, setDishes] = useState([]);
  const [showingDefaultFallback, setShowingDefaultFallback] = useState(false);
  const [matchedWave, setMatchedWave] = useState(null);
  const [hotZones, setHotZones] = useState([]);
  const [qty, setQty] = useState(1);
  const [couponCode, setCouponCode] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [noCutlery, setNoCutlery] = useState(true);
  const [state, setState] = useState({ orders: [], balances: {} });
  const { address: liveAddress, coords, detecting: detectingLoc, detectLocation: detectLiveLocation, setCustomAddress } = useLiveLocation();
  const [showAddrModal, setShowAddrModal] = useState(false);
  const [manualAddr, setManualAddr] = useState('');
  const [addrTag, setAddrTag] = useState('Home');
  const [addrFlat, setAddrFlat] = useState('');
  const [addrLandmark, setAddrLandmark] = useState('');
  const [acctMenuOpen, setAcctMenuOpen] = useState(false);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [profileForm, setProfileForm] = useState({ name: '', email: '', phone: '', defaultDropMode: 'HUB_DROP' });
  const [showMealPassModal, setShowMealPassModal] = useState(false);
  const [mpPlanType, setMpPlanType] = useState('WEEKDAY_LUNCH');
  const [mpSlotTime, setMpSlotTime] = useState('13:05');
  const [selectedOrderId, setSelectedOrderId] = useState('');
  const [orderModalTab, setOrderModalTab] = useState('track'); // 'track' | 'bill' | 'help'
  const [supportIssueType, setSupportIssueType] = useState('ITEM_ISSUE');
  const [supportDesc, setSupportDesc] = useState('');
  const [supportPhoto, setSupportPhoto] = useState('');
  const [cart, setCart] = useState([]);
  const [cartDropMode, setCartDropMode] = useState('HUB_DROP');
  const [paymentMethod, setPaymentMethod] = useState('UPI');
  const [upiApp, setUpiApp] = useState('GPay');
  const [upiIdInput, setUpiIdInput] = useState('');
  const [cardLast4, setCardLast4] = useState('4242');
  const [deliveryNote, setDeliveryNote] = useState('');
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [checkoutStep, setCheckoutStep] = useState('review'); // 'review' | 'pay' | 'success'
  const [confirmedOrders, setConfirmedOrders] = useState([]);
  const [placingOrder, setPlacingOrder] = useState(false);
  const [reelIdx, setReelIdx] = useState(0);
  const [mealsPerWeek, setMealsPerWeek] = useState(5);
  const [sortBy, setSortBy] = useState('relevance'); // 'relevance' | 'rating' | 'fast' | 'price_asc' | 'favs'
  const [favItems, setFavItems] = useState(() => {
    try { return JSON.parse(localStorage.getItem('nn_favs') || '[]'); } catch { return []; }
  });
  const [favOutlets, setFavOutlets] = useState([]);
  const [riderTip, setRiderTip] = useState(0);
  const [scheduledSlot, setScheduledSlot] = useState('ASAP');
  const [contactlessDrop, setContactlessDrop] = useState(false);
  const [walletModalOpen, setWalletModalOpen] = useState(false);
  const [topupAmount, setTopupAmount] = useState(250);
  const [customizingDish, setCustomizingDish] = useState(null);
  const [custPortion, setCustPortion] = useState('Regular');
  const [custSpice, setCustSpice] = useState('Medium');
  const [custAddons, setCustAddons] = useState([]);
  const [storefrontOutletId, setStorefrontOutletId] = useState(null);
  const [ratingModalOrder, setRatingModalOrder] = useState(null);
  const [rateStars, setRateStars] = useState(5);
  const [rateReview, setRateReview] = useState('Hot & fresh delivery!');
  const [aiModalOpen, setAiModalOpen] = useState(false);
  const [aiPrompt, setAiPrompt] = useState('Order Paneer Biryani under ₹260');
  const [aiPlan, setAiPlan] = useState(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);
  const [chatLang, setChatLang] = useState('en'); // 'en' | 'hinglish'
  const [chatInput, setChatInput] = useState('');
  const [chatBusy, setChatBusy] = useState(false);
  const [chatMessages, setChatMessages] = useState([
    {
      role: 'bot',
      text: 'Hi! I am Nom Nom AI. Ask me to suggest a dish, join a Meal Wave, track your live order, or find the best coupons!',
      quickReplies: ['Track my order', 'Best coupons', 'Paneer Biryani under ₹250', 'Thermal refund policy'],
    },
  ]);
  const [toast, setToast] = useState('');

  // Dark Mode
  const [darkMode, setDarkMode] = useState(() => localStorage.getItem('nn_dark') === 'true');
  useEffect(() => { document.documentElement.classList.toggle('dark', darkMode); localStorage.setItem('nn_dark', String(darkMode)); }, [darkMode]);

  // Notification Preferences
  const [notifPrefs, setNotifPrefs] = useState(() => { try { return JSON.parse(localStorage.getItem('nn_notif') || '{"waveInvites":true,"orderUpdates":true,"promos":true,"anchorNudges":true}'); } catch { return { waveInvites: true, orderUpdates: true, promos: true, anchorNudges: true }; } });
  const [showNotifModal, setShowNotifModal] = useState(false);
  const saveNotifPrefs = (prefs) => { setNotifPrefs(prefs); localStorage.setItem('nn_notif', JSON.stringify(prefs)); showToast('Notification preferences saved!'); };

  // Order History Filter & Search
  const [orderHistoryFilter, setOrderHistoryFilter] = useState('ALL');
  const [orderHistorySearch, setOrderHistorySearch] = useState('');

  // Referral Program
  const [referralData, setReferralData] = useState(null);
  const [showReferralModal, setShowReferralModal] = useState(false);
  const [referralCodeInput, setReferralCodeInput] = useState('');
  const loadReferral = async () => { if (!authUser) return; const r = await api(`/v1/referral/${authUser}/code`).catch(() => null); setReferralData(r); };

  // Loyalty Points
  const [loyaltyData, setLoyaltyData] = useState(null);
  const [showLoyaltyModal, setShowLoyaltyModal] = useState(false);
  const [redeemPoints, setRedeemPoints] = useState(100);
  const loadLoyalty = async () => { if (!authUser) return; const l = await api(`/v1/loyalty/${authUser}`).catch(() => null); setLoyaltyData(l); };

  useEffect(() => {
    if (authUser) {
      loadLoyalty();
      loadCarbon();
      loadFavorites();
    } else {
      setFavOutlets([]);
      setPagedOrders([]);
      setOrderHistoryTotal(0);
    }
  }, [authUser]);

  // Multi-Language — synced to backend
  const [appLang, setAppLang] = useState(() => localStorage.getItem('nn_lang') || 'en');
  const LANGS = { en: 'English', hi: 'Hindi', ar: 'Arabic', fr: 'Francais', es: 'Espanol' };
  const localeByLanguage = { en: 'en-IN', hi: 'hi-IN', ar: 'ar-AE', fr: 'fr-FR', es: 'es-ES' };
  const switchLocale = async (lang) => {
    setAppLang(lang); localStorage.setItem('nn_lang', lang);
    const locale = localeByLanguage[lang] || 'en-IN';
    document.documentElement.lang = locale;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    if (authUser) {
      try {
        await api('/v1/users/locale', 'PUT', {
          userId: authUser,
          locale,
          timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC',
        });
      } catch (e) {
        showToast(`Could not save language preference: ${e.message}`);
      }
    }
  };

  // Carbon Footprint
  const [carbonData, setCarbonData] = useState(null);
  const loadCarbon = async () => { if (!authUser) return; const c = await api(`/v1/users/${authUser}/carbon-footprint`).catch(() => null); setCarbonData(c); };

  // Accessibility
  const [accessibilityPrefs, setAccessibilityPrefs] = useState(() => { try { return JSON.parse(localStorage.getItem('nn_a11y') || '{"screenReader":false,"highContrast":false,"largeFonts":false}'); } catch { return { screenReader: false, highContrast: false, largeFonts: false }; } });
  const [showA11yModal, setShowA11yModal] = useState(false);
  useEffect(() => {
    document.documentElement.classList.toggle('high-contrast', accessibilityPrefs.highContrast);
    document.documentElement.classList.toggle('large-fonts', accessibilityPrefs.largeFonts);
  }, [accessibilityPrefs]);

  const saveAccessibility = async (prefs) => {
    setAccessibilityPrefs(prefs); localStorage.setItem('nn_a11y', JSON.stringify(prefs));
    if (authUser) {
      try {
        await api('/v1/users/accessibility', 'PUT', { userId: authUser, ...prefs });
      } catch (e) {
        showToast(`Could not sync accessibility preferences: ${e.message}`);
      }
    }
    document.documentElement.classList.toggle('high-contrast', prefs.highContrast);
    document.documentElement.classList.toggle('large-fonts', prefs.largeFonts);
    showToast('Accessibility preferences saved!');
  };

  // Live ETA — calls backend /v1/orders/:id/track
  const [liveTracking, setLiveTracking] = useState(null);
  const [trackingError, setTrackingError] = useState('');
  const fetchLiveEta = async (orderId) => api(`/v1/orders/${orderId}/track`);
  useEffect(() => {
    if (!selectedOrderId || orderModalTab !== 'track') {
      setLiveTracking(null);
      setTrackingError('');
      return undefined;
    }
    let active = true;
    const updateTracking = async () => {
      try {
        const tracking = await fetchLiveEta(selectedOrderId);
        if (active) {
          setLiveTracking(tracking);
          setTrackingError('');
        }
      } catch (e) {
        if (active) setTrackingError(e.message);
      }
    };
    updateTracking();
    const timer = setInterval(updateTracking, 15000);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, [selectedOrderId, orderModalTab]);

  // Surge fee check
  const [surgeInfo, setSurgeInfo] = useState(null);
  const checkSurgeFee = async (dropMode = 'DOORSTEP') => {
    const params = new URLSearchParams({ dropMode });
    if (matchedWave?.h3_cell) params.set('h3Cell', matchedWave.h3_cell);
    try {
      const fee = await api(`/v1/delivery/fee?${params}`);
      setSurgeInfo({ ...fee, dropMode });
      return fee;
    } catch (e) {
      setSurgeInfo(null);
      showToast(`Could not check delivery fee: ${e.message}`);
      return null;
    }
  };
  const getDeliveryFee = (dropMode) => {
    if (dropMode === 'HUB_DROP') return 0;
    return surgeInfo?.dropMode === dropMode ? surgeInfo.feeInr : 20;
  };

  // Favorites — backend synced
  const loadFavorites = async () => {
    try {
      const favorites = await api(`/v1/favorites/${authUser}`);
      const dishesSaved = favorites.favoriteDishIds || [];
      const outletsSaved = (favorites.favoriteOutlets || []).map((outlet) => outlet.outletId);
      setFavItems(dishesSaved);
      setFavOutlets(outletsSaved);
      localStorage.setItem('nn_favs', JSON.stringify(dishesSaved));
    } catch (e) {
      showToast(`Could not load favorites: ${e.message}`);
    }
  };

  const toggleFavoriteBackend = async (type, id) => {
    if (!authUser) { showToast('Sign in to save favorites'); return; }
    try {
      const result = await api('/v1/favorites/toggle', 'POST', { userId: authUser, type, id });
      const dishesSaved = result.favorites?.dishes || [];
      const outletsSaved = result.favorites?.outlets || [];
      setFavItems(dishesSaved);
      setFavOutlets(outletsSaved);
      localStorage.setItem('nn_favs', JSON.stringify(dishesSaved));
    } catch (e) {
      showToast(`Could not update favorite: ${e.message}`);
    }
  };

  // Order History paginated
  const [orderHistoryPage, setOrderHistoryPage] = useState(1);
  const [orderHistoryTotal, setOrderHistoryTotal] = useState(0);
  const [pagedOrders, setPagedOrders] = useState([]);
  const loadOrderHistory = async (page = 1, filter = orderHistoryFilter, search = orderHistorySearch) => {
    if (!authUser) return;
    const params = new URLSearchParams({ page: String(page), limit: '10', status: filter, search });
    try {
      const history = await api(`/v1/orders/history/${authUser}?${params}`);
      setPagedOrders(history.orders || []);
      setOrderHistoryTotal(history.total || 0);
      setOrderHistoryPage(page);
    } catch (e) {
      showToast(`Could not load order history: ${e.message}`);
    }
  };
  useEffect(() => {
    if (!authUser) return undefined;
    const timer = setTimeout(() => loadOrderHistory(1), 250);
    return () => clearTimeout(timer);
  }, [authUser, orderHistoryFilter, orderHistorySearch]);

  const switchChatLang = (nextLang) => {
    setChatLang(nextLang);
    setChatMessages([
      {
        role: 'bot',
        text: nextLang === 'hinglish'
          ? 'Hi! Main Nom Nom AI hoon. Dish suggest karne, Meal Wave join karne, live order track karne, ya coupons ke liye puch sakte hain!'
          : 'Hi! I am Nom Nom AI. Ask me to suggest a dish, join a Meal Wave, track your live order, or find the best coupons!',
        quickReplies: nextLang === 'hinglish'
          ? ['Mera order kahan hai?', 'Best coupons batao', 'Paneer Biryani under ₹250', 'Thermal refund policy']
          : ['Track my order', 'Best coupons', 'Paneer Biryani under ₹250', 'Thermal refund policy'],
      },
    ]);
  };

  const sendChatMessage = async (textOverride) => {
    const msg = String(textOverride ?? chatInput).trim();
    if (!msg || chatBusy) return;
    setChatInput('');
    setChatMessages((prev) => [...prev, { role: 'user', text: msg }]);
    setChatBusy(true);
    try {
      const res = await api('/v1/ai/chat', 'POST', { userId: authUser || 'guest', message: msg, lang: chatLang });
      setChatMessages((prev) => [
        ...prev,
        {
          role: 'bot',
          text: res.reply,
          recommendedWave: res.recommendedWave || null,
          quickReplies: res.quickReplies || [],
        },
      ]);
    } catch (e) {
      setChatMessages((prev) => [...prev, { role: 'bot', text: `⚠️ ${e.message}` }]);
    } finally {
      setChatBusy(false);
    }
  };

  const REEL_SLIDES = [
    {
      title: 'Hot Hyderabadi Chicken Biryani',
      tag: '67°C Thermal Crate • Save ₹80',
      img: DISH_IMAGES.itm_biryani,
      video: 'https://videos.pexels.com/video-files/3196094/3196094-uhd_2560_1440_25fps.mp4',
    },
    {
      title: 'Royal Paneer Dum Biryani',
      tag: 'Dine-In Price Parity • ₹230',
      img: DISH_IMAGES.itm_paneer_biryani,
      video: 'https://videos.pexels.com/video-files/2620043/2620043-uhd_2560_1440_25fps.mp4',
    },
    {
      title: 'Satvik Pure Veg Jain Thali',
      tag: '100% Pure Veg Kitchen • ₹220',
      img: DISH_IMAGES.itm_jain_thali,
      video: 'https://videos.pexels.com/video-files/4253333/4253333-uhd_2560_1440_25fps.mp4',
    },
    {
      title: 'Crispy Masala Fries (12m Express)',
      tag: '10-Min Hot-Zone Drop • ₹0 Del',
      img: DISH_IMAGES.itm_fries,
      video: 'https://videos.pexels.com/video-files/3298572/3298572-uhd_2560_1440_25fps.mp4',
    },
  ];

  useEffect(() => {
    const id = setInterval(() => setReelIdx((i) => (i + 1) % REEL_SLIDES.length), 3500);
    return () => clearInterval(id);
  }, []);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3800);
  };

  useEffect(() => {
    if (resendSec <= 0) return;
    const t = setTimeout(() => setResendSec((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [resendSec]);

  const refreshAll = async (uid = authUser || 'guest', mode = foodMode, pv = pureVegOnly, jain = isJain, customQuery = query, activeCoords = coords) => {
    const activeId = uid || 'guest';
    const geoQs = activeCoords ? `&lat=${activeCoords.lat}&lon=${activeCoords.lon}&radiusKm=5` : '';
    const qs = activeId === 'guest'
      ? `userId=guest&query=${encodeURIComponent(customQuery)}&foodMode=${mode}&pureVegOnly=${pv}&isJain=${jain}${geoQs}`
      : `userId=${encodeURIComponent(activeId)}&query=${encodeURIComponent(customQuery)}${geoQs}`;
    const [d, w, st, hz] = await Promise.all([
      api(`/v1/discovery/search?${qs}`).catch(() => ({ results: [] })),
      api(`/v1/waves/match?userId=${encodeURIComponent(activeId)}&query=${encodeURIComponent(customQuery || 'Biryani')}`).catch(() => null),
      api('/v1/state').catch(() => ({ orders: [], balances: {}, outlets: [] })),
      api('/v1/hot-zones').catch(() => ({ waves: [] })),
    ]);
    let list = d.results || [];
    let usedFallback = false;
    if (list.length === 0 && (st.outlets || []).length > 0 && !customQuery) {
      usedFallback = Boolean(activeCoords);
      list = st.outlets.flatMap((o) => (o.menu || []).filter((m) => m.available).map((m) => ({
        outletId: o.outletId, outletName: o.name, rating: o.rating, hygieneShield: o.hygieneShield, ...m,
      })));
    }
    setShowingDefaultFallback(usedFallback);
    setDishes(list);
    setMatchedWave(w);
    setState(st);
    setHotZones(hz.waves || []);
  };

  useEffect(() => {
    refreshAll(authUser || 'guest', foodMode, pureVegOnly, isJain, query, coords);
  }, [authUser, coords]);

  useEffect(() => { if (authUser) checkSurgeFee(cartDropMode); }, [cartDropMode, authUser, matchedWave?.h3_cell]);

  const requireAuth = () => {
    if (authUser) return true;
    setAuthError('');
    setOtpStep(false);
    setOtpInput('');
    setShowAuthModal(true);
    return false;
  };

  const sendOtp = async () => {
    setAuthError('');
    try {
      const res = await api('/v1/auth/otp/send', 'POST', { phone: phoneInput });
      setOtpStep(true);
      setResendSec(30);
      setDevOtp(res.devOtpHint || '');
      if (res.devOtpHint) setOtpInput(res.devOtpHint);
      showToast(`📩 SMS OTP sent to ${res.phone}${res.devOtpHint ? ` (Sandbox OTP: ${res.devOtpHint})` : ''}`);
    } catch (e) {
      setAuthError(e.message);
    }
  };

  const verifyLogin = async () => {
    setAuthError('');
    try {
      const res = await api('/v1/auth/otp/verify', 'POST', {
        phone: phoneInput,
        otp: otpInput,
        name: nameInput.trim() || undefined,
        consentAccepted: true,
      });
      localStorage.setItem('nn_cust_id', res.user.userId);
      if (res.sessionToken) localStorage.setItem('nn_cust_token', res.sessionToken);
      setAuthUser(res.user.userId);
      setShowAuthModal(false);
      setOtpStep(false);
      setOtpInput('');
      if (res.requiresPreferencePrompt) setShowDietModal(true);
      showToast(`Welcome, ${res.user.name || res.user.userId}!`);
    } catch (e) {
      setAuthError(e.message);
    }
  };

  const saveDiet = async (mode = foodMode, pv = pureVegOnly, jain = isJain) => {
    setFoodMode(mode);
    setPureVegOnly(pv);
    setIsJain(jain);
    if (authUser) {
      await api('/v1/preferences', 'PUT', {
        userId: authUser,
        foodMode: mode,
        pureVegOnly: pv,
        dietaryTags: jain ? ['JAIN'] : [],
      });
    }
    setShowDietModal(false);
    refreshAll(authUser || 'guest', mode, pv, jain);
  };

  const addToCart = (dish, custom = null) => {
    const extraInr = custom ? custom.extraInr || 0 : 0;
    const finalPrice = (dish.priceInr || 0) + extraInr;
    const label = custom ? `${dish.name} (${custom.portion}, ${custom.spice}${custom.addons?.length ? `, +${custom.addons.join(', ')}` : ''})` : dish.name;
    setCart((prev) => {
      const existing = !custom && prev.find((c) => c.itemId === dish.itemId && !c.customizations);
      if (existing) return prev.map((c) => (c.itemId === dish.itemId && !c.customizations ? { ...c, qty: c.qty + 1 } : c));
      return [...prev, { outletId: dish.outletId, itemId: dish.itemId, name: label, outletName: dish.outletName, priceInr: finalPrice, qty: 1, customizations: custom }];
    });
    showToast(`🛒 Added ${label} to Cart`);
  };

  const updateCartQty = (itemId, delta) => {
    setCart((prev) => prev.map((c) => (c.itemId === itemId ? { ...c, qty: c.qty + delta } : c)).filter((c) => c.qty > 0));
  };

  const openCheckoutForDish = (dish) => {
    if (!requireAuth()) return;
    setCart((prev) => {
      const existing = prev.find((c) => c.itemId === dish.itemId);
      if (existing) return prev;
      return [...prev, { outletId: dish.outletId, itemId: dish.itemId, name: dish.name, outletName: dish.outletName, priceInr: dish.priceInr, qty: 1 }];
    });
    setCheckoutStep('review');
    setCheckoutOpen(true);
  };

  const openCheckoutModal = () => {
    if (!requireAuth()) return;
    if (cart.length === 0) {
      showToast('Your cart is empty! Tap + Add on any dish.');
      return;
    }
    setCheckoutStep('review');
    setCheckoutOpen(true);
  };

  const placeCartOrder = async () => {
    if (!requireAuth()) return;
    if (cart.length === 0) {
      showToast('Your cart is empty! Tap + Add on any dish.');
      return;
    }
    setPlacingOrder(true);
    try {
      const created = [];
      for (const item of cart) {
        const ord = await api('/v1/orders/quick-wave', 'POST', {
          userId: authUser,
          outletId: item.outletId,
          itemId: item.itemId,
          qty: item.qty,
          dropMode: cartDropMode,
          paymentMethod,
          couponCode: appliedCoupon?.code,
          scheduledSlot,
          contactlessDrop,
          customizations: item.customizations || null,
          riderTip: created.length === 0 ? riderTip : 0,
        });
        created.push(ord);
      }
      setConfirmedOrders(created);
      setCart([]);
      setCheckoutStep('success');
      showToast(`🎉 Payment Successful (${paymentMethod})! Order Confirmed.`);
      await refreshAll(authUser);
      await loadOrderHistory(1);
    } catch (e) {
      showToast(`⚠️ ${e.message}`);
    } finally {
      setPlacingOrder(false);
    }
  };

  const joinWave = async (dropMode = 'DOORSTEP', count = qty, dish = null) => {
    if (!requireAuth()) return;
    try {
      if (dish?.itemId && dish?.outletId) {
        const res = await api('/v1/orders/quick-wave', 'POST', {
          userId: authUser,
          outletId: dish.outletId,
          itemId: dish.itemId,
          qty: count,
          dropMode,
          couponCode: appliedCoupon?.code,
        });
        showToast(`✅ Ordered ${dish.name || res.order?.itemName}! (${dropMode === 'HUB_DROP' ? '₹0 Gate Hub Drop' : 'Doorstep Wave'})`);
      } else if (matchedWave) {
        await api(`/v1/waves/${matchedWave.wave_id}/join`, 'POST', {
          userId: authUser,
          itemId: matchedWave.item_id,
          quantity: count,
          dropMode,
          hubName: dropMode === 'HUB_DROP' ? 'Sector78_Gate_Hub' : null,
          idempotencyKey: `web_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
          couponCode: appliedCoupon?.code,
        });
        showToast(dropMode === 'HUB_DROP' ? '✅ Joined ₹0 Gate Hub Drop!' : '✅ Joined Meal Wave!');
      } else if (dishes.length > 0) {
        const first = dishes[0];
        const res = await api('/v1/orders/quick-wave', 'POST', {
          userId: authUser,
          outletId: first.outletId,
          itemId: first.itemId,
          qty: count,
          dropMode,
          couponCode: appliedCoupon?.code,
        });
        showToast(`✅ Ordered ${first.name || res.order?.itemName}!`);
      } else {
        showToast('No dish selected to order.');
        return;
      }
      refreshAll(authUser);
    } catch (e) {
      showToast(`⚠️ ${e.message}`);
    }
  };

  const logout = async () => {
    await api('/v1/auth/logout', 'POST', { userId: authUser }).catch(() => {});
    localStorage.removeItem('nn_cust_id');
    localStorage.removeItem('nn_cust_token');
    setAuthUser('');
    showToast('Signed out');
  };

  const myOrders = authUser ? (state.orders || []).filter((o) => o.userId === authUser) : [];
  const activeMealPass = authUser ? (state.mealPasses || []).find((m) => m.userId === authUser) : null;
  const currentUserObj = authUser ? (state.users || []).find((u) => u.userId === authUser) : null;
  const displayName = currentUserObj?.name && currentUserObj.name !== authUser ? currentUserObj.name : authUser;
  useEffect(() => {
    const savedLang = currentUserObj?.locale?.split('-')[0];
    const lang = savedLang && localeByLanguage[savedLang] ? savedLang : appLang;
    const locale = localeByLanguage[lang] || 'en-IN';
    if (lang !== appLang) {
      setAppLang(lang);
      localStorage.setItem('nn_lang', lang);
    }
    document.documentElement.lang = locale;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  }, [currentUserObj?.locale, appLang]);
  const walletBal = Number((state.balances?.[`wallet_${authUser}`]?.posted ?? state.balances?.[`wallet_${authUser}`] ?? 0).toFixed(2));
  const selectedOrder = selectedOrderId ? myOrders.find((o) => o.orderId === selectedOrderId) : null;

  const openProfileModal = () => {
    setProfileForm({
      name: currentUserObj?.name || displayName || '',
      email: currentUserObj?.email || '',
      phone: currentUserObj?.phone || '',
      defaultDropMode: currentUserObj?.defaultDropMode || 'HUB_DROP',
    });
    setShowProfileModal(true);
  };

  const handleSupportPhotoUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxSide = 600;
        const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        setSupportPhoto(canvas.toDataURL('image/jpeg', 0.75));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  };

  const downloadOrderBill = async (o) => {
    const rest = (state.outlets || []).find((out) => out.outletId === o.outletId);
    await downloadOrderInvoicePdf(o, { outletName: rest?.name || o.outletName, deliveryAddress: liveAddress, customerName: displayName || authUser });
    showToast('🧾 PDF Tax Invoice Downloaded!');
  };

  return (
    <div className="min-h-screen flex flex-col overflow-x-hidden">
      {/* Dynamic OTP Auth Modal */}
      {showAuthModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="card w-full max-w-md p-7 space-y-5 relative">
            <button onClick={() => setShowAuthModal(false)} className="absolute top-4 right-4 w-8 h-8 rounded-full bg-stone-100 hover:bg-stone-200 text-stone-700 font-bold text-xs">✕</button>
            <div className="flex items-center gap-3">
              <img src="/images/nomnom_logo.png" alt="Nom Nom" className="w-11 h-11 object-contain" />
              <div>
                <h2 className="text-xl font-extrabold text-stone-950">{otpStep ? 'Verify Mobile OTP' : 'Sign in or Sign up'}</h2>
                <p className="text-xs text-stone-500">Order together, unlock batch savings &amp; ₹0 Hub Drop</p>
              </div>
            </div>
            {authError && <div className="p-2.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-bold">{authError}</div>}
            {!otpStep ? (
              <div className="space-y-3">
                <div>
                  <label className="text-xs font-bold text-stone-600">Mobile Number (10 digits)</label>
                  <div className="flex items-center mt-1 rounded-xl border border-stone-300 bg-white overflow-hidden">
                    <span className="px-3 py-2.5 bg-stone-100 text-xs font-extrabold text-stone-700 border-r border-stone-200">+91</span>
                    <input value={phoneInput} onChange={(e) => setPhoneInput(e.target.value)} placeholder="Enter 10-digit mobile number" maxLength={10} className="flex-1 px-3 py-2.5 text-sm font-semibold focus:outline-none" />
                  </div>
                </div>
                <div>
                  <label className="text-xs font-bold text-stone-600">Your Name (Optional)</label>
                  <input value={nameInput} onChange={(e) => setNameInput(e.target.value)} placeholder="e.g. Aarav Sharma" className="w-full mt-1 px-3.5 py-2.5 rounded-xl bg-white border border-stone-300 text-sm font-semibold focus:outline-none" />
                </div>
                <button onClick={sendOtp} className="w-full py-3 rounded-xl brand-grad text-white font-extrabold text-sm shadow-lg">Continue with OTP →</button>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="text-xs text-stone-600">Enter 4-digit OTP sent to <b>+91 {phoneInput}</b> <button onClick={() => setOtpStep(false)} className="text-[#F97316] font-bold ml-1 underline">Change</button></div>
                {devOtp && (
                  <div className="px-3 py-2 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold flex justify-between items-center">
                    <span>📩 Sandbox SMS OTP: <b className="tracking-widest">{devOtp}</b></span>
                    <button type="button" onClick={() => setOtpInput(devOtp)} className="underline text-[#16A34A]">Fill</button>
                  </div>
                )}
                <input value={otpInput} onChange={(e) => setOtpInput(e.target.value.replace(/\D/g, '').slice(0, 4))} placeholder="Enter 4-digit OTP" maxLength={4} className="w-full px-4 py-3 rounded-xl bg-white border border-stone-300 text-center tracking-[0.5em] text-lg font-extrabold focus:outline-none" />
                <button onClick={verifyLogin} className="w-full py-3 rounded-xl brand-grad text-white font-extrabold text-sm shadow-lg">Verify &amp; Continue →</button>
                <div className="text-center text-xs text-stone-500">
                  {resendSec > 0 ? <span>Resend OTP in <b>{resendSec}s</b></span> : <button onClick={sendOtp} className="text-[#F97316] font-bold underline">Resend OTP</button>}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Swiggy / Zomato 2-Step Checkout & Payment Gateway Modal */}
      {checkoutOpen && (() => {
        const itemsTotal = cart.reduce((s, c) => s + c.priceInr * c.qty, 0);
        const delFee = getDeliveryFee(cartDropMode);
        const discount = appliedCoupon?.discountInr || 0;
        const gstInr = Number((Math.max(0, itemsTotal - discount) * 0.05).toFixed(2));
        const grandTotal = Number(Math.max(0, itemsTotal + delFee + gstInr + riderTip - discount).toFixed(2));
        return (
          <div className="fixed inset-0 bg-black/55 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="card w-full max-w-lg p-6 space-y-4 max-h-[92vh] overflow-y-auto">
              <div className="flex justify-between items-center border-b border-stone-100 pb-3">
                <div>
                  <h3 className="font-extrabold text-base text-stone-950">
                    {checkoutStep === 'success' ? '🎉 Order Confirmed!' : '🛒 Checkout & Payment'}
                  </h3>
                  <p className="text-[11px] text-stone-500">📍 Delivering to {liveAddress}</p>
                </div>
                <button onClick={() => setCheckoutOpen(false)} className="text-stone-400 hover:text-stone-900 font-bold">✕</button>
              </div>

              {checkoutStep !== 'success' ? (
                <div className="space-y-3.5 text-xs">
                  <div className="p-3 rounded-xl bg-orange-50 border border-orange-200 flex justify-between items-center">
                    <div>
                      <div className="font-extrabold text-stone-900">Delivery Address</div>
                      <div className="text-stone-600">{liveAddress}</div>
                    </div>
                    <button onClick={() => setShowAddrModal(true)} className="text-[#F97316] font-extrabold underline">Change</button>
                  </div>

                  <div className="space-y-2 max-h-32 overflow-auto">
                    {cart.map((c) => (
                      <div key={c.itemId} className="p-2.5 rounded-xl bg-stone-50 border flex justify-between items-center">
                        <div>
                          <b>{c.name}</b> <span className="text-stone-400">x{c.qty}</span>
                          <div className="text-[10px] text-stone-500">{c.outletName}</div>
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="flex items-center border rounded-lg bg-white font-bold">
                            <button onClick={() => updateCartQty(c.itemId, -1)} className="px-2 py-0.5">−</button>
                            <span className="px-1.5">{c.qty}</span>
                            <button onClick={() => updateCartQty(c.itemId, 1)} className="px-2 py-0.5">+</button>
                          </div>
                          <b>₹{c.priceInr * c.qty}</b>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <button onClick={() => setCartDropMode('HUB_DROP')} className={`py-2 px-3 rounded-xl border font-bold ${cartDropMode === 'HUB_DROP' ? 'bg-emerald-50 border-emerald-500 text-emerald-800' : 'bg-white text-stone-600'}`}>
                      ⚡ Gate Hub Drop (₹0)
                    </button>
                    <button onClick={() => setCartDropMode('DOORSTEP')} className={`py-2 px-3 rounded-xl border font-bold ${cartDropMode === 'DOORSTEP' ? 'bg-orange-50 border-[#F97316] text-[#F97316]' : 'bg-white text-stone-600'}`}>
                      🛵 Doorstep (₹{getDeliveryFee('DOORSTEP')})
                    </button>
                  </div>
                  {surgeInfo?.surgeActive && <div className="px-2.5 py-1 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-[11px] font-bold">⚡ Peak Surge: {surgeInfo.surgeMultiplier}× active</div>}

                  {/* Scheduled Delivery + Contactless Leave-at-Door */}
                  <div className="p-3 rounded-2xl bg-stone-50 border border-stone-200 space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="font-extrabold text-stone-800">🕒 Delivery Schedule</span>
                      <label className="flex items-center gap-1.5 text-[11px] font-bold text-emerald-800 cursor-pointer">
                        <input type="checkbox" checked={contactlessDrop} onChange={(e) => setContactlessDrop(e.target.checked)} />
                        🚪 Leave at Door (Contactless)
                      </label>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {['ASAP', 'Today 1:00 PM', 'Today 8:00 PM', 'Tomorrow 1:00 PM'].map((slot) => (
                        <button
                          key={slot}
                          type="button"
                          onClick={() => setScheduledSlot(slot)}
                          className={`px-2.5 py-1 rounded-xl border text-[11px] font-bold ${scheduledSlot === slot ? 'brand-grad text-white border-transparent' : 'bg-white border-stone-200 text-stone-700'}`}
                        >
                          {slot === 'ASAP' ? '⚡ ASAP (25m)' : slot}
                        </button>
                      ))}
                    </div>
                  </div>

                  <input
                    value={deliveryNote}
                    onChange={(e) => setDeliveryNote(e.target.value)}
                    placeholder="Cooking / delivery instructions (optional)..."
                    className="w-full px-3.5 py-2 rounded-xl border bg-stone-50 font-semibold"
                  />

                  {/* Swiggy/Zomato 1-Tap Coupons Strip */}
                  <div className="space-y-1.5">
                    <div className="font-extrabold text-stone-800">🏷️ Apply Coupons &amp; Bank Offers</div>
                    <div className="flex flex-wrap gap-1.5">
                      {['NOMNOM50', 'WELCOME30', 'UPI20'].map((code) => (
                        <button
                          key={code}
                          type="button"
                          onClick={async () => {
                            try {
                              const res = await api('/v1/coupons/apply', 'POST', { code, amountInr: itemsTotal });
                              setCouponCode(code);
                              setAppliedCoupon(res);
                              showToast(`🎉 ${code} applied: -₹${res.discountInr}!`);
                            } catch (e) { showToast(e.message); }
                          }}
                          className={`px-2.5 py-1 rounded-xl border text-[11px] font-extrabold transition ${appliedCoupon?.code === code ? 'bg-emerald-50 border-emerald-500 text-emerald-800' : 'bg-white border-stone-200 text-stone-700 hover:bg-emerald-50'}`}
                        >
                          {code}
                        </button>
                      ))}
                      {appliedCoupon && (
                        <button type="button" onClick={() => setAppliedCoupon(null)} className="px-2 py-1 text-[11px] font-bold text-rose-600 underline">Remove</button>
                      )}
                    </div>
                  </div>

                  {/* Swiggy/Zomato Tip Your Delivery Partner */}
                  <div className="p-3 rounded-2xl bg-emerald-50/60 border border-emerald-200/70 space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="font-extrabold text-stone-800">🛵 Tip your delivery partner</span>
                      <span className="text-[10px] font-bold text-emerald-700">100% goes to rider</span>
                    </div>
                    <div className="flex gap-1.5 flex-wrap">
                      {[0, 10, 20, 30, 50].map((t) => (
                        <button
                          key={t}
                          type="button"
                          onClick={() => setRiderTip(t)}
                          className={`px-3 py-1 rounded-xl border text-[11px] font-extrabold transition ${riderTip === t ? 'brand-grad text-white border-transparent shadow-sm' : 'bg-white border-stone-200 text-stone-700'}`}
                        >
                          {t === 0 ? 'None' : `₹${t}`}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="p-3 rounded-2xl bg-stone-50 border border-stone-200 space-y-1">
                    <div className="flex justify-between"><span>Item Total:</span><b>₹{itemsTotal}</b></div>
                    <div className="flex justify-between"><span>Delivery Fee ({cartDropMode}):</span><b>₹{delFee}</b></div>
                    <div className="flex justify-between"><span>Restaurant GST (5% • CGST+SGST):</span><b>₹{gstInr}</b></div>
                    {riderTip > 0 && <div className="flex justify-between"><span>Delivery Partner Tip:</span><b>₹{riderTip}</b></div>}
                    <div className="flex justify-between"><span>Packaging &amp; Platform Fee:</span><b className="text-emerald-700">₹0</b></div>
                    {discount > 0 && <div className="flex justify-between text-emerald-700"><span>Promo Discount:</span><b>- ₹{discount}</b></div>}
                    <div className="flex justify-between border-t border-stone-200 pt-1.5 text-sm font-extrabold"><span>To Pay:</span><span className="text-[#F97316]">₹{grandTotal}</span></div>
                  </div>

                  <div className="space-y-2">
                    <div className="font-extrabold text-stone-800">💳 Choose Payment Method (Online / Cash)</div>
                    <div className="grid grid-cols-1 gap-1.5">
                      {[
                        { id: 'UPI', label: 'UPI (Google Pay, PhonePe, Paytm, BHIM)', badge: 'INSTANT' },
                        { id: 'CARD', label: 'Credit / Debit Card', badge: 'VISA / MC' },
                        { id: 'NETBANKING', label: 'NetBanking (HDFC, ICICI, SBI, Axis)', badge: 'ONLINE' },
                        { id: 'WALLET', label: `Nom Nom Wallet (Balance: ₹${walletBal})`, badge: '0 FEE' },
                        { id: 'COD', label: 'Cash / UPI on Delivery', badge: 'CASH / COD' },
                      ].map((pm) => (
                        <div
                          key={pm.id}
                          onClick={() => setPaymentMethod(pm.id)}
                          className={`p-2.5 rounded-xl border cursor-pointer flex justify-between items-center ${paymentMethod === pm.id ? 'bg-orange-50 border-[#F97316]' : 'bg-white border-stone-200'}`}
                        >
                          <div className="flex items-center gap-2 font-bold">
                            <input type="radio" checked={paymentMethod === pm.id} onChange={() => setPaymentMethod(pm.id)} />
                            <span>{pm.label}</span>
                          </div>
                          <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 text-[10px] font-bold">{pm.badge}</span>
                        </div>
                      ))}
                    </div>

                    {paymentMethod === 'UPI' && (
                      <div className="p-2.5 rounded-xl bg-stone-50 border space-y-2">
                        <div className="flex gap-1.5">
                          {['GPay', 'PhonePe', 'Paytm', 'BHIM'].map((app) => (
                            <button key={app} onClick={() => setUpiApp(app)} className={`flex-1 py-1.5 rounded-lg border font-bold ${upiApp === app ? 'brand-grad text-white border-transparent' : 'bg-white text-stone-700'}`}>{app}</button>
                          ))}
                        </div>
                        <input value={upiIdInput} onChange={(e) => setUpiIdInput(e.target.value)} placeholder="Or enter UPI ID (e.g. name@okaxis)" className="w-full px-3 py-1.5 rounded-xl border bg-white font-semibold" />
                      </div>
                    )}

                    {paymentMethod === 'CARD' && (
                      <div className="p-2.5 rounded-xl bg-stone-50 border grid grid-cols-2 gap-2">
                        <input value={cardLast4} onChange={(e) => setCardLast4(e.target.value)} placeholder="Card Number (4242...)" className="col-span-2 px-3 py-1.5 rounded-xl border bg-white font-semibold" />
                        <input defaultValue="12/28" placeholder="MM/YY" className="px-3 py-1.5 rounded-xl border bg-white font-semibold" />
                        <input type="password" defaultValue="123" placeholder="CVV" className="px-3 py-1.5 rounded-xl border bg-white font-semibold" />
                      </div>
                    )}
                  </div>

                  <button
                    disabled={placingOrder}
                    onClick={placeCartOrder}
                    className="w-full py-3 rounded-xl brand-grad text-white font-extrabold text-sm shadow-lg"
                  >
                    {placingOrder ? 'Processing...' : paymentMethod === 'COD' ? `Place COD Order • ₹${grandTotal} →` : `Pay ₹${grandTotal} (${paymentMethod}) & Place Order →`}
                  </button>
                </div>
              ) : (
                <div className="space-y-4 text-center py-2">
                  <div className="w-14 h-14 mx-auto rounded-full bg-emerald-100 text-[#16A34A] flex items-center justify-center text-2xl font-extrabold">✓</div>
                  <div>
                    <h4 className="font-extrabold text-lg text-stone-900">Order Confirmed!</h4>
                    <p className="text-xs text-stone-500 mt-0.5">Paid via {paymentMethod} • Kitchen notified with 66.2°C Thermal SLA</p>
                  </div>
                  <div className="space-y-2 text-left text-xs">
                    {confirmedOrders.map((o) => (
                      <div key={o.orderId} className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 flex justify-between items-center">
                        <div>
                          <b>{o.dishName || o.itemName}</b>
                          <div className="text-stone-600">#{o.orderId} {o.lockerOtp ? `• Locker OTP: ${o.lockerOtp}` : ''}</div>
                        </div>
                        <button
                          onClick={() => {
                            setCheckoutOpen(false);
                            setSelectedOrderId(o.orderId);
                            setOrderModalTab('track');
                          }}
                          className="px-3 py-1.5 rounded-lg brand-grad text-white font-bold"
                        >
                          📍 Track Live
                        </button>
                      </div>
                    ))}
                  </div>
                  <button
                    onClick={() => {
                      setCheckoutOpen(false);
                      document.getElementById('my-orders-sec')?.scrollIntoView({ behavior: 'smooth' });
                    }}
                    className="w-full py-2.5 rounded-xl bg-stone-900 text-white font-extrabold text-xs"
                  >
                    Done • View My Orders
                  </button>
                </div>
              )}
            </div>
          </div>
        );
      })()}

      {/* Swiggy/Zomato Order Tracking, Bill & Support Modal */}
      {selectedOrder && (() => {
        const orderTickets = (state.supportTickets || []).filter((t) => t.orderId === selectedOrder.orderId);
        const stages = ['CONFIRMED', 'PREPARING', 'DISPATCHED', 'FULFILLED'];
        const norm = String(selectedOrder.status || 'CONFIRMED').toUpperCase();
        const activeIdx = Math.max(0, stages.indexOf(norm));
        return (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="card w-full max-w-lg p-6 space-y-4 max-h-[90vh] overflow-y-auto">
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="font-extrabold text-base text-stone-950">{selectedOrder.itemName || selectedOrder.dishName}</h3>
                  <p className="text-xs text-stone-500">Order #{selectedOrder.orderId.slice(0, 10)} • {selectedOrder.dropMode}</p>
                </div>
                <button onClick={() => setSelectedOrderId('')} className="text-stone-400 hover:text-stone-800 font-bold">✕</button>
              </div>

              <div className="grid grid-cols-3 gap-2 p-1 rounded-xl bg-stone-100 text-xs font-extrabold">
                <button onClick={() => setOrderModalTab('track')} className={`py-2 rounded-lg ${orderModalTab === 'track' ? 'bg-white shadow text-stone-950' : 'text-stone-500'}`}>📍 Live Track</button>
                <button onClick={() => setOrderModalTab('bill')} className={`py-2 rounded-lg ${orderModalTab === 'bill' ? 'bg-white shadow text-stone-950' : 'text-stone-500'}`}>🧾 View Bill</button>
                <button onClick={() => setOrderModalTab('help')} className={`py-2 rounded-lg ${orderModalTab === 'help' ? 'bg-white shadow text-stone-950' : 'text-stone-500'}`}>🎧 Support ({orderTickets.length})</button>
              </div>

              {orderModalTab === 'track' && (() => {
                const riderLocation = liveTracking?.riderLocation;
                const mapsHref = riderLocation
                  ? `https://www.google.com/maps/dir/?api=1&origin=${riderLocation.lat},${riderLocation.lon}&destination=${coords?.lat || ''},${coords?.lon || ''}`
                  : null;
                return (
                <div className="space-y-3 text-xs">
                  <div className="rounded-2xl border border-stone-200 bg-[#ECFDF5] p-4 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <div className="font-extrabold text-stone-900">{liveTracking?.phase || (trackingError ? 'Live tracking unavailable' : 'Loading live order status…')}</div>
                      {liveTracking?.etaMinutes !== undefined && liveTracking?.etaMinutes !== null && (
                        <span className="px-2 py-1 rounded-full bg-white text-emerald-800 font-extrabold">ETA {liveTracking.etaMinutes} min</span>
                      )}
                    </div>
                    {trackingError && <p className="text-rose-700">Could not refresh tracking: {trackingError}</p>}
                    {riderLocation ? (
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span>Rider location: {Number(riderLocation.lat).toFixed(5)}, {Number(riderLocation.lon).toFixed(5)}</span>
                        <a href={mapsHref} target="_blank" rel="noreferrer" className="font-bold underline">Open Maps ↗</a>
                      </div>
                    ) : (
                      <p className="text-stone-600">Rider GPS is not currently shared. Order status refreshes automatically every 15 seconds.</p>
                    )}
                    {liveTracking?.routeUpdatedAt && <p className="text-[10px] text-stone-500">Last route update: {new Date(liveTracking.routeUpdatedAt).toLocaleTimeString()}</p>}
                  </div>

                  <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 flex justify-between items-center font-bold text-emerald-800">
                    <span>🌡️ IoT Thermal Crate: {liveTracking?.crateTempCelsius ?? '—'}°C</span>
                    {selectedOrder.lockerOtp && <span className="px-2.5 py-1 rounded-lg bg-white border border-emerald-300">Locker OTP: {selectedOrder.lockerOtp}</span>}
                  </div>
                  <div className="space-y-2.5 pl-2">
                    {[
                      { title: 'Order Confirmed', desc: 'Your order is locked in the Meal Wave batch.' },
                      { title: 'Kitchen Preparing', desc: 'Freshly cooked with Dine-In Price Parity.' },
                      { title: 'Dispatched / At Gate Hub', desc: `Rider en route (${selectedOrder.dropMode}).` },
                      { title: 'Delivered / Fulfilled', desc: 'Enjoy your hot meal! Cashback credited.' },
                    ].map((st, idx) => (
                      <div key={st.title} className="flex items-start gap-3">
                        <div className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-extrabold shrink-0 ${norm === 'CANCELLED' ? 'bg-rose-100 text-rose-700' : idx <= activeIdx ? 'bg-emerald-600 text-white' : 'bg-stone-200 text-stone-500'}`}>
                          {idx <= activeIdx && norm !== 'CANCELLED' ? '✓' : idx + 1}
                        </div>
                        <div>
                          <div className={`font-extrabold ${idx <= activeIdx && norm !== 'CANCELLED' ? 'text-stone-900' : 'text-stone-400'}`}>{st.title}</div>
                          <div className="text-[11px] text-stone-500">{st.desc}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
                );
              })()}

              {orderModalTab === 'bill' && (() => {
                const rest = (state.outlets || []).find((out) => out.outletId === selectedOrder.outletId);
                const itemTotal = Number((selectedOrder.subtotal ?? selectedOrder.basePrice ?? selectedOrder.finalPayable ?? 0).toFixed(2));
                const delFee = Number((selectedOrder.deliveryFee ?? (selectedOrder.dropMode === 'HUB_DROP' ? 0 : 20)).toFixed(2));
                const gstTotal = Number((selectedOrder.gstInr ?? 0).toFixed(2));
                const halfGst = Number((gstTotal / 2).toFixed(2));
                const savedAmt = Math.max(25, Math.round(itemTotal * 0.25) + (delFee === 0 ? 55 : 35));
                return (
                <div className="space-y-3 text-xs">
                  <div className="rounded-2xl border border-stone-200 overflow-hidden bg-white shadow-sm">
                    <div className="h-1.5 w-full brand-grad" />
                    <div className="p-3.5 flex justify-between items-center border-b border-stone-100">
                      <div className="flex items-center gap-2.5">
                        <img src="/images/nomnom_logo.png" alt="Nom Nom" className="w-9 h-9 object-contain bg-orange-50 rounded-xl p-1 border border-orange-100" />
                        <div>
                          <div className="font-extrabold text-stone-950">{rest?.name || 'Nom Nom Partner Kitchen'}</div>
                          <div className="text-[10px] text-stone-500">FSSAI: 11223344005566 • INV-{selectedOrder.orderId.replace(/^ord_/, '').toUpperCase()}</div>
                        </div>
                      </div>
                      <span className="px-2.5 py-1 rounded-full bg-emerald-100 text-[#16A34A] text-[10px] font-extrabold">
                        {selectedOrder.paymentMethod === 'COD' ? 'PAY ON DELIVERY' : '✓ PAID'}
                      </span>
                    </div>
                    <div className="p-3.5 space-y-1.5 bg-stone-50/70">
                      <div className="flex justify-between"><span>{selectedOrder.dishName || selectedOrder.itemName} × {selectedOrder.quantity || selectedOrder.qty || 1} <span className="text-stone-400">(HSN 996331)</span></span><b>₹{itemTotal.toFixed(2)}</b></div>
                      <div className="flex justify-between"><span>Delivery Partner Fee ({selectedOrder.dropMode})</span><b>₹{delFee.toFixed(2)}</b></div>
                      <div className="flex justify-between"><span>Packaging &amp; Platform Fee</span><b className="text-emerald-700">₹0.00</b></div>
                      <div className="flex justify-between text-stone-600"><span>CGST (2.5%) + SGST (2.5%)</span><b>₹{halfGst.toFixed(2)} + ₹{halfGst.toFixed(2)}</b></div>
                      <div className="flex justify-between text-emerald-700"><span>Meal Wave Cashback</span><b>₹{(selectedOrder.cashbackInr || 0).toFixed(2)}</b></div>
                      <div className="flex justify-between border-t border-stone-200 pt-2 text-sm font-extrabold">
                        <span>Grand Total ({selectedOrder.paymentMethod || 'ONLINE_UPI'})</span>
                        <span className="text-[#16A34A]">₹{Number(selectedOrder.finalPayable).toFixed(2)}</span>
                      </div>
                    </div>
                    <div className="px-3.5 py-2 bg-orange-50 border-t border-orange-100 text-[11px] font-bold text-[#EA580C]">
                      🎉 You saved ~₹{savedAmt} vs legacy apps (Dine-In Parity + ₹0 Packaging)
                    </div>
                  </div>
                  <button onClick={() => downloadOrderBill(selectedOrder)} className="w-full py-2.5 rounded-xl brand-grad text-white font-extrabold text-xs shadow">⬇ Download PDF Tax Invoice (with Logo)</button>
                </div>
                );
              })()}

              {orderModalTab === 'help' && (
                <div className="space-y-3 text-xs">
                  <div className="space-y-2 p-3.5 rounded-2xl bg-stone-50 border border-stone-200">
                    <label className="font-bold text-stone-700">Select Issue Category</label>
                    <select value={supportIssueType} onChange={(e) => setSupportIssueType(e.target.value)} className="w-full px-3 py-2 rounded-xl border bg-white font-semibold">
                      <option value="ITEM_ISSUE">Missing or Wrong Item</option>
                      <option value="THERMAL_ISSUE">Food Arrived Cold (&lt;55°C)</option>
                      <option value="DELIVERY_DELAY">Delivery Delayed</option>
                      <option value="REFUND_QUERY">Payment / Cashback Query</option>
                    </select>
                    <textarea value={supportDesc} onChange={(e) => setSupportDesc(e.target.value)} placeholder="Describe your order issue..." rows={2} className="w-full px-3 py-2 rounded-xl border bg-white font-semibold" />
                    <div className="space-y-2">
                      <label className="block font-bold text-stone-700">📷 Upload Food / Package Photo (Visible to Admin)</label>
                      <div className="flex items-center gap-2">
                        <input type="file" accept="image/*" onChange={handleSupportPhotoUpload} className="text-[11px] flex-1" />
                        {supportPhoto && (
                          <button type="button" onClick={() => setSupportPhoto('')} className="px-2 py-1 rounded-lg bg-red-50 text-red-600 font-bold text-[11px]">Remove</button>
                        )}
                      </div>
                      {supportPhoto && (
                        <img src={supportPhoto} alt="Uploaded issue preview" className="w-24 h-24 rounded-xl object-cover border border-stone-300 shadow-sm" />
                      )}
                    </div>
                    <button
                      onClick={async () => {
                        await api('/v1/support/tickets', 'POST', {
                          orderId: selectedOrder.orderId,
                          userId: authUser,
                          issueType: supportIssueType,
                          description: supportDesc.trim() || `${supportIssueType} on ${selectedOrder.itemName || selectedOrder.dishName}`,
                          photoDataUrl: supportPhoto || null,
                        });
                        setSupportDesc('');
                        setSupportPhoto('');
                        showToast('🎫 Support Ticket & Photo sent to Admin!');
                        refreshAll(authUser);
                      }}
                      className="w-full py-2.5 rounded-xl brand-grad text-white font-extrabold"
                    >
                      Raise Support Ticket →
                    </button>
                  </div>

                  {orderTickets.length > 0 && (
                    <div className="space-y-2">
                      <div className="font-extrabold text-stone-700">Tickets for this Order ({orderTickets.length})</div>
                      {orderTickets.map((t) => (
                        <div key={t.ticketId} className="p-2.5 rounded-xl bg-white border flex justify-between items-center gap-2">
                          <div className="flex items-center gap-2">
                            {t.photoDataUrl && <img src={t.photoDataUrl} alt="Ticket evidence" className="w-10 h-10 rounded-lg object-cover border" />}
                            <div><b>{t.issueType}</b> <div className="text-[11px] text-stone-500">{t.description}</div></div>
                          </div>
                          <span className={`px-2 py-0.5 rounded-full font-bold ${t.status === 'RESOLVED' ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}`}>{t.status}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        );
      })()}

      {/* Swiggy / Zomato Delivery Address Manager Modal */}
      {showAddrModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="card max-w-lg w-full p-6 space-y-4 relative max-h-[90vh] overflow-y-auto">
            <button onClick={() => setShowAddrModal(false)} className="absolute top-4 right-4 w-8 h-8 rounded-full bg-stone-100 hover:bg-stone-200 text-xs font-bold">✕</button>
            <div>
              <h2 className="text-lg font-extrabold">📍 Saved &amp; New Delivery Addresses</h2>
              <p className="text-[11px] text-stone-500">Select a saved address or add your Home / Work address</p>
            </div>

            <button onClick={() => { detectLiveLocation(); setShowAddrModal(false); }} className="w-full py-2.5 px-4 rounded-xl bg-orange-50 hover:bg-orange-100 border border-orange-200 text-[#F97316] text-xs font-extrabold">
              {detectingLoc ? 'Detecting GPS...' : '🎯 Use My Current Live GPS Location'}
            </button>

            {authUser && (currentUserObj?.addresses || []).length > 0 && (
              <div className="space-y-2">
                <div className="text-xs font-extrabold text-stone-700">Saved Addresses ({currentUserObj.addresses.length})</div>
                <div className="space-y-2 max-h-40 overflow-auto">
                  {currentUserObj.addresses.map((a) => (
                    <div
                      key={a.addressId}
                      onClick={() => { setCustomAddress(a.label); setShowAddrModal(false); showToast(`📍 Delivering to ${a.label}`); }}
                      className="p-3 rounded-xl bg-stone-50 hover:bg-orange-50 border border-stone-200 cursor-pointer flex justify-between items-center gap-2 text-xs"
                    >
                      <div>
                        <div className="flex items-center gap-1.5">
                          <span className="px-2 py-0.5 rounded-full bg-white border text-[10px] font-extrabold">{a.tag === 'Work' ? '💼 Work' : a.tag === 'Other' ? '📍 Other' : '🏠 Home'}</span>
                          {a.isHubDropEligible && <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 text-[10px] font-bold">₹0 Hub Eligible</span>}
                        </div>
                        <div className="font-bold text-stone-800 mt-1">{a.label}</div>
                      </div>
                      <span className="text-[#F97316] font-extrabold shrink-0">Deliver Here →</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="space-y-2.5 pt-2 border-t border-stone-100 text-xs">
              <div className="font-extrabold text-stone-800">+ Add New Address</div>
              <div className="flex gap-2">
                {['Home', 'Work', 'Other'].map((tag) => (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => setAddrTag(tag)}
                    className={`flex-1 py-1.5 rounded-xl border font-bold ${addrTag === tag ? 'brand-grad text-white border-transparent' : 'bg-stone-50 text-stone-700 border-stone-200'}`}
                  >
                    {tag === 'Home' ? '🏠 Home' : tag === 'Work' ? '💼 Work' : '📍 Other'}
                  </button>
                ))}
              </div>
              <input value={addrFlat} onChange={(e) => setAddrFlat(e.target.value)} placeholder="House / Flat / Block / Tower No. (e.g. Flat 402, Tower B)" className="w-full px-3.5 py-2 rounded-xl border border-stone-300 font-semibold" />
              <input value={manualAddr} onChange={(e) => setManualAddr(e.target.value)} placeholder="Society, Sector, Road or City * (e.g. Sector 78, Noida)" className="w-full px-3.5 py-2 rounded-xl border border-stone-300 font-semibold" />
              <input value={addrLandmark} onChange={(e) => setAddrLandmark(e.target.value)} placeholder="Landmark / Directions (Optional, e.g. Near Main Gate Hub)" className="w-full px-3.5 py-2 rounded-xl border border-stone-300 font-semibold" />
              <button
                onClick={async () => {
                  const fullLabel = [addrFlat.trim(), manualAddr.trim(), addrLandmark.trim()].filter(Boolean).join(', ');
                  if (!fullLabel) return;
                  if (authUser) {
                    await api('/v1/users/addresses', 'POST', {
                      userId: authUser,
                      tag: addrTag,
                      flatNo: addrFlat.trim(),
                      area: manualAddr.trim(),
                      landmark: addrLandmark.trim(),
                      label: fullLabel,
                    }).catch(() => {});
                    refreshAll(authUser);
                  }
                  setCustomAddress(fullLabel);
                  setAddrFlat('');
                  setManualAddr('');
                  setAddrLandmark('');
                  setShowAddrModal(false);
                  showToast(`📍 Saved & set delivery to ${fullLabel}`);
                }}
                className="w-full py-2.5 rounded-xl brand-grad text-white font-extrabold text-xs shadow"
              >
                Save Address &amp; Deliver Here →
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Swiggy One / Zomato Gold Style MealPass Gold Modal */}
      {showMealPassModal && (
        <div className="fixed inset-0 bg-black/55 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="card max-w-lg w-full max-h-[88vh] overflow-y-auto rounded-3xl shadow-2xl relative">
            <div className="brand-grad text-white p-5 pr-12 space-y-1.5 relative">
              <button onClick={() => setShowMealPassModal(false)} className="absolute top-4 right-4 w-8 h-8 rounded-full bg-white/20 hover:bg-white/30 text-white text-xs font-bold flex items-center justify-center">✕</button>
              <span className="inline-block px-2.5 py-0.5 rounded-full bg-white/20 text-[10px] font-extrabold uppercase tracking-widest">★ NOM NOM MEALPASS GOLD</span>
              <h2 className="text-lg font-black leading-snug">Unlimited ₹0 Gate Hub Delivery &amp; 15% Cashback</h2>
              <p className="text-[11px] text-white/90">Automated daily lunch &amp; dinner waves at ₹99/meal with Dine-In Price Parity.</p>
            </div>
            <div className="p-5 space-y-3.5 text-xs">
              {activeMealPass && (
                <div className="p-3 rounded-2xl bg-emerald-50 border border-emerald-200 flex justify-between items-center">
                  <div>
                    <div className="font-extrabold text-emerald-900">✓ Active Gold Membership</div>
                    <div className="text-emerald-700 text-[11px]">{activeMealPass.planType} • Slot {activeMealPass.slotTime} • ₹{activeMealPass.pricePerMealInr}/day</div>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-emerald-600 text-white font-extrabold text-[10px]">ACTIVE</span>
                </div>
              )}

              <div className="space-y-2">
                <div className="font-extrabold text-stone-800">Select MealPass Gold Plan</div>
                {[
                  { id: 'WEEKDAY_LUNCH', title: 'Weekday Lunch Gold', price: '₹99/day', desc: 'Hot lunch wave at your society / tech-park hub' },
                  { id: 'WEEKDAY_DINNER', title: 'Weekday Dinner Gold', price: '₹99/day', desc: 'Zero-packaging steel-tiffin dinner waves' },
                  { id: 'ALL_DAY_GOLD', title: 'All-Day Unlimited Gold', price: '₹179/day', desc: 'Lunch + Dinner + 15% extra Tier cashback' },
                ].map((p) => (
                  <div
                    key={p.id}
                    onClick={() => setMpPlanType(p.id)}
                    className={`p-2.5 rounded-xl border cursor-pointer flex justify-between items-center transition ${mpPlanType === p.id ? 'bg-amber-50 border-amber-400 shadow-sm' : 'bg-stone-50 border-stone-200 hover:bg-stone-100'}`}
                  >
                    <div className="flex items-center gap-2.5">
                      <input type="radio" checked={mpPlanType === p.id} onChange={() => setMpPlanType(p.id)} />
                      <div>
                        <div className="font-extrabold text-stone-900">{p.title}</div>
                        <div className="text-[11px] text-stone-500">{p.desc}</div>
                      </div>
                    </div>
                    <span className="font-extrabold text-[#F97316] shrink-0">{p.price}</span>
                  </div>
                ))}
              </div>

              <div>
                <label className="font-bold text-stone-700">Preferred Daily Delivery Slot</label>
                <select value={mpSlotTime} onChange={(e) => setMpSlotTime(e.target.value)} className="w-full mt-1 px-3 py-2 rounded-xl border bg-white font-bold">
                  <option value="13:05">1:05 PM (Afternoon Lunch Wave)</option>
                  <option value="20:15">8:15 PM (Evening Dinner Wave)</option>
                </select>
              </div>

              <button
                onClick={async () => {
                  if (!requireAuth()) return;
                  const mp = await api('/v1/mealpass/subscribe', 'POST', { userId: authUser, planType: mpPlanType, slotTime: mpSlotTime });
                  showToast(`★ MealPass Gold Activated (${mp.planType} • ₹${mp.pricePerMealInr}/day)!`);
                  setShowMealPassModal(false);
                  refreshAll(authUser);
                }}
                className="w-full py-2.5 rounded-xl brand-grad text-white font-extrabold text-sm shadow-lg"
              >
                {activeMealPass ? 'Update MealPass Gold Plan →' : 'Activate MealPass Gold →'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Swiggy / Zomato Customer Profile & Update Modal */}
      {showProfileModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="card max-w-md w-full p-6 space-y-4 relative max-h-[90vh] overflow-y-auto">
            <button onClick={() => setShowProfileModal(false)} className="absolute top-4 right-4 w-8 h-8 rounded-full bg-stone-100 hover:bg-stone-200 text-xs font-bold">✕</button>
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl brand-grad text-white font-black text-lg flex items-center justify-center uppercase shadow">
                {String(displayName || 'U').slice(0, 1)}
              </div>
              <div>
                <h2 className="text-lg font-extrabold text-stone-950">{displayName}</h2>
                <p className="text-xs text-stone-500">ID: {authUser} • Verified Customer</p>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2 text-center text-xs">
              <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200">
                <div className="font-extrabold text-[#16A34A] text-sm">₹{walletBal}</div>
                <div className="text-[10px] text-stone-600">Wallet</div>
              </div>
              <div className="p-2.5 rounded-xl bg-orange-50 border border-orange-200">
                <div className="font-extrabold text-[#F97316] text-sm">{myOrders.length}</div>
                <div className="text-[10px] text-stone-600">Orders</div>
              </div>
              <div className="p-2.5 rounded-xl bg-stone-50 border border-stone-200">
                <div className="font-extrabold text-stone-900 text-sm">{(currentUserObj?.addresses || []).length}</div>
                <div className="text-[10px] text-stone-600">Addresses</div>
              </div>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-stone-600">Full Name</label>
                <input value={profileForm.name} onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })} placeholder="Your full name" className="w-full mt-1 px-3.5 py-2.5 rounded-xl border border-stone-300 font-semibold" />
              </div>
              <div>
                <label className="font-bold text-stone-600">Email Address</label>
                <input type="email" value={profileForm.email} onChange={(e) => setProfileForm({ ...profileForm, email: e.target.value })} placeholder="you@example.com" className="w-full mt-1 px-3.5 py-2.5 rounded-xl border border-stone-300 font-semibold" />
              </div>
              <div>
                <label className="font-bold text-stone-600">Mobile Number</label>
                <input value={profileForm.phone} onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value.replace(/\D/g, '').slice(0, 10) })} placeholder="10-digit mobile number" maxLength={10} className="w-full mt-1 px-3.5 py-2.5 rounded-xl border border-stone-300 font-semibold" />
              </div>
              <div>
                <label className="font-bold text-stone-600">Preferred Delivery Mode</label>
                <select value={profileForm.defaultDropMode} onChange={(e) => setProfileForm({ ...profileForm, defaultDropMode: e.target.value })} className="w-full mt-1 px-3.5 py-2.5 rounded-xl border border-stone-300 font-bold bg-white">
                  <option value="HUB_DROP">⚡ Gate Hub Drop (₹0 Delivery)</option>
                  <option value="DOORSTEP">🛵 Doorstep Delivery (₹20)</option>
                </select>
              </div>
              <button
                onClick={async () => {
                  try {
                    await api('/v1/users/profile', 'PATCH', { userId: authUser, ...profileForm });
                    setCartDropMode(profileForm.defaultDropMode);
                    setShowProfileModal(false);
                    showToast('✅ Profile Updated!');
                    refreshAll(authUser);
                  } catch (e) {
                    showToast(`⚠️ ${e.message}`);
                  }
                }}
                className="w-full py-2.5 rounded-xl brand-grad text-white font-extrabold text-xs shadow-lg"
              >
                Save Profile Changes →
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Dietary Shield Modal */}
      {showDietModal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="card max-w-md w-full p-6 space-y-4">
            <h2 className="text-lg font-extrabold">🛡️ Select Your Dietary Shield</h2>
            <p className="text-xs text-stone-500">Filters all menus &amp; Meal Waves before discovery (editable anytime).</p>
            <div className="grid grid-cols-3 gap-2">
              {['VEG', 'NON_VEG', 'BOTH'].map((m) => (
                <button key={m} onClick={() => setFoodMode(m)} className={`py-2.5 rounded-xl text-xs font-extrabold border ${foodMode === m ? 'brand-grad text-white border-transparent' : 'bg-stone-50 border-stone-200'}`}>{m}</button>
              ))}
            </div>
            <label className="flex items-center gap-2 text-xs font-bold">
              <input type="checkbox" checked={pureVegOnly} onChange={(e) => setPureVegOnly(e.target.checked)} /> Pure Veg Kitchen Only (Cross-Contamination Shield)
            </label>
            <button onClick={() => saveDiet(foodMode, pureVegOnly, isJain)} className="w-full py-2.5 rounded-xl brand-grad text-white font-extrabold text-sm">Save &amp; Explore →</button>
          </div>
        </div>
      )}

      {authUser ? (
        /* Swiggy / Zomato Logged-In App Header + Filter Bar */
        <>
          <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-stone-200 shadow-sm">
            <div className="max-w-7xl mx-auto px-4 md:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="bg-orange-50 rounded-2xl p-1.5 border border-orange-100">
                  <img src="/images/nomnom_logo.png" alt="Nom Nom" className="w-8 h-8 object-contain" />
                </div>
                <span className="font-black text-base sm:text-lg tracking-tight whitespace-nowrap shrink-0">
                  <span className="text-stone-950">NOM</span>{' '}
                  <span className="text-[#059669]">NOM</span>
                </span>
                <button
                  onClick={() => setShowAddrModal(true)}
                  className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl bg-stone-100 hover:bg-orange-50 text-xs font-extrabold text-stone-800 min-w-0 max-w-[190px] sm:max-w-[230px]"
                  title="Change delivery location"
                >
                  <span className="truncate">📍 {detectingLoc ? 'Detecting GPS...' : liveAddress}</span>
                  <span className="text-stone-400 shrink-0">▾</span>
                </button>
              </div>

              <div className="w-full sm:flex-1 min-w-0 max-w-md flex items-center gap-1.5 bg-stone-100 rounded-2xl px-3 py-1.5 border border-stone-200">
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search restaurants, Biryani, Jain Thali..."
                  className="flex-1 min-w-0 bg-transparent text-xs font-semibold text-stone-900 focus:outline-none"
                />
                <button onClick={() => refreshAll(authUser)} className="px-3.5 py-1.5 rounded-xl brand-grad text-white text-xs font-extrabold shrink-0">Search</button>
              </div>

              <div className="w-full sm:w-auto flex flex-wrap items-center justify-between sm:justify-end gap-1.5 sm:gap-2 text-[11px] sm:text-xs font-bold">
                <select aria-label="Preferred language" value={appLang} onChange={(e) => switchLocale(e.target.value)} className="px-2.5 py-1.5 rounded-xl bg-stone-100 border border-stone-200 text-stone-700">
                  {Object.entries(LANGS).map(([code, label]) => <option key={code} value={code}>{label}</option>)}
                </select>
                <button
                  onClick={() => setShowMealPassModal(true)}
                  className={`px-2.5 sm:px-3 py-1.5 sm:py-2 rounded-xl font-extrabold flex items-center gap-1 border whitespace-nowrap shrink-0 ${activeMealPass ? 'bg-amber-100 border-amber-400 text-amber-900' : 'bg-amber-50 hover:bg-amber-100 border-amber-200 text-amber-800'}`}
                >
                  ★ {activeMealPass ? 'Gold Active' : 'MealPass Gold'}
                </button>
                <button
                  onClick={() => document.getElementById('my-orders-sec')?.scrollIntoView({ behavior: 'smooth' })}
                  className="px-2.5 sm:px-3 py-1.5 sm:py-2 rounded-xl bg-stone-100 hover:bg-orange-50 text-stone-800 flex items-center gap-1.5 whitespace-nowrap shrink-0"
                >
                  📦 Orders <span className="px-1.5 py-0.2 rounded-full bg-[#F97316] text-white font-extrabold">{myOrders.length}</span>
                </button>
                <button
                  onClick={() => { if (!requireAuth()) return; setWalletModalOpen(true); }}
                  className="px-2.5 sm:px-3 py-1.5 sm:py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-[#16A34A] font-extrabold whitespace-nowrap shrink-0"
                  title="Top up Nom Nom Wallet"
                >
                  Wallet: ₹{walletBal} +
                </button>
                <div className="relative shrink-0">
                  <button
                    onClick={() => setAcctMenuOpen(!acctMenuOpen)}
                    className="px-2.5 sm:px-3 py-1.5 rounded-xl bg-stone-900 text-white font-extrabold shadow-sm flex items-center gap-1.5 sm:gap-2 whitespace-nowrap"
                  >
                    <span className="w-5 h-5 rounded-full brand-grad text-white text-[10px] flex items-center justify-center uppercase shrink-0">{String(displayName || 'U').slice(0, 1)}</span>
                    <span className="max-w-[85px] sm:max-w-[100px] truncate">{displayName}</span>
                    <span>▾</span>
                  </button>
                  {acctMenuOpen && (
                    <div className="absolute right-0 mt-2 w-56 rounded-2xl bg-white text-stone-900 shadow-2xl border border-stone-200 p-2 z-50 space-y-1 text-xs">
                      <div className="px-3 py-2 border-b border-stone-100">
                        <div className="font-extrabold truncate">{displayName}</div>
                        <div className="text-[11px] text-stone-400">ID: {authUser} • Wallet ₹{walletBal}</div>
                      </div>
                      <button onClick={() => { setAcctMenuOpen(false); openProfileModal(); }} className="w-full text-left px-3 py-2 rounded-xl hover:bg-orange-50 font-bold">👤 My Profile &amp; Edit</button>
                      <button onClick={() => { setAcctMenuOpen(false); document.getElementById('my-orders-sec')?.scrollIntoView({ behavior: 'smooth' }); }} className="w-full text-left px-3 py-2 rounded-xl hover:bg-orange-50 font-bold">📦 My Orders &amp; Tracking</button>
                      <button onClick={() => { setAcctMenuOpen(false); setShowAddrModal(true); }} className="w-full text-left px-3 py-2 rounded-xl hover:bg-orange-50 font-bold">📍 Saved Addresses</button>
                      <button onClick={() => { setAcctMenuOpen(false); setShowDietModal(true); }} className="w-full text-left px-3 py-2 rounded-xl hover:bg-orange-50 font-bold">🛡️ Dietary Preferences</button>
                      <button onClick={() => { setAcctMenuOpen(false); setShowMealPassModal(true); }} className="w-full text-left px-3 py-2 rounded-xl hover:bg-amber-50 font-bold text-amber-800">★ MealPass Gold {activeMealPass ? '(Active)' : '(₹99/day)'}</button>
                      <button onClick={() => { setAcctMenuOpen(false); logout(); }} className="w-full text-left px-3 py-2 rounded-xl hover:bg-red-50 text-red-600 font-extrabold border-t border-stone-100 mt-1">🚪 Sign Out</button>
                    </div>
                  )}
                </div>
              </div>
            </div>
            <div className="max-w-7xl mx-auto px-4 md:px-6 pb-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex flex-wrap gap-1.5">
                {[
                  { label: 'Both', fn: () => saveDiet('BOTH', false, false), active: foodMode === 'BOTH' && !pureVegOnly && !isJain },
                  { label: '● Veg', fn: () => saveDiet('VEG', false, false), active: foodMode === 'VEG' && !pureVegOnly && !isJain },
                  { label: '🛡️ Pure Veg Kitchen', fn: () => saveDiet('VEG', true, false), active: pureVegOnly },
                  { label: '✦ Jain', fn: () => saveDiet('VEG', false, true), active: isJain },
                  { label: '▲ Non-Veg', fn: () => saveDiet('NON_VEG', false, false), active: foodMode === 'NON_VEG' },
                ].map((b) => (
                  <button key={b.label} onClick={b.fn} className={`px-3 py-1 rounded-full text-xs font-extrabold transition ${b.active ? 'brand-grad text-white shadow-sm' : 'bg-stone-100 text-stone-700 hover:bg-stone-200'}`}>{b.label}</button>
                ))}
              </div>
              <div className="text-[11px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full">
                ⚡ ₹0 Gate Hub Drop • 66.2°C IoT Thermal Guarantee
              </div>
            </div>
          </header>
        </>
      ) : (
        /* Guest Marketing Landing Hero (Before Login) */
        <>
        <section className="relative overflow-hidden text-white pb-20 pt-4 px-6 shadow-xl rounded-b-[40px] bg-stone-950">
        <img
          src={REEL_SLIDES[reelIdx].img}
          alt={REEL_SLIDES[reelIdx].title}
          className="absolute inset-0 w-full h-full object-cover opacity-85 animate-kenburns transition-opacity duration-1000"
        />
        <video
          key={REEL_SLIDES[reelIdx].video}
          src={REEL_SLIDES[reelIdx].video}
          autoPlay
          muted
          loop
          playsInline
          poster={REEL_SLIDES[reelIdx].img}
          className="absolute inset-0 w-full h-full object-cover opacity-90 transition-opacity duration-700"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/55 to-black/35" />
        <div className="relative max-w-7xl mx-auto space-y-8">
          <nav className="flex flex-wrap justify-between items-center gap-3">
            <div className="flex items-center gap-3">
              <div className="bg-white/95 rounded-2xl p-1.5 shadow-md">
                <img src="/images/nomnom_logo.png" alt="Nom Nom" className="w-9 h-9 object-contain" />
              </div>
              <span className="font-black text-xl tracking-tight drop-shadow-sm">
                <span className="text-white">NOM</span>{' '}
                <span className="text-emerald-400">NOM</span>
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-2.5 text-xs font-bold">
              <Link to="/mobile-preview" className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/20 text-white flex items-center gap-1.5 shadow-sm transition" title="Download Android App">
                <svg viewBox="0 0 24 24" className="w-4 h-4 shrink-0" fill="none">
                  <path d="M3.6 2.3c-.4.4-.6 1-.6 1.7v16c0 .7.2 1.3.6 1.7l.1.1 9-9v-.2l-9-9-.1-.3z" fill="#32BBFF" />
                  <path d="M15.7 15.1l-3-3v-.2l3-3 .1.1 3.5 2c1 .6 1 1.5 0 2.1l-3.5 2-.1 0z" fill="#FFCE00" />
                  <path d="M15.8 15l-3.1-3.1-9 9c.3.4.9.4 1.5.1l10.6-6z" fill="#F14336" />
                  <path d="M15.8 9L5.2 3c-.6-.3-1.2-.3-1.5.1l9 9 3.1-3.1z" fill="#00F076" />
                </svg>
                <span className="hidden sm:inline">Android App</span>
              </Link>
              <Link to="/mobile-preview" className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/20 text-white flex items-center gap-1.5 shadow-sm transition" title="Download iOS App">
                <svg viewBox="0 0 24 24" className="w-4 h-4 shrink-0" fill="currentColor">
                  <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M15.96 6.33c.67-.81 1.12-1.94.99-3.08-.96.04-2.13.64-2.82 1.45-.61.71-1.15 1.86-1.01 2.96 1.07.08 2.17-.52 2.84-1.33z" />
                </svg>
                <span className="hidden sm:inline">iOS App</span>
              </Link>
              <button onClick={() => setShowDietModal(true)} className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/20 text-white font-bold shadow-sm transition">🛡️ Dietary Shield</button>
              <button onClick={() => setShowAuthModal(true)} className="px-5 py-2 rounded-xl brand-grad text-white font-extrabold shadow-md">Sign In</button>
            </div>
          </nav>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center py-2">
            <div className="lg:col-span-7 space-y-5 text-center lg:text-left">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/15 backdrop-blur-md border border-white/20 text-[11px] font-extrabold uppercase tracking-wider">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                Zero Commission • Dine-In Price Parity • 67°C Thermal SLA
              </div>
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight leading-[1.08] drop-shadow-md">
                Craving something{' '}
                <span className="bg-gradient-to-r from-emerald-300 via-teal-200 to-amber-200 bg-clip-text text-transparent">
                  deliciously fresh?
                </span>
              </h1>
              <p className="text-sm sm:text-base text-white/90 max-w-xl mx-auto lg:mx-0 leading-relaxed">
                Order together in <b>{liveAddress}</b> for ₹0 Gate Hub Drop, piping-hot IoT thermal crates &amp; up to 15% neighbour cashback.
              </p>

              {/* Swiggy Dual Search Pill: Live GPS Location + Dish Search */}
              <div className="bg-white/95 backdrop-blur rounded-2xl p-1.5 shadow-2xl flex flex-col sm:flex-row gap-2 text-stone-900 border border-white/40">
                <button
                  onClick={() => setShowAddrModal(true)}
                  className="sm:w-60 px-4 py-3 rounded-xl bg-stone-50 hover:bg-emerald-50 text-left text-xs font-extrabold flex items-center justify-between border border-stone-200"
                >
                  <span className="truncate">📍 {detectingLoc ? 'Detecting GPS...' : liveAddress}</span>
                  <span className="text-stone-400 ml-1">▾</span>
                </button>
                <div className="flex-1 flex gap-1.5">
                  <input
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search Biryani, Pizza, Burger, Jain Thali..."
                    className="flex-1 px-4 py-2.5 text-sm font-semibold bg-transparent focus:outline-none"
                  />
                  <button onClick={() => refreshAll(authUser || 'guest')} className="px-6 py-2.5 rounded-xl brand-grad text-white text-xs font-extrabold">Search</button>
                </div>
              </div>

              <div className="flex flex-wrap justify-center lg:justify-start gap-2">
                {[
                  { label: 'Both', fn: () => saveDiet('BOTH', false, false), active: foodMode === 'BOTH' && !pureVegOnly && !isJain },
                  { label: '● Veg', fn: () => saveDiet('VEG', false, false), active: foodMode === 'VEG' && !pureVegOnly && !isJain },
                  { label: '🛡️ Pure Veg Kitchen', fn: () => saveDiet('VEG', true, false), active: pureVegOnly },
                  { label: '✦ Jain', fn: () => saveDiet('VEG', false, true), active: isJain },
                  { label: '▲ Non-Veg', fn: () => saveDiet('NON_VEG', false, false), active: foodMode === 'NON_VEG' },
                ].map((b) => (
                  <button key={b.label} onClick={b.fn} className={`px-3.5 py-1.5 rounded-full text-xs font-extrabold transition ${b.active ? 'bg-white text-stone-950 shadow' : 'bg-black/30 text-white hover:bg-black/45 border border-white/15'}`}>{b.label}</button>
                ))}
              </div>
            </div>

            {/* Creative Right Column: Floating Circular Gourmet Dish Orbit */}
            <div className="lg:col-span-5 flex justify-center py-4">
              <div className="relative w-72 h-72 sm:w-80 sm:h-80 flex items-center justify-center">
                {/* Ambient Orbit Rings */}
                <div className="absolute inset-0 rounded-full border border-dashed border-emerald-300/35 animate-spin" style={{ animationDuration: '32s' }} />
                <div className="absolute inset-4 rounded-full border border-white/15" />

                {/* Center Circular Dish Plate */}
                <div className="relative w-56 h-56 sm:w-64 sm:h-64 rounded-full overflow-hidden border-4 border-white/40 shadow-[0_24px_60px_-12px_rgba(16,185,129,0.55)] group">
                  <img src={REEL_SLIDES[reelIdx].img} alt={REEL_SLIDES[reelIdx].title} className="w-full h-full object-cover animate-kenburns" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent" />
                  <div className="absolute bottom-4 left-4 right-4 text-center space-y-1.5">
                    <div className="text-xs font-black text-white leading-tight drop-shadow">{REEL_SLIDES[reelIdx].title}</div>
                    <button onClick={() => joinWave('HUB_DROP', 1)} className="px-4 py-1.5 rounded-full brand-grad text-white text-[11px] font-extrabold shadow-lg">
                      Order ₹0 Del →
                    </button>
                  </div>
                </div>

                {/* Floating Interactive Satellite Dish Pills */}
                <button
                  onClick={() => setReelIdx(0)}
                  className="animate-float absolute -top-1 -left-2 px-3 py-1.5 rounded-2xl bg-white/95 text-stone-900 shadow-xl text-[11px] font-extrabold flex items-center gap-1.5 border border-white"
                >
                  <span>🍛</span> Biryani • ₹260
                </button>
                <button
                  onClick={() => setReelIdx(1)}
                  className="animate-float absolute top-4 right-0 sm:-right-4 px-3 py-1.5 rounded-2xl bg-emerald-950/90 text-emerald-200 shadow-xl text-[11px] font-extrabold border border-emerald-400/40"
                >
                  🌡️ 67.2°C Thermal Crate
                </button>
                <button
                  onClick={() => setReelIdx(2)}
                  className="animate-float absolute bottom-4 left-0 sm:-left-4 px-3 py-1.5 rounded-2xl bg-white/95 text-stone-900 shadow-xl text-[11px] font-extrabold flex items-center gap-1.5 border border-white"
                >
                  <span>🥗</span> Pure Veg Thali • ₹220
                </button>
                <button
                  onClick={() => setReelIdx(3)}
                  className="animate-float absolute -bottom-2 right-0 px-3 py-1.5 rounded-2xl bg-white/95 text-emerald-700 shadow-xl text-[11px] font-extrabold border border-emerald-200"
                >
                  💸 Save ₹156 vs Legacy
                </button>
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* Floating 3 Service Cards Dock */}
      <div className="-mt-10 relative z-10 max-w-7xl w-full mx-auto px-3.5 sm:px-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div onClick={() => document.getElementById('discovery-sec')?.scrollIntoView({ behavior: 'smooth' })} className="cursor-pointer bg-white text-stone-900 rounded-3xl p-5 shadow-xl border border-emerald-100 hover:-translate-y-1 transition flex justify-between items-center">
            <div>
              <div className="font-extrabold text-base tracking-tight">MEAL WAVES</div>
              <div className="text-xs text-stone-500 font-semibold">ORDER WITH NEIGHBOURS</div>
              <span className="inline-block mt-2 px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-700 text-[11px] font-extrabold">UP TO 15% TIER CASHBACK</span>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-emerald-50 border border-emerald-200/70 flex items-center justify-center text-emerald-700 shrink-0">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" className="w-6 h-6"><path d="M2 12c2-3 4-3 6 0s4 3 6 0 4-3 6 0M2 17c2-3 4-3 6 0s4 3 6 0 4-3 6 0" /></svg>
            </div>
          </div>
          <div onClick={() => joinWave('HUB_DROP', 1)} className="cursor-pointer bg-white text-stone-900 rounded-3xl p-5 shadow-xl border border-emerald-100 hover:-translate-y-1 transition flex justify-between items-center">
            <div>
              <div className="font-extrabold text-base tracking-tight">10-MIN HOT-ZONES</div>
              <div className="text-xs text-stone-500 font-semibold">PRE-STAGED THERMAL CRATES</div>
              <span className="inline-block mt-2 px-2.5 py-0.5 rounded-full bg-emerald-100 text-[#059669] text-[11px] font-extrabold">₹0 GATE HUB DROP</span>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-emerald-50 border border-emerald-200/70 flex items-center justify-center text-[#059669] shrink-0">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" /></svg>
            </div>
          </div>
          <div onClick={async () => { if (!requireAuth()) return; const res = await api('/v1/feast-cart/checkout', 'POST', { userId: authUser, dropMode: 'HUB_DROP', steelTiffinOptIn: true, items: [{ outletId: 'out_paradise_78', itemId: 'itm_paneer_biryani', qty: 1 }, { outletId: 'out_satvik_78', itemId: 'itm_jain_thali', qty: 1 }] }); showToast(`🍽️ Feast Cart (${res.outletsCount} outlets, ₹0 Del)!`); refreshAll(authUser); }} className="cursor-pointer bg-white text-stone-900 rounded-3xl p-5 shadow-xl border border-teal-100 hover:-translate-y-1 transition flex justify-between items-center">
            <div>
              <div className="font-extrabold text-base tracking-tight">FEAST CART</div>
              <div className="text-xs text-stone-500 font-semibold">UP TO 3 CORRIDOR OUTLETS</div>
              <span className="inline-block mt-2 px-2.5 py-0.5 rounded-full bg-teal-100 text-teal-800 text-[11px] font-extrabold">1 RIDER • 1 DELIVERY FEE</span>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-teal-50 border border-teal-200/70 flex items-center justify-center text-teal-700 shrink-0">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4zM3 6h18M16 10a4 4 0 0 1-8 0" /></svg>
            </div>
          </div>
        </div>
      </div>
      </>
      )}

      <main className="max-w-7xl w-full mx-auto px-3.5 py-5 sm:p-6 space-y-8 sm:space-y-10">
        {/* Continuous Running Ticker (Guest Landing Only) */}
        {!authUser && (
          <section>
            <div className="overflow-hidden rounded-2xl bg-white/95 border border-emerald-200/70 py-2.5 shadow-sm">
              <div className="animate-marquee gap-8 text-xs font-extrabold text-stone-800 px-4">
                {[
                  '🔥 3 neighbours in your zone ordering Chicken Biryani (Save ₹25)',
                  '🛡️ 100% Pure Veg Kitchen Shield Verified',
                  '⚡ 10-Min Hot-Zone Pre-Staged Thermal Crates (67°C)',
                  '₹0 Society Gate Hub Drop • Zero Commission Dine-In Parity',
                  '♻️ Zero-Plastic Steel-Tiffin Mesh Available',
                  '🔥 3 neighbours in your zone ordering Chicken Biryani (Save ₹25)',
                  '🛡️ 100% Pure Veg Kitchen Shield Verified',
                  '⚡ 10-Min Hot-Zone Pre-Staged Thermal Crates (67°C)',
                ].map((msg, i) => (
                  <span key={i} className="whitespace-nowrap">{msg}</span>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* Swiggy-Style "What's on your mind?" Category Strip */}
        <section className="space-y-4">
          <div className="flex flex-wrap justify-between items-center gap-1">
            <h2 className="text-lg sm:text-xl font-extrabold text-stone-900">What&apos;s on your mind?</h2>
            <span className="text-[11px] sm:text-xs font-bold text-stone-500">Dine-In Price Parity Guaranteed</span>
          </div>
          <div className="flex gap-4 overflow-x-auto pb-2 select-none">
            {[
              { label: 'All Dishes', q: '', mode: 'BOTH', pv: false, img: DEFAULT_DISH_IMG },
              { label: 'Biryani', q: 'Biryani', img: DISH_IMAGES.itm_biryani },
              { label: 'Pizza', q: 'Pizza', img: DISH_IMAGES.itm_pizza },
              { label: 'Burger', q: 'Burger', img: DISH_IMAGES.itm_burger },
              { label: 'North Indian', q: 'Butter', img: DISH_IMAGES.itm_butter_chicken },
              { label: 'South Indian', q: 'Dosa', img: DISH_IMAGES.itm_dosa },
              { label: 'Chinese', q: 'Noodles', img: DISH_IMAGES.itm_noodles },
              { label: 'Momos', q: 'Momos', img: DISH_IMAGES.itm_momos },
              { label: 'Rolls', q: 'Roll', img: DISH_IMAGES.itm_roll },
              { label: 'Chaat', q: 'Chaat', img: DISH_IMAGES.itm_chaat },
              { label: 'Thali', q: 'Thali', img: DISH_IMAGES.itm_jain_thali },
              { label: 'Jain Special', q: 'Jain', img: DISH_IMAGES.itm_jain_thali },
              { label: 'Fries & Snacks', q: 'Fries', img: DISH_IMAGES.itm_fries },
              { label: 'Desserts', q: 'Dessert', img: DISH_IMAGES.itm_dessert },
              { label: 'Chai & Drinks', q: 'Chai', img: DISH_IMAGES.itm_chai },
              { label: 'Pure Veg', q: '', mode: 'VEG', pv: true, img: DISH_IMAGES.itm_paneer_biryani },
            ].map((cat) => (
              <button
                key={cat.label}
                onClick={() => {
                  setQuery(cat.q);
                  if (cat.mode) saveDiet(cat.mode, Boolean(cat.pv), false);
                  else refreshAll(authUser || 'guest', foodMode, pureVegOnly, isJain, cat.q);
                }}
                className="group flex flex-col items-center gap-2 p-2 rounded-2xl hover:bg-white transition shrink-0 min-w-[92px]"
              >
                <img src={cat.img} alt={cat.label} className="w-20 h-20 rounded-full object-cover shadow-md group-hover:scale-105 transition border-2 border-white" />
                <span className="text-xs font-extrabold text-stone-800 whitespace-nowrap">{cat.label}</span>
              </button>
            ))}
          </div>
        </section>

        {/* 10-Min Hot-Zone Pre-Staged Micro-Waves */}
        {hotZones.length > 0 && (
          <section className="space-y-3">
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full bg-orange-100 text-[#F97316] text-[11px] font-extrabold">⚡ 10-MIN HOT-ZONE</span>
              <span className="text-xs font-bold text-stone-500">Pre-Staged Thermal Crates in {liveAddress} • ₹0 Gate Hub Drop</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {hotZones.slice(0, 4).map((h) => (
                <div key={h.hotZoneWaveId} className="card p-3.5 flex justify-between items-center gap-2">
                  <div className="min-w-0">
                    <div className="font-extrabold text-xs truncate">{h.itemName}</div>
                    <div className="text-[11px] text-stone-500 truncate">{h.outletName} • 🌡️ {h.preStagedCrateTempC}°C</div>
                    <div className="text-xs font-extrabold text-[#16A34A] mt-0.5">₹{h.priceInr} <span className="line-through text-stone-400 text-[10px]">₹{h.legacyAppPriceInr}</span></div>
                  </div>
                  <button onClick={() => joinWave('HUB_DROP', 1, { outletId: h.outletId, itemId: h.itemId, name: h.itemName })} className="px-3 py-1.5 rounded-xl brand-grad text-white text-[11px] font-extrabold shrink-0">10m Drop</button>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Live Discovery + Meal Wave Invitation */}
        <section id="discovery-sec" className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 space-y-4">
            <div className="flex flex-wrap justify-between items-center gap-2">
              <h2 className="font-extrabold text-lg">Live H3 Discovery &amp; Menu</h2>
              <div className="flex items-center gap-2">
                {showingDefaultFallback && (
                  <span className="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[11px] font-bold">Featured Default Kitchens (0 within 5 km of {liveAddress})</span>
                )}
                <span className="px-2.5 py-0.5 rounded-full bg-orange-100 text-[#F97316] text-xs font-bold">{dishes.length} dishes</span>
              </div>
            </div>
            {/* Swiggy / Zomato Sort & Quick Filter Bar */}
            <div className="flex flex-wrap gap-1.5">
              {[
                { id: 'relevance', label: 'Relevance' },
                { id: 'rating', label: '★ Rating 4.3+' },
                { id: 'fast', label: '⚡ Fastest' },
                { id: 'price_asc', label: '₹ Low to High' },
                { id: 'favs', label: `❤️ Favorites (${favItems.length + favOutlets.length})` },
              ].map((s) => (
                <button
                  key={s.id}
                  onClick={() => setSortBy(s.id)}
                  className={`px-3 py-1.5 rounded-full text-[11px] font-extrabold border transition ${sortBy === s.id ? 'brand-grad text-white border-transparent shadow-sm' : 'bg-white border-stone-200 text-stone-700 hover:bg-emerald-50'}`}
                >
                  {s.label}
                </button>
              ))}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {(() => {
                let sortedDishes = [...dishes];
                if (sortBy === 'rating') sortedDishes = sortedDishes.filter((d) => (d.rating || 4.4) >= 4.3).sort((a, b) => (b.rating || 0) - (a.rating || 0));
                if (sortBy === 'fast') sortedDishes.sort((a, b) => (a.maxThermalDecayMin || 30) - (b.maxThermalDecayMin || 30));
                if (sortBy === 'price_asc') sortedDishes.sort((a, b) => (a.priceInr || 0) - (b.priceInr || 0));
                if (sortBy === 'favs') sortedDishes = sortedDishes.filter((d) => favItems.includes(d.itemId) || favOutlets.includes(d.outletId));
                return sortedDishes;
              })().map((r) => {
                const isFav = favItems.includes(r.itemId);
                return (
                <div key={r.itemId} className="card overflow-hidden">
                  <div className="relative h-36 bg-orange-50">
                    <img src={DISH_IMAGES[r.itemId] || DEFAULT_DISH_IMG} alt={r.name} className="w-full h-full object-cover" />
                    <span className={`absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-white/95 shadow ${r.foodType === 'VEG' ? 'text-emerald-600' : 'text-red-600'}`}>
                      {r.foodType === 'VEG' ? '● VEG' : '▲ NON-VEG'}
                    </span>
                    <div className="absolute top-2.5 right-2.5 flex items-center gap-1.5">
                      <button
                        type="button"
                          onClick={() => toggleFavoriteBackend('dish', r.itemId)}
                        title={isFav ? 'Remove from Favorites' : 'Save to Favorites'}
                        className="w-7 h-7 rounded-full bg-white/95 shadow flex items-center justify-center text-xs hover:scale-110 transition"
                      >
                        {isFav ? '❤️' : '🤍'}
                      </button>
                      <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-black/70 text-white">⏱️ {r.maxThermalDecayMin}m</span>
                    </div>
                  </div>
                  <div className="p-4">
                    <div className="font-extrabold text-sm">{r.name}</div>
                    <div className="text-xs text-stone-500 mt-0.5 flex items-center gap-1">
                      <button type="button" onClick={() => setStorefrontOutletId(r.outletId)} className="hover:text-[#059669] hover:underline font-semibold">{r.outletName}</button>
                      <button type="button" onClick={() => toggleFavoriteBackend('outlet', r.outletId)} title={favOutlets.includes(r.outletId) ? 'Remove restaurant from favorites' : 'Save restaurant to favorites'} aria-label={favOutlets.includes(r.outletId) ? 'Remove restaurant from favorites' : 'Save restaurant to favorites'}>{favOutlets.includes(r.outletId) ? '❤️' : '🤍'}</button>
                      <span>• <span className="text-amber-500 font-bold">{r.rating} ★</span> {r.distanceKm !== null && r.distanceKm !== undefined ? `• ${r.distanceKm} km` : ''}</span>
                    </div>
                    <div className="mt-2">
                      <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-bold">✓ Dine-In Price Parity</span>
                    {r.allergens?.length > 0 && <span className="px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200 text-[10px] font-bold" title={r.allergens.join(', ')}>⚠️ {r.allergens.length} Allergen{r.allergens.length > 1 ? 's' : ''}</span>}
                    {r.nutrition?.calories && <span className="px-2 py-0.5 rounded-full bg-sky-50 text-sky-700 border border-sky-200 text-[10px] font-bold">{r.nutrition.calories} kcal</span>}
                  </div>
                    <div className="mt-2.5 flex justify-between items-center">
                      <div>
                        <span className="font-extrabold text-base">₹{r.priceInr}</span>
                        {r.legacyAppPriceInr && <span className="text-[11px] line-through text-stone-400 ml-1.5">₹{r.legacyAppPriceInr}</span>}
                      </div>
                      <div className="flex items-center gap-1.5">
                        {(() => {
                          const inCart = cart.find((c) => c.itemId === r.itemId);
                          return inCart ? (
                            <div className="flex items-center border border-emerald-300 rounded-xl bg-emerald-50 text-emerald-800 text-xs font-extrabold">
                              <button onClick={() => updateCartQty(r.itemId, -1)} className="px-2.5 py-1.5">−</button>
                              <span className="px-1.5">{inCart.qty}</span>
                              <button onClick={() => updateCartQty(r.itemId, 1)} className="px-2.5 py-1.5">+</button>
                            </div>
                          ) : (
                            <button
                              onClick={() => {
                                setCustomizingDish(r);
                                setCustPortion('Regular');
                                setCustSpice('Medium');
                                setCustAddons([]);
                              }}
                              className="px-3 py-1.5 rounded-xl bg-emerald-50 border border-emerald-300 text-[#16A34A] text-xs font-extrabold hover:bg-emerald-100"
                            >
                              + Add
                            </button>
                          );
                        })()}
                        <button onClick={() => openCheckoutForDish(r)} className="px-3 py-1.5 rounded-xl brand-grad text-white text-xs font-extrabold">Order Now</button>
                      </div>
                    </div>
                  </div>
                </div>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-5 space-y-5">
            {/* Swiggy/Zomato Cart & Place Order Card */}
            <div id="cart-checkout-sec" className="card border-2 border-emerald-500/40 p-5 space-y-3">
              <div className="flex justify-between items-center">
                <h2 className="font-extrabold text-base">🛒 Your Cart &amp; Checkout</h2>
                <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-[#16A34A] text-xs font-extrabold">{cart.reduce((s, c) => s + c.qty, 0)} item(s)</span>
              </div>
              {cart.length === 0 ? (
                <p className="text-xs text-stone-500">Tap <b>+ Add</b> on any dish to build your cart, or click <b>Order Now</b> for instant 1-tap checkout.</p>
              ) : (
                <div className="space-y-3 text-xs">
                  <div className="space-y-2 max-h-40 overflow-auto">
                    {cart.map((c) => (
                      <div key={c.itemId} className="p-2.5 rounded-xl bg-stone-50 border border-stone-200 flex justify-between items-center">
                        <div>
                          <b>{c.name}</b>
                          <div className="text-[11px] text-stone-500">{c.outletName} • ₹{c.priceInr} each</div>
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="flex items-center border rounded-lg bg-white font-extrabold">
                            <button onClick={() => updateCartQty(c.itemId, -1)} className="px-2 py-1">−</button>
                            <span className="px-1.5">{c.qty}</span>
                            <button onClick={() => updateCartQty(c.itemId, 1)} className="px-2 py-1">+</button>
                          </div>
                          <b className="w-12 text-right">₹{c.priceInr * c.qty}</b>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <button onClick={() => setCartDropMode('HUB_DROP')} className={`py-2 px-2.5 rounded-xl border font-bold ${cartDropMode === 'HUB_DROP' ? 'bg-emerald-50 border-emerald-500 text-emerald-800' : 'bg-white text-stone-600'}`}>
                      ⚡ Gate Hub Drop (₹0)
                    </button>
                    <button onClick={() => setCartDropMode('DOORSTEP')} className={`py-2 px-2.5 rounded-xl border font-bold ${cartDropMode === 'DOORSTEP' ? 'bg-orange-50 border-[#F97316] text-[#F97316]' : 'bg-white text-stone-600'}`}>
                      🛵 Doorstep (₹{getDeliveryFee('DOORSTEP')})
                    </button>
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-stone-600">Payment:</span>
                    <select value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value)} className="flex-1 px-2.5 py-1.5 rounded-xl border bg-white font-bold">
                      <option value="UPI">UPI (GPay / PhonePe / Paytm)</option>
                      <option value="CARD">Credit / Debit Card</option>
                      <option value="NETBANKING">NetBanking</option>
                      <option value="WALLET">Nom Nom Wallet</option>
                      <option value="COD">Cash on Delivery (COD)</option>
                    </select>
                  </div>

                  {(() => {
                    const itemsTotal = cart.reduce((s, c) => s + c.priceInr * c.qty, 0);
                    const delFee = getDeliveryFee(cartDropMode);
                    const gstInr = Number((itemsTotal * 0.05).toFixed(2));
                    const grandTotal = Number((itemsTotal + delFee + gstInr).toFixed(2));
                    return (
                      <>
                        <div className="flex justify-between text-[11px] text-stone-500">
                          <span>Includes 5% Restaurant GST (₹{gstInr})</span>
                          <span>Del: ₹{delFee}</span>
                        </div>
                        <button
                          onClick={openCheckoutModal}
                          className="w-full py-3 rounded-xl brand-grad text-white font-extrabold text-sm shadow-lg"
                        >
                          Proceed to Checkout • ₹{grandTotal} →
                        </button>
                      </>
                    );
                  })()}
                </div>
              )}
            </div>

            <div className="card border-2 border-[#F97316]/40 p-5 space-y-3">
              <div className="flex justify-between items-center gap-2">
                <h2 className="font-extrabold text-base">🌊 Live Meal Wave Invitation</h2>
                <div className="flex items-center gap-1.5">
                  {matchedWave && (
                    <button
                      type="button"
                      onClick={() => {
                        const txt = `Join my Nom Nom Meal Wave for ${matchedWave.dish} from ${matchedWave.restaurant?.name} & save ₹${matchedWave.pricing_estimate?.estimated_saving_inr || 25} with ₹0 Gate Hub Drop! ${window.location.origin}/?wave=${matchedWave.wave_id}`;
                        navigator.clipboard?.writeText(txt).catch(() => {});
                        showToast('🔗 Wave Invite Link copied! Share with neighbours');
                      }}
                      className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200"
                    >
                      🔗 Share Wave
                    </button>
                  )}
                  <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-700">⏱️ 08:00</span>
                </div>
              </div>
              {matchedWave ? (
                <>
                  <div className="font-extrabold text-lg">{matchedWave.participants.interested_count} neighbours ordering {matchedWave.dish}</div>
                  <div className="text-xs text-stone-500">{matchedWave.restaurant.name} • ₹{matchedWave.pricing_estimate.item_price_inr} • Est. Save <b className="text-emerald-600">₹{matchedWave.pricing_estimate.estimated_saving_inr}</b></div>
                  <div className="w-full h-2.5 rounded-full bg-stone-200 overflow-hidden">
                    <div className="h-full brand-grad" style={{ width: `${Math.min(100, Math.max(25, (matchedWave.participants.confirmed_count / 4) * 100))}%` }} />
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <input value={couponCode} onChange={(e) => setCouponCode(e.target.value)} placeholder="Promo code (NOMNOM50)" className="flex-1 min-w-[140px] px-3 py-1.5 rounded-xl bg-stone-50 border border-stone-200 text-xs font-bold uppercase" />
                    <button onClick={async () => { try { const res = await api('/v1/coupons/apply', 'POST', { code: couponCode, amountInr: (matchedWave.pricing_estimate.item_price_inr || 260) * qty }); setAppliedCoupon(res); showToast(`🎉 Coupon ${res.code} applied: -₹${res.discountInr}!`); } catch (e) { showToast(e.message); } }} className="px-3 py-1.5 rounded-xl bg-emerald-50 text-[#16A34A] border border-emerald-200 text-xs font-extrabold">Apply Promo</button>
                    <label className="flex items-center gap-1.5 text-[11px] font-bold text-stone-600"><input type="checkbox" checked={noCutlery} onChange={(e) => setNoCutlery(e.target.checked)} /> No Cutlery</label>
                  </div>
                  {appliedCoupon && <div className="text-xs font-extrabold text-[#16A34A]">✓ {appliedCoupon.code}: Save ₹{appliedCoupon.discountInr} (Est. ₹{appliedCoupon.finalPayableInr})</div>}
                  <div className="flex flex-wrap items-center gap-2">
                    <div className="flex items-center border border-stone-200 rounded-xl bg-stone-50 px-2 py-1 text-xs font-extrabold">
                      <button onClick={() => setQty(Math.max(1, qty - 1))} className="px-2">−</button>
                      <span className="px-2">{qty}</span>
                      <button onClick={() => setQty(qty + 1)} className="px-2">+</button>
                    </div>
                    <button onClick={() => { setCartDropMode('DOORSTEP'); openCheckoutForDish({ outletId: matchedWave.restaurant?.outletId || 'out_paradise_78', itemId: matchedWave.item_id, name: matchedWave.dish, outletName: matchedWave.restaurant?.name || 'Paradise Biryani House', priceInr: matchedWave.pricing_estimate?.item_price_inr || 260 }); }} className="px-4 py-2 rounded-xl brand-grad text-white font-bold text-xs">Join Wave (₹{getDeliveryFee('DOORSTEP')} delivery)</button>
                    <button onClick={() => { setCartDropMode('HUB_DROP'); openCheckoutForDish({ outletId: matchedWave.restaurant?.outletId || 'out_paradise_78', itemId: matchedWave.item_id, name: matchedWave.dish, outletName: matchedWave.restaurant?.name || 'Paradise Biryani House', priceInr: matchedWave.pricing_estimate?.item_price_inr || 260 }); }} className="px-4 py-2 rounded-xl brand-grad text-white font-bold text-xs">Gate Hub Drop (₹0 Del)</button>
                    <button onClick={async () => { if (!requireAuth()) return; await api(`/v1/waves/${matchedWave.wave_id}/close`, 'POST', { allowSoloFallback: true }); showToast('Confirmed as Solo Fallback!'); refreshAll(authUser); }} className="px-3 py-2 rounded-xl border border-stone-300 text-xs font-bold">Continue Solo</button>
                  </div>
                </>
              ) : (
                <p className="text-xs text-stone-500">No active wave match yet.</p>
              )}
            </div>

            <div className="card p-5 space-y-3">
              <div className="flex justify-between items-center">
                <h2 className="font-extrabold text-sm">⚡ Voice AI, WhatsApp &amp; MealPass</h2>
                <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[10px] font-bold">Instant Actions</span>
              </div>
              <div className="flex flex-wrap gap-2">
                <button onClick={() => { if (!requireAuth()) return; setAiPlan(null); setAiModalOpen(true); }} className="px-3 py-2 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-800 text-xs font-bold">🤖 AI Agent</button>
                <button onClick={async () => { if (!requireAuth() || !matchedWave) return; await api('/v1/whatsapp/webhook', 'POST', { userId: authUser, waveId: matchedWave.wave_id, itemId: matchedWave.item_id, dropMode: 'HUB_DROP' }); showToast('💬 Joined via WhatsApp!'); refreshAll(authUser); }} className="px-3 py-2 rounded-xl bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-bold">💬 WhatsApp 1-Tap</button>
                <button onClick={() => { if (!requireAuth()) return; setShowMealPassModal(true); }} className="px-3 py-2 rounded-xl brand-grad text-white text-xs font-bold">★ MealPass Gold</button>
              </div>
            </div>

            <div id="my-orders-sec" className="card p-5">
              <div className="flex justify-between items-center mb-3">
                <h2 className="font-extrabold text-base">My Orders ({orderHistoryTotal})</h2>
                {authUser && <button onClick={() => loadOrderHistory(1)} className="px-3 py-1 rounded-xl bg-stone-100 text-xs font-bold hover:bg-stone-200">↻ Full History ({orderHistoryTotal})</button>}
              </div>
              {!authUser ? (
                <p className="text-xs text-stone-500">Sign in when ordering to track your Meal Waves, cashback &amp; locker OTPs.</p>
              ) : (
                <div className="space-y-2.5">
                  <div className="flex flex-wrap gap-2">
                    <input value={orderHistorySearch} onChange={(e) => setOrderHistorySearch(e.target.value)} placeholder="Search dish or order ID" className="flex-1 min-w-[180px] px-3 py-2 rounded-xl border border-stone-200 text-xs" />
                    <select value={orderHistoryFilter} onChange={(e) => setOrderHistoryFilter(e.target.value)} className="px-3 py-2 rounded-xl border border-stone-200 bg-white text-xs font-semibold">
                      <option value="ALL">All statuses</option>
                      <option value="ACTIVE">Active</option>
                      <option value="FULFILLED">Fulfilled</option>
                      <option value="CANCELLED">Cancelled / refunded</option>
                    </select>
                  </div>
                  <div className="space-y-2.5 max-h-72 overflow-auto">
                  {pagedOrders.map((o) => {
                    const orderTickets = (state.supportTickets || []).filter((t) => t.orderId === o.orderId);
                    const latestTicket = orderTickets[orderTickets.length - 1];
                    const stages = ['CONFIRMED', 'PREPARING', 'DISPATCHED', 'FULFILLED'];
                    const normalizedStatus = String(o.status || 'CONFIRMED').toUpperCase();
                    const activeIdx = Math.max(0, stages.indexOf(normalizedStatus));
                    return (
                      <div key={o.orderId} className="p-3 rounded-xl bg-stone-50 border border-stone-200 text-xs space-y-2">
                        <div className="flex justify-between items-center gap-2">
                          <div>
                            <b>{o.itemName || o.dishName}</b> ({o.dropMode}) {o.lockerOtp ? `• OTP: ${o.lockerOtp}` : ''}
                            <div className="text-stone-500">#{o.orderId.slice(0, 8)} • Paid ₹{o.finalPayable} • Cashback ₹{o.cashbackInr || 0}</div>
                          </div>
                          <div className="flex items-center gap-1.5 flex-wrap justify-end">
                            <span className="px-2 py-0.5 rounded-full bg-orange-100 text-[#F97316] font-bold">{o.status}</span>
                            {latestTicket && (
                              <span className={`px-2 py-0.5 rounded-full font-bold ${latestTicket.status === 'RESOLVED' ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}`}>
                                🎫 {latestTicket.status}
                              </span>
                            )}
                            <button onClick={() => { setSelectedOrderId(o.orderId); setOrderModalTab('track'); }} className="px-2 py-0.5 rounded bg-emerald-50 border border-emerald-200 text-emerald-700 font-bold text-xs">📍 Track</button>
                            <button onClick={() => { setSelectedOrderId(o.orderId); setOrderModalTab('bill'); }} className="px-2 py-0.5 rounded bg-white border border-stone-200 text-stone-700 font-bold text-xs">🧾 Bill</button>
                            <button onClick={() => { setSelectedOrderId(o.orderId); setOrderModalTab('help'); }} className="px-2 py-0.5 rounded bg-rose-50 border border-rose-200 text-rose-700 font-bold text-xs">🎧 Help</button>
                            <button
                              onClick={() => {
                                const dishObj = dishes.find((d) => d.itemId === o.itemId) || {
                                  itemId: o.itemId || 'itm_biryani',
                                  outletId: o.outletId || 'out_paradise_78',
                                  outletName: o.outletName || 'Paradise Biryani House',
                                  name: o.itemName || o.dishName || 'Chicken Biryani',
                                  priceInr: o.basePrice || o.finalPayable || 260,
                                };
                                openCheckoutForDish(dishObj);
                              }}
                              className="px-2 py-0.5 rounded bg-emerald-600 text-white font-bold text-xs"
                            >
                              🔁 Reorder
                            </button>
                            <button onClick={() => { setRatingModalOrder(o); setRateStars(o.rating || 5); setRateReview('Hot & fresh delivery!'); }} className="px-2 py-0.5 rounded bg-amber-50 border border-amber-200 text-amber-700 font-bold text-xs">{o.rating ? `★${o.rating}` : '★ Rate'}</button>
                            {['CONFIRMED', 'CONFIRMED_IN_WAVE', 'PENDING_WAVE_CLOSE'].includes(normalizedStatus) && (
                              <button
                                onClick={async () => {
                                  try {
                                    const res = await api(`/v1/orders/${o.orderId}/cancel`, 'POST', { userId: authUser, reason: 'Customer cancelled' });
                                    showToast(`💸 Cancelled! ₹${res.refundAmount} refunded to Wallet`);
                                    refreshAll(authUser);
                                    await loadOrderHistory(1);
                                  } catch (e) { showToast(`⚠️ ${e.message}`); }
                                }}
                                className="px-2 py-0.5 rounded bg-red-50 border border-red-200 text-red-700 font-bold text-xs"
                              >
                                ✕ Cancel
                              </button>
                            )}
                          </div>
                        </div>
                        <div className="grid grid-cols-4 gap-1 pt-1">
                          {['Confirmed', 'Preparing', 'Dispatched', 'Fulfilled'].map((label, idx) => (
                            <div key={label} className="space-y-1">
                              <div className={`h-1.5 rounded-full ${normalizedStatus === 'CANCELLED' ? 'bg-rose-300' : idx <= activeIdx ? 'bg-emerald-500' : 'bg-stone-200'}`} />
                              <div className={`text-[10px] font-semibold ${idx <= activeIdx && normalizedStatus !== 'CANCELLED' ? 'text-emerald-700' : 'text-stone-400'}`}>{label}</div>
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                  {pagedOrders.length === 0 && <p className="text-xs text-stone-500">{orderHistorySearch || orderHistoryFilter !== 'ALL' ? 'No orders match these filters.' : 'No orders yet. Join a Meal Wave above!'}</p>}
                  </div>
                  {orderHistoryTotal > 10 && (
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-stone-500">Page {orderHistoryPage} of {Math.ceil(orderHistoryTotal / 10)}</span>
                      <div className="flex gap-2">
                        <button type="button" disabled={orderHistoryPage <= 1} onClick={() => loadOrderHistory(orderHistoryPage - 1)} className="px-3 py-1.5 rounded-lg border disabled:opacity-40">Previous</button>
                        <button type="button" disabled={orderHistoryPage >= Math.ceil(orderHistoryTotal / 10)} onClick={() => loadOrderHistory(orderHistoryPage + 1)} className="px-3 py-1.5 rounded-lg border disabled:opacity-40">Next</button>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Zomato-Style Editorial Feature Showcase (Guest Landing Only) */}
        {!authUser && (
        <>
        <section className="card p-8 text-center space-y-6 bg-gradient-to-br from-white via-[#FFFBF6] to-emerald-50/40">
          <div className="max-w-xl mx-auto space-y-2">
            <span className="px-3 py-1 rounded-full bg-orange-100 text-[#F97316] text-[11px] font-extrabold uppercase tracking-wider">Better Food For More People</span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-stone-950">What&apos;s waiting for you on Nom Nom?</h2>
            <p className="text-xs text-stone-500">Built to beat legacy delivery markups with collective neighbourhood demand, IoT thermal guarantees, and zero-plastic tiffins.</p>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs font-extrabold">
            {[
              { icon: '🥗', title: 'Pure Veg Shield', desc: 'Zero cross-contamination' },
              { icon: '⏱️', title: '10-Min Hot-Zone', desc: 'Pre-staged 67°C crates' },
              { icon: '🍽️', title: '3-Outlet Feast Cart', desc: '1 rider, 1 delivery fee' },
              { icon: '♻️', title: 'Steel-Tiffin Mesh', desc: '₹0 zero-plastic dabbas' },
            ].map((f) => (
              <div key={f.title} className="p-4 rounded-2xl bg-white border border-stone-200/80 shadow-sm space-y-1">
                <div className="text-2xl">{f.icon}</div>
                <div className="text-stone-900">{f.title}</div>
                <div className="text-[11px] font-medium text-stone-500">{f.desc}</div>
              </div>
            ))}
          </div>
        </section>

        {/* Creative Interactive Monthly Savings Calculator (Nom Nom vs Legacy Apps) */}
        <section className="card p-7 sm:p-9 bg-gradient-to-br from-white via-[#F0FDF4]/60 to-[#ECFDF5] border border-emerald-200/70 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-6 space-y-3">
            <span className="px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-[10.5px] font-extrabold uppercase tracking-wider">Interactive Savings Calculator</span>
            <h2 className="text-2xl font-extrabold text-stone-950">See how much you save every month with Nom Nom</h2>
            <p className="text-xs text-stone-600">Slide how many meals you order weekly — compare Dine-In Price Parity + ₹0 Gate Hub Drop against 30% commission apps.</p>
            <div className="pt-2 space-y-2">
              <div className="flex justify-between text-xs font-extrabold">
                <span>Meals ordered per week:</span>
                <span className="text-emerald-700">{mealsPerWeek} meals / week</span>
              </div>
              <input
                type="range"
                min={1}
                max={14}
                value={mealsPerWeek}
                onChange={(e) => setMealsPerWeek(Number(e.target.value))}
                className="w-full accent-[#059669] cursor-pointer"
              />
            </div>
          </div>
          <div className="lg:col-span-6 grid grid-cols-3 gap-3 text-center">
            <div className="p-4 rounded-2xl bg-white border border-emerald-100 shadow-sm">
              <div className="text-[11px] font-bold text-stone-500">Menu Parity Saved</div>
              <div className="text-xl sm:text-2xl font-extrabold text-[#059669] mt-1">₹{mealsPerWeek * 4 * 75}</div>
              <div className="text-[10px] text-stone-400">Zero 30% markup</div>
            </div>
            <div className="p-4 rounded-2xl bg-white border border-teal-100 shadow-sm">
              <div className="text-[11px] font-bold text-stone-500">Delivery Saved</div>
              <div className="text-xl sm:text-2xl font-extrabold text-[#0D9488] mt-1">₹{mealsPerWeek * 4 * 45}</div>
              <div className="text-[10px] text-stone-400">₹0 Gate Hub Drop</div>
            </div>
            <div className="p-4 rounded-2xl brand-grad text-white shadow-md">
              <div className="text-[11px] font-bold text-white/90">Total / Month</div>
              <div className="text-xl sm:text-2xl font-extrabold mt-1">₹{mealsPerWeek * 4 * 120}</div>
              <div className="text-[10px] text-white/90">Direct Savings!</div>
            </div>
          </div>
        </section>

        {/* Creative 3-Step "How Meal Waves Work" Visual Journey */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            { step: '01', title: 'Set Shield & Pick Dish', desc: '100% Dine-In Price Parity with Pure Veg & Jain cross-contamination protection.', color: 'border-t-[#059669]' },
            { step: '02', title: 'Join Neighbour Wave', desc: '500m H3 matching unlocks Tier 2 (8% OFF) & Tier 3 (15% OFF) retroactive cashback.', color: 'border-t-[#0D9488]' },
            { step: '03', title: '₹0 Gate Hub Drop', desc: 'QR-sealed 66.2°C thermal crates delivered to your society gate or smart locker.', color: 'border-t-[#064E3B]' },
          ].map((s) => (
            <div key={s.step} className={`card p-5 border-t-4 ${s.color} space-y-1.5`}>
              <span className="text-[11px] font-extrabold text-emerald-700 tracking-widest">STEP {s.step}</span>
              <h3 className="font-extrabold text-sm text-stone-950">{s.title}</h3>
              <p className="text-xs text-stone-600 leading-relaxed">{s.desc}</p>
            </div>
          ))}
        </section>

        {/* Zomato-Style Trust & Impact Stats Strip */}
        <section className="card p-6 grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
          <div><div className="text-2xl font-extrabold text-[#059669]">100%</div><div className="text-xs font-bold text-stone-500">Dine-In Price Parity</div></div>
          <div><div className="text-2xl font-extrabold text-[#0D9488]">₹0</div><div className="text-xs font-bold text-stone-500">Society Gate Hub Drop</div></div>
          <div><div className="text-2xl font-extrabold text-[#047857]">66.2°C</div><div className="text-xs font-bold text-stone-500">IoT Thermal Crate SLA</div></div>
          <div><div className="text-2xl font-extrabold text-[#0F766E]">60 Sec</div><div className="text-xs font-bold text-stone-500">Automated IoT Refunds</div></div>
        </section>

        {/* Creative MealPass Gold Savings Card */}
        <section className="rounded-[32px] p-8 sm:p-10 bg-gradient-to-r from-[#064E3B] via-[#059669] to-[#0D9488] text-white shadow-xl relative overflow-hidden">
          <div className="absolute -right-8 -top-8 w-44 h-44 rounded-full bg-white/10 blur-xl" />
          <div className="absolute -left-8 -bottom-8 w-44 h-44 rounded-full bg-white/10 blur-xl" />
          <div className="relative text-center space-y-5 max-w-3xl mx-auto">
            <span className="inline-block px-3.5 py-1 rounded-full bg-white/20 backdrop-blur text-[11px] font-extrabold uppercase tracking-widest animate-float">★ NOM NOM MEALPASS GOLD</span>
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight">India&apos;s Smartest Daily Food Savings</h2>
            <p className="text-xs sm:text-sm text-white/90">Automated weekday lunch &amp; dinner waves for societies, hostels &amp; tech parks at ₹99/meal.</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-left pt-2">
              <div className="p-4 rounded-2xl bg-white/15 backdrop-blur border border-white/25">
                <div className="font-extrabold text-sm">₹0 Gate Hub Delivery</div>
                <div className="text-xs text-white/85 mt-0.5">Free Society-Gate &amp; Tech-Park Hub Drops daily</div>
              </div>
              <div className="p-4 rounded-2xl bg-white/15 backdrop-blur border border-white/25">
                <div className="font-extrabold text-sm">Up to 15% Tier Cashback</div>
                <div className="text-xs text-white/85 mt-0.5">Automatic Wallet cashback on Tier 2 &amp; Tier 3 waves</div>
              </div>
            </div>
            <button
              onClick={async () => {
                if (!requireAuth()) return;
                const mp = await api('/v1/mealpass/subscribe', 'POST', { userId: authUser, planType: 'WEEKDAY_LUNCH', slotTime: '13:05' });
                showToast(`🍱 MealPass Active: ₹${mp.pricePerMealInr}/day!`);
                refreshAll(authUser);
              }}
              className="px-6 py-3 rounded-2xl bg-white text-stone-950 font-extrabold text-xs sm:text-sm shadow-lg hover:bg-amber-50 transition"
            >
              Activate MealPass (₹99/day) →
            </button>
          </div>
        </section>

        {/* App Download Banner with Android + iOS Platform Icons & QR */}
        <section className="card p-7 sm:p-9 bg-gradient-to-r from-[#FFF7ED] via-white to-[#ECFDF5] border border-orange-200/70 flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="space-y-3 max-w-lg">
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 text-[#15803D] text-[10.5px] font-extrabold">
                <svg viewBox="0 0 24 24" className="w-3.5 h-3.5" fill="currentColor"><path d="M17.6 9.48l1.84-3.18c.16-.31.04-.69-.26-.85a.637.637 0 0 0-.83.22l-1.88 3.24a11.43 11.43 0 0 0-8.94 0L5.65 5.67a.643.643 0 0 0-.87-.2c-.28.18-.37.54-.22.83L6.4 9.48A10.81 10.81 0 0 0 1 18h22a10.81 10.81 0 0 0-5.4-8.52zM7 15.25a1.25 1.25 0 1 1 0-2.5 1.25 1.25 0 0 1 0 2.5zm10 0a1.25 1.25 0 1 1 0-2.5 1.25 1.25 0 0 1 0 2.5z" /></svg>
                ANDROID APP
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-stone-900 text-white text-[10.5px] font-extrabold">
                <svg viewBox="0 0 24 24" className="w-3.5 h-3.5" fill="currentColor"><path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M15.96 6.33c.67-.81 1.12-1.94.99-3.08-.96.04-2.13.64-2.82 1.45-.61.71-1.15 1.86-1.01 2.96 1.07.08 2.17-.52 2.84-1.33z" /></svg>
                iOS APP
              </span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-stone-950">Download the Nom Nom App now!</h2>
            <p className="text-xs text-stone-600">Get instant Meal Wave alerts, 1-tap Gate Hub Drop QR unlocks, and live IoT crate warmth tracking on Android &amp; iOS.</p>
            <div className="flex flex-wrap gap-3 pt-1">
              <Link to="/mobile-preview" className="px-4 py-2.5 rounded-xl bg-stone-950 hover:bg-stone-800 text-white flex items-center gap-2.5 shadow-md transition">
                <svg viewBox="0 0 24 24" className="w-6 h-6 shrink-0" fill="none">
                  <path d="M3.6 2.3c-.4.4-.6 1-.6 1.7v16c0 .7.2 1.3.6 1.7l.1.1 9-9v-.2l-9-9-.1-.3z" fill="#32BBFF" />
                  <path d="M15.7 15.1l-3-3v-.2l3-3 .1.1 3.5 2c1 .6 1 1.5 0 2.1l-3.5 2-.1 0z" fill="#FFCE00" />
                  <path d="M15.8 15l-3.1-3.1-9 9c.3.4.9.4 1.5.1l10.6-6z" fill="#F14336" />
                  <path d="M15.8 9L5.2 3c-.6-.3-1.2-.3-1.5.1l9 9 3.1-3.1z" fill="#00F076" />
                </svg>
                <div className="text-left leading-tight">
                  <div className="text-[9px] uppercase tracking-wider text-stone-300 font-semibold">Get it on</div>
                  <div className="text-xs font-extrabold">Google Play</div>
                </div>
              </Link>
              <Link to="/mobile-preview" className="px-4 py-2.5 rounded-xl bg-stone-950 hover:bg-stone-800 text-white flex items-center gap-2.5 shadow-md transition">
                <svg viewBox="0 0 24 24" className="w-6 h-6 shrink-0" fill="currentColor">
                  <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M15.96 6.33c.67-.81 1.12-1.94.99-3.08-.96.04-2.13.64-2.82 1.45-.61.71-1.15 1.86-1.01 2.96 1.07.08 2.17-.52 2.84-1.33z" />
                </svg>
                <div className="text-left leading-tight">
                  <div className="text-[9px] text-stone-300 font-semibold">Download on the</div>
                  <div className="text-xs font-extrabold">App Store</div>
                </div>
              </Link>
            </div>
          </div>
          <Link to="/mobile-preview" className="bg-white p-4 rounded-3xl border border-stone-200 shadow-md flex flex-col items-center gap-2 hover:scale-105 transition">
            <svg viewBox="0 0 100 100" className="w-28 h-28 text-stone-900" fill="currentColor">
              <rect x="8" y="8" width="28" height="28" rx="4" fill="none" stroke="currentColor" strokeWidth="6" />
              <rect x="16" y="16" width="12" height="12" rx="1" />
              <rect x="64" y="8" width="28" height="28" rx="4" fill="none" stroke="currentColor" strokeWidth="6" />
              <rect x="72" y="16" width="12" height="12" rx="1" />
              <rect x="8" y="64" width="28" height="28" rx="4" fill="none" stroke="currentColor" strokeWidth="6" />
              <rect x="16" y="72" width="12" height="12" rx="1" />
              <rect x="44" y="12" width="10" height="10" /><rect x="44" y="28" width="10" height="10" />
              <rect x="12" y="44" width="10" height="10" /><rect x="28" y="44" width="14" height="10" />
              <rect x="48" y="48" width="14" height="14" fill="#F97316" />
              <rect x="68" y="44" width="10" height="10" /><rect x="82" y="48" width="10" height="14" />
              <rect x="46" y="70" width="12" height="12" /><rect x="66" y="66" width="12" height="12" fill="#16A34A" />
              <rect x="80" y="80" width="12" height="12" />
            </svg>
            <span className="text-[11px] font-extrabold text-[#F97316]">Scan to preview App</span>
          </Link>
        </section>

        {/* Swiggy-Style Cities Grid */}
        <section className="space-y-4">
          <h2 className="text-lg font-extrabold text-stone-900">Cities with Meal Wave Delivery</h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs font-bold text-stone-700">
            {['Bangalore', 'Noida', 'Gurgaon', 'Hyderabad', 'Delhi', 'Mumbai', 'Pune', 'Chennai'].map((city) => (
              <div key={city} onClick={() => setCustomAddress(city)} className="cursor-pointer bg-white hover:bg-orange-50 border border-stone-200 rounded-2xl px-4 py-3 text-center shadow-sm transition">
                Order food in {city}
              </div>
            ))}
          </div>
        </section>
        </>
        )}
      </main>

      <SiteFooter onSocialClick={showToast} />
      {cart.length > 0 && (
        <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 w-[92%] max-w-xl rounded-2xl brand-grad text-white px-4 sm:px-5 py-3 shadow-2xl flex justify-between items-center gap-2">
          <div className="text-xs font-extrabold">
            🛒 {cart.reduce((s, c) => s + c.qty, 0)} item(s) • ₹{cart.reduce((s, c) => s + c.priceInr * c.qty, 0) + (cartDropMode === 'HUB_DROP' ? 0 : 20)}
          </div>
          <button
            onClick={openCheckoutModal}
            className="px-4 py-1.5 rounded-xl bg-white text-stone-950 text-xs font-extrabold shadow"
          >
            Checkout &amp; Pay →
          </button>
        </div>
      )}

      {aiModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/55 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4 border border-stone-200">
            <div className="flex justify-between items-center">
              <div>
                <h3 className="font-black text-base text-stone-900">🤖 Voice-to-Wave AI Agent</h3>
                <p className="text-[11px] text-stone-500">Planner checks Dietary Shield &amp; H3 Waves • BRL-004 UPI Confirm</p>
              </div>
              <button onClick={() => setAiModalOpen(false)} className="px-2.5 py-1 rounded-full bg-stone-100 text-xs font-bold">✕</button>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {['Paneer Biryani under ₹250', 'Jain Thali under ₹240', 'Crispy Fries under ₹180'].map((p) => (
                <button key={p} onClick={() => setAiPrompt(p)} className="px-2.5 py-1 rounded-full bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-[11px] font-bold border border-emerald-200">{p}</button>
              ))}
            </div>
            <div className="flex gap-2">
              <input
                value={aiPrompt}
                onChange={(e) => setAiPrompt(e.target.value)}
                placeholder="e.g. Jain Thali under ₹250"
                className="flex-1 px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-200 text-xs font-semibold"
              />
              <button
                disabled={aiLoading}
                onClick={async () => {
                  try {
                    setAiLoading(true);
                    const res = await api('/v1/ai/voice-order', 'POST', { userId: authUser, voicePrompt: aiPrompt });
                    setAiPlan(res);
                  } catch (e) {
                    showToast(e.message);
                  } finally {
                    setAiLoading(false);
                  }
                }}
                className="px-4 py-2.5 rounded-xl brand-grad text-white text-xs font-extrabold"
              >
                {aiLoading ? 'Planning...' : 'Plan Wave'}
              </button>
            </div>
            {aiPlan && (
              <div className="p-4 rounded-2xl bg-stone-50 border border-stone-200 space-y-3 text-xs">
                <div className="flex justify-between items-center">
                  <span className="font-extrabold text-stone-700">Constraints Parsed</span>
                  <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold text-[10px]">
                    {aiPlan.parsedConstraints?.foodMode} • Max ₹{aiPlan.parsedConstraints?.maxBudget}
                  </span>
                </div>
                {aiPlan.recommendedWave ? (
                  <>
                    <div className="p-3 rounded-xl bg-white border border-stone-200">
                      <div className="font-extrabold text-sm text-stone-900">{aiPlan.recommendedWave.itemName || aiPlan.recommendedWave.dishName}</div>
                      <div className="text-[11px] text-stone-500 mt-0.5">
                        {aiPlan.recommendedWave.outletName} • ₹{aiPlan.recommendedWave.itemPriceInr} • Save ₹{aiPlan.recommendedWave.estimatedSavingsInr || 25}
                      </div>
                    </div>
                    <button
                      onClick={async () => {
                        try {
                          const exec = await api('/v1/ai/voice-order/execute', 'POST', {
                            userId: authUser,
                            waveId: aiPlan.recommendedWave.wave_id,
                            itemId: aiPlan.recommendedWave.itemId || aiPlan.recommendedWave.item_id,
                            qty: 1,
                            dropMode: 'HUB_DROP',
                            confirmedUpi: true,
                          });
                          if (exec.executed) {
                            showToast(`✅ AI Joined Wave & Paid via UPI!`);
                            setAiModalOpen(false);
                            refreshAll(authUser);
                          }
                        } catch (e) {
                          showToast(e.message);
                        }
                      }}
                      className="w-full py-2.5 rounded-xl brand-grad text-white font-extrabold text-xs shadow"
                    >
                      Confirm UPI &amp; Join Wave (₹0 Hub Drop) →
                    </button>
                  </>
                ) : (
                  <p className="text-stone-500 font-semibold">No open wave matched your Dietary Shield &amp; budget. Try increasing budget or switching dish!</p>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {storefrontOutletId && (() => {
        const outletObj = (state.outlets || []).find((o) => o.outletId === storefrontOutletId);
        if (!outletObj) return null;
        const outletReviews = (state.orders || []).filter((o) => o.outletId === storefrontOutletId && o.rating);
        return (
          <div className="fixed inset-0 z-50 bg-black/55 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white rounded-3xl max-w-lg w-full max-h-[86vh] overflow-y-auto p-6 shadow-2xl space-y-4 border border-stone-200">
              <div className="flex justify-between items-start gap-3 border-b border-stone-100 pb-3">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-black text-lg text-stone-950">{outletObj.name}</h3>
                    <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-extrabold">{outletObj.rating || 4.5} ★</span>
                  </div>
                  <p className="text-xs text-stone-500 mt-0.5">
                    {outletObj.pureVegKitchen ? '🛡️ 100% Pure Veg Kitchen • ' : ''}{outletObj.dietaryCertification || 'Hygiene Shield Verified'} • Dine-In Price Parity
                  </p>
                </div>
                <button onClick={() => setStorefrontOutletId(null)} className="px-2.5 py-1 rounded-full bg-stone-100 text-xs font-bold">✕</button>
              </div>
              <div className="space-y-2.5">
                <div className="text-xs font-extrabold text-stone-700 uppercase tracking-wider">Full Kitchen Menu ({(outletObj.menu || []).length})</div>
                {(outletObj.menu || []).map((m) => (
                  <div key={m.itemId} className="p-3 rounded-2xl bg-stone-50 border border-stone-200 flex justify-between items-center gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <img src={DISH_IMAGES[m.itemId] || DEFAULT_DISH_IMG} alt={m.name} className="w-14 h-14 rounded-xl object-cover shrink-0" />
                      <div className="min-w-0">
                        <div className="font-extrabold text-xs text-stone-900 truncate">{m.name}</div>
                        <div className="text-[11px] text-stone-500">{m.foodType} • ⏱️ {m.maxThermalDecayMin}m SLA</div>
                        <div className="font-extrabold text-xs text-[#059669] mt-0.5">₹{m.priceInr}</div>
                      </div>
                    </div>
                    <button
                      onClick={() => {
                        setStorefrontOutletId(null);
                        setCustomizingDish({ ...m, outletId: outletObj.outletId, outletName: outletObj.name });
                        setCustPortion('Regular');
                        setCustSpice('Medium');
                        setCustAddons([]);
                      }}
                      className="px-3 py-1.5 rounded-xl brand-grad text-white text-xs font-extrabold shrink-0"
                    >
                      + Add
                    </button>
                  </div>
                ))}
              </div>
              {outletReviews.length > 0 && (
                <div className="space-y-2 pt-2 border-t border-stone-100 text-xs">
                  <div className="font-extrabold text-stone-700">Recent Customer Reviews</div>
                  {outletReviews.slice(-3).map((rv) => (
                    <div key={rv.orderId} className="p-2.5 rounded-xl bg-amber-50/70 border border-amber-200/70 flex justify-between">
                      <span className="text-stone-700 font-semibold">{rv.review || 'Hot & fresh!'}</span>
                      <span className="font-extrabold text-amber-700">★{rv.rating}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        );
      })()}

      {customizingDish && (
        <div className="fixed inset-0 z-50 bg-black/55 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4 border border-stone-200">
            <div className="flex justify-between items-center">
              <div>
                <h3 className="font-black text-base text-stone-900">Customize {customizingDish.name}</h3>
                <p className="text-[11px] text-stone-500">{customizingDish.outletName} • Base ₹{customizingDish.priceInr}</p>
              </div>
              <button onClick={() => setCustomizingDish(null)} className="px-2.5 py-1 rounded-full bg-stone-100 text-xs font-bold">✕</button>
            </div>
            <div className="space-y-3 text-xs">
              <div>
                <div className="font-extrabold text-stone-700 mb-1.5">Portion Size</div>
                <div className="grid grid-cols-2 gap-2">
                  {[{ k: 'Regular', add: 0 }, { k: 'Large', add: 60 }].map((p) => (
                    <button key={p.k} onClick={() => setCustPortion(p.k)} className={`py-2 px-3 rounded-xl border font-bold ${custPortion === p.k ? 'bg-emerald-50 border-emerald-500 text-emerald-800' : 'bg-white border-stone-200'}`}>
                      {p.k} {p.add > 0 ? `(+₹${p.add})` : '(Base)'}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <div className="font-extrabold text-stone-700 mb-1.5">Spice Level</div>
                <div className="grid grid-cols-3 gap-2">
                  {['Mild', 'Medium', 'Extra Spicy'].map((sp) => (
                    <button key={sp} onClick={() => setCustSpice(sp)} className={`py-1.5 px-2 rounded-xl border font-bold ${custSpice === sp ? 'bg-emerald-50 border-emerald-500 text-emerald-800' : 'bg-white border-stone-200'}`}>
                      {sp}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <div className="font-extrabold text-stone-700 mb-1.5">Add-ons</div>
                <div className="space-y-1.5">
                  {[{ name: 'Extra Raita', price: 30 }, { name: 'Extra Cheese', price: 40 }, { name: 'Masala Papad', price: 25 }].map((ad) => {
                    const checked = custAddons.some((a) => a.name === ad.name);
                    return (
                      <label key={ad.name} className="flex justify-between items-center p-2.5 rounded-xl bg-stone-50 border border-stone-200 cursor-pointer font-bold">
                        <span className="flex items-center gap-2">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => setCustAddons((prev) => (checked ? prev.filter((a) => a.name !== ad.name) : [...prev, ad]))}
                          />
                          {ad.name}
                        </span>
                        <span className="text-emerald-700">+₹{ad.price}</span>
                      </label>
                    );
                  })}
                </div>
              </div>
            </div>
            {(() => {
              const extraInr = (custPortion === 'Large' ? 60 : 0) + custAddons.reduce((s, a) => s + a.price, 0);
              return (
                <button
                  onClick={() => {
                    addToCart(customizingDish, { portion: custPortion, spice: custSpice, addons: custAddons.map((a) => a.name), extraInr });
                    setCustomizingDish(null);
                  }}
                  className="w-full py-3 rounded-xl brand-grad text-white font-extrabold text-xs shadow"
                >
                  Add to Cart • ₹{customizingDish.priceInr + extraInr} →
                </button>
              );
            })()}
          </div>
        </div>
      )}

      {walletModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/55 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 shadow-2xl space-y-4 border border-stone-200">
            <div className="flex justify-between items-center">
              <h3 className="font-black text-base text-stone-900">💳 Nom Nom Wallet</h3>
              <button onClick={() => setWalletModalOpen(false)} className="px-2.5 py-1 rounded-full bg-stone-100 text-xs font-bold">✕</button>
            </div>
            <div className="p-4 rounded-2xl brand-grad text-white">
              <div className="text-[11px] text-white/80 font-bold">Available Balance</div>
              <div className="text-3xl font-black mt-0.5">₹{walletBal}</div>
            </div>
            <div className="space-y-2 text-xs">
              <div className="font-extrabold text-stone-700">Quick Top-Up via UPI</div>
              <div className="grid grid-cols-4 gap-1.5">
                {[100, 250, 500, 1000].map((amt) => (
                  <button key={amt} onClick={() => setTopupAmount(amt)} className={`py-2 rounded-xl border font-extrabold ${topupAmount === amt ? 'bg-emerald-50 border-emerald-500 text-emerald-800' : 'bg-white border-stone-200'}`}>
                    +₹{amt}
                  </button>
                ))}
              </div>
              <input type="number" min={10} max={10000} value={topupAmount} onChange={(e) => setTopupAmount(Number(e.target.value))} className="w-full px-3.5 py-2 rounded-xl border border-stone-300 font-bold" />
            </div>
            <button
              onClick={async () => {
                try {
                  const res = await api('/v1/wallet/topup', 'POST', { userId: authUser, amountInr: topupAmount, method: 'UPI' });
                  showToast(`✅ Added ₹${res.amountInr}! Wallet: ₹${res.walletBalanceInr}`);
                  setWalletModalOpen(false);
                  refreshAll(authUser);
                } catch (e) { showToast(`⚠️ ${e.message}`); }
              }}
              className="w-full py-2.5 rounded-xl brand-grad text-white font-extrabold text-xs shadow"
            >
              Add ₹{topupAmount} via UPI →
            </button>
          </div>
        </div>
      )}

      {ratingModalOrder && (
        <div className="fixed inset-0 z-50 bg-black/55 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 shadow-2xl space-y-4 border border-stone-200">
            <div className="flex justify-between items-center">
              <h3 className="font-black text-base text-stone-900">⭐ Rate Your Order</h3>
              <button onClick={() => setRatingModalOrder(null)} className="px-2.5 py-1 rounded-full bg-stone-100 text-xs font-bold">✕</button>
            </div>
            <div className="text-xs text-stone-600 font-semibold">{ratingModalOrder.itemName || ratingModalOrder.dishName}</div>
            <div className="flex justify-center gap-2 py-1">
              {[1, 2, 3, 4, 5].map((s) => (
                <button key={s} onClick={() => setRateStars(s)} className={`text-2xl transition ${s <= rateStars ? 'text-amber-400 scale-110' : 'text-stone-300'}`}>★</button>
              ))}
            </div>
            <div className="flex flex-wrap gap-1.5">
              {['Hot & Fresh', 'Fast Hub Drop', 'Great Packaging', 'Value for Money'].map((tag) => (
                <button key={tag} onClick={() => setRateReview(tag)} className={`px-2.5 py-1 rounded-full border text-[11px] font-bold ${rateReview === tag ? 'bg-amber-50 border-amber-400 text-amber-800' : 'bg-stone-50 border-stone-200 text-stone-600'}`}>{tag}</button>
              ))}
            </div>
            <input value={rateReview} onChange={(e) => setRateReview(e.target.value)} placeholder="Write a quick review..." className="w-full px-3.5 py-2 rounded-xl border bg-stone-50 text-xs font-semibold" />
            <button
              onClick={async () => {
                await api(`/v1/orders/${ratingModalOrder.orderId}/rate`, 'POST', { stars: rateStars, review: rateReview, userId: authUser });
                showToast(`⭐ Rated ${rateStars}/5 — Thank you!`);
                setRatingModalOrder(null);
                refreshAll(authUser);
              }}
              className="w-full py-2.5 rounded-xl brand-grad text-white font-extrabold text-xs shadow"
            >
              Submit Rating →
            </button>
          </div>
        </div>
      )}

      {/* Floating Nom Nom AI Chatbot (Icon-Only FAB + Responsive Chat Drawer) */}
      <div className={`fixed right-4 sm:right-5 z-50 flex flex-col items-end gap-2.5 ${cart.length > 0 ? 'bottom-20 sm:bottom-5' : 'bottom-4 sm:bottom-5'}`}>
      {chatOpen && (
        <div className="w-[calc(100vw-2rem)] sm:w-[375px] max-h-[74vh] rounded-[26px] bg-white/95 backdrop-blur-2xl shadow-[0_24px_60px_-12px_rgba(0,0,0,0.35)] border border-stone-200/80 overflow-hidden flex flex-col">
            <div className="brand-grad text-white px-4 py-3.5 flex justify-between items-center">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-full bg-white/20 backdrop-blur flex items-center justify-center">
                  <svg viewBox="0 0 24 24" className="w-4 h-4 text-white" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                    <path d="M9 10h.01M15 10h.01" />
                  </svg>
                </div>
                <div>
                  <div className="font-extrabold text-xs flex items-center gap-1.5">
                    Nom Nom AI
                    <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full bg-white/20 text-[9px] font-bold">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-300 animate-pulse" /> Online
                    </span>
                  </div>
                  <div className="text-[10px] text-white/85">Order • Track • Coupons • Support</div>
                </div>
              </div>
              <div className="flex items-center gap-1.5">
                <div className="flex items-center rounded-full bg-white/20 p-0.5 text-[10px] font-extrabold">
                  <button
                    type="button"
                    onClick={() => switchChatLang('en')}
                    className={`px-2 py-0.5 rounded-full transition ${chatLang === 'en' ? 'bg-white text-emerald-800 shadow-sm' : 'text-white/90'}`}
                  >
                    EN
                  </button>
                  <button
                    type="button"
                    onClick={() => switchChatLang('hinglish')}
                    className={`px-2 py-0.5 rounded-full transition ${chatLang === 'hinglish' ? 'bg-white text-emerald-800 shadow-sm' : 'text-white/90'}`}
                  >
                    Hinglish
                  </button>
                </div>
                <button onClick={() => setChatOpen(false)} className="w-7 h-7 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center text-xs font-bold transition">✕</button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-3.5 space-y-3 bg-gradient-to-b from-stone-50 to-white text-xs max-h-80">
              {chatMessages.map((m, idx) => (
                <div key={idx} className={`flex flex-col ${m.role === 'user' ? 'items-end' : 'items-start'} gap-1.5`}>
                  <div className={`px-3.5 py-2.5 rounded-2xl max-w-[88%] leading-relaxed ${m.role === 'user' ? 'brand-grad text-white rounded-br-sm font-semibold shadow-sm' : 'bg-white border border-stone-200/80 text-stone-800 rounded-bl-sm shadow-sm'}`}>
                    {m.text}
                  </div>
                  {m.recommendedWave && (
                    <div className="w-[88%] p-3 rounded-2xl bg-emerald-50/90 border border-emerald-200 space-y-2 shadow-sm">
                      <div className="font-extrabold text-emerald-950">{m.recommendedWave.itemName}</div>
                      <div className="text-[11px] text-emerald-700 font-semibold">
                        {m.recommendedWave.outletName} • ₹{m.recommendedWave.itemPriceInr} • Save ₹{m.recommendedWave.estimatedSavingsInr || 25}
                      </div>
                      <button
                        onClick={async () => {
                          if (!requireAuth()) return;
                          const exec = await api('/v1/ai/voice-order/execute', 'POST', {
                            userId: authUser,
                            waveId: m.recommendedWave.wave_id,
                            itemId: m.recommendedWave.itemId || m.recommendedWave.item_id,
                            qty: 1,
                            dropMode: 'HUB_DROP',
                            confirmedUpi: true,
                          });
                          if (exec.executed) {
                            showToast('✅ AI Chatbot Ordered via UPI!');
                            refreshAll(authUser);
                          }
                        }}
                        className="w-full py-2 rounded-xl brand-grad text-white text-[11px] font-extrabold shadow-sm"
                      >
                        Confirm UPI &amp; Join Wave →
                      </button>
                    </div>
                  )}
                  {m.quickReplies && m.quickReplies.length > 0 && idx === chatMessages.length - 1 && (
                    <div className="flex flex-wrap gap-1.5 pt-0.5">
                      {m.quickReplies.map((qr) => (
                        <button key={qr} onClick={() => sendChatMessage(qr)} className="px-2.5 py-1 rounded-full bg-white hover:bg-emerald-50 border border-stone-200 text-[10px] font-bold text-stone-700 shadow-sm transition">
                          {qr}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              ))}
              {chatBusy && <div className="text-[11px] text-stone-400 font-semibold px-1">Thinking...</div>}
            </div>

            <form
              onSubmit={(e) => { e.preventDefault(); sendChatMessage(); }}
              className="p-2.5 border-t border-stone-200/80 bg-white flex items-center gap-2"
            >
              <input
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                placeholder="Ask for dish, order status, coupons..."
                className="flex-1 px-3.5 py-2 rounded-full bg-stone-100/80 border border-stone-200 text-xs font-semibold focus:outline-none focus:bg-white focus:border-emerald-400"
              />
              <button type="submit" disabled={chatBusy} aria-label="Send message" className="w-9 h-9 rounded-full brand-grad text-white flex items-center justify-center shadow-sm shrink-0">
                <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                  <path d="m22 2-7 20-4-9-9-4Z" />
                  <path d="M22 2 11 13" />
                </svg>
              </button>
            </form>
          </div>
      )}

        <button
          onClick={() => setChatOpen((v) => !v)}
          aria-label={chatOpen ? 'Close AI Chat' : 'Open AI Chat'}
          title="Nom Nom AI"
          className="relative w-12 h-12 rounded-full brand-grad text-white shadow-[0_12px_30px_-6px_rgba(5,150,105,0.65)] flex items-center justify-center hover:scale-105 active:scale-95 transition"
        >
          {chatOpen ? (
            <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
              <path d="M18 6 6 18M6 6l12 12" />
            </svg>
          ) : (
            <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
              <path d="M8 10h.01M12 10h.01M16 10h.01" />
            </svg>
          )}
          {!chatOpen && <span className="absolute top-0 right-0 w-3 h-3 rounded-full bg-emerald-300 ring-2 ring-white animate-pulse" />}
        </button>
      </div>


      {/* Accessibility Modal */}
      {showA11yModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 shadow-2xl space-y-4 border border-stone-200">
            <div className="flex justify-between items-center">
              <h3 className="font-black text-base text-stone-900">♿ Accessibility Settings</h3>
              <button onClick={() => setShowA11yModal(false)} className="px-2.5 py-1 rounded-full bg-stone-100 text-xs font-bold">✕</button>
            </div>
            <div className="space-y-3 text-xs">
              {[{ key: 'screenReader', label: '🔊 Screen Reader Mode', desc: 'Optimised for assistive technology' }, { key: 'highContrast', label: '🌓 High Contrast', desc: 'Increased colour contrast (WCAG AA)' }, { key: 'largeFonts', label: '🔤 Large Fonts', desc: 'Bigger text for easier reading' }].map((opt) => (
                <label key={opt.key} className="flex justify-between items-center p-3 rounded-xl bg-stone-50 border border-stone-200 cursor-pointer">
                  <div>
                    <div className="font-extrabold text-stone-900">{opt.label}</div>
                    <div className="text-[11px] text-stone-500">{opt.desc}</div>
                  </div>
                  <input type="checkbox" checked={accessibilityPrefs[opt.key]} onChange={(e) => saveAccessibility({ ...accessibilityPrefs, [opt.key]: e.target.checked })} className="w-4 h-4" />
                </label>
              ))}
            </div>
            {carbonData && (
              <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs">
                <div className="font-extrabold text-emerald-900">{carbonData.badge} Carbon Footprint</div>
                <div className="text-emerald-700 mt-0.5">CO₂ Saved: <b>{carbonData.co2SavedKg} kg</b> • Hub Drops: {carbonData.hubDropOrders} • Wave Orders: {carbonData.waveOrders}</div>
              </div>
            )}
          </div>
        </div>
      )}
      {toast && <div role="status" aria-live={accessibilityPrefs.screenReader ? 'polite' : 'off'} className="fixed bottom-20 right-6 px-4 py-2.5 rounded-xl bg-stone-900 text-white font-bold text-xs shadow-xl z-50">{toast}</div>}
    </div>
  );
}
