import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { URL } from 'node:url';
import { NomNomEngine } from './engine.mjs';
import { toBecknSearchResponse, toBecknConfirmResponse } from '../../ondc/src/index.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PUBLIC_DIR = path.resolve(__dirname, '../../../frontend/public');
const DIST_DIR = path.resolve(__dirname, '../../../frontend/dist');
const SPA_INDEX_PATH = path.join(DIST_DIR, 'index.html');
const STATE_PATH = path.resolve(__dirname, '../../../data/nomnom_state.json');

export const engine = new NomNomEngine({
  persistPath: process.argv[1]?.endsWith('server.mjs') ? STATE_PATH : null,
});

function json(res, status, data) {
  if (res.headersSent) return;
  res.writeHead(status, { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' });
  res.end(JSON.stringify(data, null, 2));
}

async function readBody(req) {
  const chunks = [];
  for await (const c of req) chunks.push(c);
  if (!chunks.length) return {};
  return JSON.parse(Buffer.concat(chunks).toString('utf8'));
}

export function createServer() {
  return http.createServer(async (req, res) => {
    try {
      const url = new URL(req.url, 'http://localhost');
      const p = url.pathname;

      if (req.method === 'GET' && ['/', '/restaurant', '/rider', '/admin', '/mobile-preview', '/privacy', '/security', '/terms', '/support', '/report-fraud', '/blog'].includes(p)) {
        if (!fs.existsSync(SPA_INDEX_PATH)) {
          return json(res, 500, { error: 'React build missing. Run: cd frontend && npm run build' });
        }
        res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
        return res.end(fs.readFileSync(SPA_INDEX_PATH, 'utf8'));
      }
      if (req.method === 'GET' && p.startsWith('/assets/')) {
        const assetPath = path.join(DIST_DIR, 'assets', path.basename(p));
        if (fs.existsSync(assetPath)) {
          const ext = path.extname(assetPath).toLowerCase();
          const mime = ext === '.js' ? 'application/javascript; charset=utf-8' : ext === '.css' ? 'text/css; charset=utf-8' : 'application/octet-stream';
          res.writeHead(200, { 'Content-Type': mime });
          return res.end(fs.readFileSync(assetPath));
        }
      }
      if (req.method === 'GET' && p === '/favicon.ico') {
        const fav = path.join(PUBLIC_DIR, 'images', 'nomnom_logo.png');
        if (fs.existsSync(fav)) {
          res.writeHead(200, { 'Content-Type': 'image/png' });
          return res.end(fs.readFileSync(fav));
        }
      }
      if (req.method === 'GET' && p.startsWith('/images/')) {
        const imgPath = path.join(PUBLIC_DIR, 'images', path.basename(p));
        if (fs.existsSync(imgPath)) {
          const ext = path.extname(imgPath).toLowerCase();
          const mime = ext === '.png' ? 'image/png' : ext === '.svg' ? 'image/svg+xml' : 'image/jpeg';
          res.writeHead(200, { 'Content-Type': mime });
          return res.end(fs.readFileSync(imgPath));
        }
      }
      if (req.method === 'GET' && p === '/health') return json(res, 200, { status: 'ok', service: 'nom-nom-commerce-api' });

      if (req.method === 'GET' && p === '/v1/state') {
        return json(res, 200, {
          users: Array.from(engine.users.values()),
          outlets: Array.from(engine.outlets.values()),
          adminUsers: Array.from(engine.adminUsers.values()).map(({ adminId, name, role }) => ({ adminId, name, role })),
          waves: Array.from(engine.waves.values()),
          orders: Array.from(engine.orders.values()),
          routes: Array.from(engine.routes.values()),
          riders: Array.from(engine.riders.values()),
          onboardingCases: Array.from(engine.onboardingCases.values()),
          supportTickets: Array.from(engine.supportTickets.values()),
          mealPasses: Array.from(engine.mealPasses.values()),
          steelTiffins: Array.from(engine.steelTiffins.values()),
          referrals: Array.from(engine.referrals.values()),
          coupons: Array.from(engine.coupons.values()),
          config: engine.config,
          balances: Object.fromEntries(engine.ledger.balances),
          ledgerEntries: engine.ledger.entries,
          auditLogs: engine.auditLogs,
        });
      }

      if (req.method === 'POST' && p === '/v1/auth/otp/send') return json(res, 200, engine.sendOtp(await readBody(req)));
      if (req.method === 'POST' && p === '/v1/auth/otp/verify') return json(res, 200, engine.authenticate(await readBody(req)));
      if (req.method === 'POST' && p === '/v1/rider/auth/otp/verify') return json(res, 200, engine.riderOtpLogin(await readBody(req)));
      if (req.method === 'POST' && p === '/v1/restaurant/auth/otp/verify') return json(res, 200, engine.outletOtpLogin(await readBody(req)));
      if (req.method === 'POST' && p === '/v1/auth/logout') return json(res, 200, engine.logout(await readBody(req)));
      if (req.method === 'PUT' && p === '/v1/preferences') {
        const b = await readBody(req);
        return json(res, 200, engine.setDietaryPreference(b.userId, b));
      }
      if (req.method === 'POST' && p === '/v1/users/addresses') {
        const b = await readBody(req);
        return json(res, 201, engine.addAddress(b.userId, b));
      }
      if (req.method === 'PATCH' && p === '/v1/users/profile') {
        const b = await readBody(req);
        return json(res, 200, engine.updateUserProfile(b.userId, b));
      }
      if (req.method === 'GET' && p === '/v1/discovery/search') {
        return json(res, 200, engine.searchDishes({
          userId: url.searchParams.get('userId') || 'guest',
          query: url.searchParams.get('query') || '',
          foodMode: url.searchParams.get('foodMode') || undefined,
          pureVegOnly: url.searchParams.get('pureVegOnly') === 'true',
          isJain: url.searchParams.get('isJain') === 'true',
          lat: url.searchParams.get('lat'),
          lon: url.searchParams.get('lon'),
          radiusKm: url.searchParams.get('radiusKm') || 5,
        }));
      }
      if (req.method === 'GET' && p === '/v1/waves/match') {
        return json(res, 200, engine.matchWave({ userId: url.searchParams.get('userId'), query: url.searchParams.get('query') || '' }));
      }
      if (req.method === 'POST' && p === '/v1/waves/corridor') {
        return json(res, 201, engine.createCorridorWave(await readBody(req)));
      }
      const joinM = p.match(/^\/v1\/waves\/([^/]+)\/join$/);
      if (req.method === 'POST' && joinM) return json(res, 200, engine.joinAndCheckout({ waveId: joinM[1], ...(await readBody(req)) }));
      if (req.method === 'POST' && p === '/v1/orders/quick-wave') return json(res, 201, engine.orderDishInWave(await readBody(req)));

      const extM = p.match(/^\/v1\/waves\/([^/]+)\/extend$/);
      if (req.method === 'POST' && extM) return json(res, 200, engine.extendWave(extM[1], (await readBody(req)).extraMinutes));

      const closeM = p.match(/^\/v1\/waves\/([^/]+)\/close$/);
      if (req.method === 'POST' && closeM) return json(res, 200, engine.closeWave(closeM[1], await readBody(req)));

      const cancelM = p.match(/^\/v1\/waves\/([^/]+)\/cancel$/);
      if (req.method === 'POST' && cancelM) return json(res, 200, engine.cancelWave(cancelM[1], await readBody(req)));

      if (req.method === 'POST' && p === '/v1/whatsapp/webhook') return json(res, 200, engine.handleWhatsAppWaveJoin(await readBody(req)));
      if (req.method === 'POST' && p === '/v1/ai/voice-order') return json(res, 200, engine.planVoiceWave(await readBody(req)));
      if (req.method === 'POST' && p === '/v1/ai/voice-order/execute') return json(res, 200, engine.executeVoiceWave(await readBody(req)));
      if (req.method === 'POST' && p === '/v1/ai/chat') return json(res, 200, engine.chatWithAiAssistant(await readBody(req)));
      if (req.method === 'GET' && p === '/v1/ai/demand-forecast') {
        return json(res, 200, engine.getAiDemandForecast({
          h3Cell: url.searchParams.get('h3Cell') || undefined,
          hour: url.searchParams.get('hour') ? Number(url.searchParams.get('hour')) : undefined,
          dayOfWeek: url.searchParams.get('dayOfWeek') ? Number(url.searchParams.get('dayOfWeek')) : undefined,
        }));
      }
      if (req.method === 'GET' && p === '/v1/ai/dish-cluster') {
        const dish = url.searchParams.get('dish') || '';
        return json(res, 200, { dish, cluster: engine.getDishCluster(dish) });
      }
      if (req.method === 'GET' && p === '/v1/ai/insights') return json(res, 200, engine.getAiInsights());
      if (req.method === 'GET' && p === '/v1/ai/mcp/tools') return json(res, 200, { tools: engine.listMcpTools() });
      if (req.method === 'POST' && p === '/v1/ai/mcp/call') return json(res, 200, engine.callMcpTool(await readBody(req)));

      const kdsTicketM = p.match(/^\/v1\/kds\/waves\/([^/]+)\/ticket$/);
      if (req.method === 'GET' && kdsTicketM) return json(res, 200, engine.getKdsBatchTicket(kdsTicketM[1]));

      const kdsActM = p.match(/^\/v1\/kds\/waves\/([^/]+)\/(accept|reject|preparing|ready)$/);
      if (req.method === 'POST' && kdsActM) return json(res, 200, engine.kdsAction(kdsActM[1], kdsActM[2], await readBody(req)));

      const kdsOosM = p.match(/^\/v1\/kds\/waves\/([^/]+)\/oos$/);
      if (req.method === 'POST' && kdsOosM) return json(res, 200, engine.markWaveItemUnavailable(kdsOosM[1], (await readBody(req)).itemId));

      const nudgeM = p.match(/^\/v1\/waves\/([^/]+)\/anchor-nudges$/);
      if (req.method === 'POST' && nudgeM) return json(res, 200, engine.sendAnchorNudges(nudgeM[1]));

      if (req.method === 'POST' && p === '/v1/preferences/mute-nudges') {
        const b = await readBody(req);
        return json(res, 200, engine.muteAnchorNudges(b.userId, b.muted));
      }
      if (req.method === 'POST' && p === '/v1/privacy/erase') {
        return json(res, 200, engine.eraseUserPii((await readBody(req)).userId));
      }
      if (req.method === 'POST' && p === '/v1/admin/login') return json(res, 200, engine.adminLogin(await readBody(req)));
      if (req.method === 'POST' && p === '/v1/admin/auth/otp/send') return json(res, 200, engine.adminOtpSend(await readBody(req)));
      if (req.method === 'POST' && p === '/v1/admin/auth/otp/verify') return json(res, 200, engine.adminOtpVerify(await readBody(req)));
      if (req.method === 'POST' && p === '/v1/admin/rbac/users') return json(res, 200, engine.upsertAdminUser(await readBody(req)));
      const admDelM = p.match(/^\/v1\/admin\/rbac\/users\/([^/]+)$/);
      if (req.method === 'DELETE' && admDelM) return json(res, 200, engine.deleteAdminUser(admDelM[1]));

      const usrDelM = p.match(/^\/v1\/admin\/users\/([^/]+)$/);
      if (req.method === 'DELETE' && usrDelM) return json(res, 200, engine.deleteUser(usrDelM[1]));

      if (req.method === 'POST' && p === '/v1/admin/users/credit') {
        const b = await readBody(req);
        return json(res, 200, engine.adminCreditWallet(b.userId, b));
      }
      const outPatchM = p.match(/^\/v1\/admin\/outlets\/([^/]+)$/);
      if (req.method === 'PATCH' && outPatchM) return json(res, 200, engine.updateOutletStatus(outPatchM[1], await readBody(req)));
      if (req.method === 'DELETE' && outPatchM) return json(res, 200, engine.deleteOutlet(outPatchM[1]));

      const menuAddM = p.match(/^\/v1\/admin\/outlets\/([^/]+)\/menu$/);
      if (req.method === 'POST' && menuAddM) return json(res, 201, engine.addMenuItem(menuAddM[1], await readBody(req)));
      const menuPatchM = p.match(/^\/v1\/admin\/outlets\/([^/]+)\/menu\/([^/]+)$/);
      if (req.method === 'PATCH' && menuPatchM) return json(res, 200, engine.updateMenuItem(menuPatchM[1], menuPatchM[2], await readBody(req)));
      if (req.method === 'DELETE' && menuPatchM) return json(res, 200, engine.deleteMenuItem(menuPatchM[1], menuPatchM[2]));

      const waveDelM = p.match(/^\/v1\/admin\/waves\/([^/]+)$/);
      if (req.method === 'DELETE' && waveDelM) return json(res, 200, engine.deleteWave(waveDelM[1]));
      const riderAdminM = p.match(/^\/v1\/admin\/riders\/([^/]+)$/);
      if (req.method === 'PATCH' && riderAdminM) return json(res, 200, engine.updateRiderAdmin(riderAdminM[1], await readBody(req)));
      if (req.method === 'DELETE' && riderAdminM) return json(res, 200, engine.deleteRider(riderAdminM[1]));

      const ordOverM = p.match(/^\/v1\/admin\/orders\/([^/]+)\/override$/);
      if (req.method === 'POST' && ordOverM) return json(res, 200, engine.adminOverrideOrder(ordOverM[1], await readBody(req)));

      const custCancelM = p.match(/^\/v1\/orders\/([^/]+)\/cancel$/);
      if (req.method === 'POST' && custCancelM) return json(res, 200, engine.cancelCustomerOrder(custCancelM[1], await readBody(req)));

      if (req.method === 'POST' && p === '/v1/wallet/topup') return json(res, 200, engine.topupCustomerWallet(await readBody(req)));
      if (req.method === 'PUT' && p === '/v1/admin/config') {
        return json(res, 200, engine.updateConfig(await readBody(req)));
      }

      const podM = p.match(/^\/v1\/orders\/([^/]+)\/verify-pod$/);
      if (req.method === 'POST' && podM) return json(res, 200, engine.verifyPodAndFulfill(podM[1], await readBody(req)));
      const routeProgressM = p.match(/^\/v1\/rider\/routes\/([^/]+)\/progress$/);
      if (req.method === 'POST' && routeProgressM) {
        const b = await readBody(req);
        return json(res, 200, engine.updateRouteProgress(routeProgressM[1], b.riderId, b.status));
      }

      if (req.method === 'POST' && p === '/v1/restaurant/surplus-waves') {
        const b = await readBody(req);
        return json(res, 201, engine.createWave({ ...b, waveType: 'SURPLUS', discountOverridePct: b.discountPct || 45 }));
      }
      if (req.method === 'POST' && p === '/v1/restaurant/onboarding/draft') {
        return json(res, 200, engine.saveOnboardingDraft(await readBody(req)));
      }
      const onbActM = p.match(/^\/v1\/restaurant\/onboarding\/([^/]+)\/activate$/);
      if (req.method === 'POST' && onbActM) return json(res, 200, engine.completeOnboardingAndActivate(onbActM[1], await readBody(req)));

      if (req.method === 'POST' && p === '/v1/admin/pricing-plans/simulate') {
        const b = await readBody(req);
        return json(res, 200, engine.ledger.simulatePricingImpact(b.outletId, b.proposedPerOrderRate));
      }
      if (req.method === 'POST' && p === '/v1/admin/pricing-plans') {
        return json(res, 201, engine.ledger.setPricingPlan(await readBody(req)));
      }
      const invM = p.match(/^\/v1\/restaurant\/([^/]+)\/invoice$/);
      if (req.method === 'GET' && invM) {
        return json(res, 200, engine.ledger.generateMonthlyInvoice(invM[1], {
          includeOnboarding: url.searchParams.get('includeOnboarding') === 'true',
        }));
      }
      if (req.method === 'POST' && p === '/v1/support/tickets') {
        return json(res, 201, engine.createSupportTicket(await readBody(req)));
      }
      const resTktM = p.match(/^\/v1\/support\/tickets\/([^/]+)\/resolve$/);
      if (req.method === 'POST' && resTktM) {
        return json(res, 200, engine.resolveSupportTicket(resTktM[1], await readBody(req)));
      }
      if (req.method === 'POST' && p === '/v1/iot/thermal-reading') {
        const b = await readBody(req);
        return json(res, 200, engine.recordThermalTelemetry(b.routeId, b));
      }
      if (req.method === 'POST' && p === '/v1/feast-cart/checkout') {
        return json(res, 201, engine.checkoutFeastCart(await readBody(req)));
      }
      if (req.method === 'POST' && p === '/v1/mealpass/subscribe') {
        return json(res, 201, engine.subscribeMealPass(await readBody(req)));
      }
      if (req.method === 'GET' && p === '/v1/mealpass') {
        const uid = url.searchParams.get('userId');
        const all = Array.from(engine.mealPasses.values());
        return json(res, 200, { mealPasses: uid ? all.filter((m) => m.userId === uid) : all });
      }
      if (req.method === 'GET' && p === '/v1/hot-zones') {
        return json(res, 200, engine.getHotZoneWaves(url.searchParams.get('h3Res9') || undefined));
      }
      if (req.method === 'POST' && p === '/v1/steel-tiffin/return') {
        return json(res, 200, engine.returnSteelTiffin(await readBody(req)));
      }
      if (req.method === 'POST' && p === '/v1/coupons/apply') {
        return json(res, 200, engine.applyCoupon(await readBody(req)));
      }
      if (req.method === 'POST' && p === '/v1/admin/coupons') {
        return json(res, 201, engine.upsertCoupon(await readBody(req)));
      }
      const rateM = p.match(/^\/v1\/orders\/([^/]+)\/rate$/);
      if (req.method === 'POST' && rateM) {
        return json(res, 200, engine.rateOrder(rateM[1], await readBody(req)));
      }
      if (req.method === 'POST' && p === '/v1/rider/register') {
        return json(res, 201, engine.registerRider(await readBody(req)));
      }
      if (req.method === 'POST' && p === '/v1/rider/duty') {
        return json(res, 200, engine.setRiderDuty(await readBody(req)));
      }
      if (req.method === 'POST' && p === '/v1/rider/payout') {
        return json(res, 200, engine.withdrawRiderEarnings(await readBody(req)));
      }
      // Referral Program
      const refCodeM = p.match(/^\/v1\/referral\/([^/]+)\/code$/);
      if (req.method === 'GET' && refCodeM) return json(res, 200, engine.generateReferralCode(refCodeM[1]));
      if (req.method === 'POST' && p === '/v1/referral/apply') return json(res, 200, engine.applyReferralCode((await readBody(req)).userId, (await readBody(req)).referralCode));
      const refApplyM = p.match(/^\/v1\/referral\/apply$/);
      if (req.method === 'POST' && refApplyM) {
        const rb = await readBody(req);
        return json(res, 200, engine.applyReferralCode(rb.userId, rb.referralCode));
      }
      // Loyalty Points
      const loyaltyM = p.match(/^\/v1\/loyalty\/([^/]+)$/);
      if (req.method === 'GET' && loyaltyM) return json(res, 200, engine.getLoyaltyStatus(loyaltyM[1]));
      if (req.method === 'POST' && p === '/v1/loyalty/redeem') {
        const b = await readBody(req);
        return json(res, 200, engine.redeemLoyaltyPoints(b.userId, b.points));
      }
      // Worldwide Feature #1: Live Order ETA Tracking
      const trackM = p.match(/^\/v1\/orders\/([^/]+)\/track$/);
      if (req.method === 'GET' && trackM) return json(res, 200, engine.getLiveOrderTracking(trackM[1]));
      // Worldwide Feature #2: Restaurant Operating Hours
      const hoursM = p.match(/^\/v1\/outlets\/([^/]+)\/hours$/);
      if (req.method === 'PUT' && hoursM) return json(res, 200, engine.setOutletHours(hoursM[1], await readBody(req)));
      const openM = p.match(/^\/v1\/outlets\/([^/]+)\/is-open$/);
      if (req.method === 'GET' && openM) return json(res, 200, engine.isOutletOpen(openM[1]));
      // Worldwide Feature #3: Allergen & Nutrition
      const nutriM = p.match(/^\/v1\/outlets\/([^/]+)\/menu\/([^/]+)\/nutrition$/);
      if (req.method === 'PUT' && nutriM) return json(res, 200, engine.updateMenuItemNutrition(nutriM[1], nutriM[2], await readBody(req)));
      // Worldwide Feature #4: Favorites
      if (req.method === 'POST' && p === '/v1/favorites/toggle') {
        const b = await readBody(req);
        return json(res, 200, engine.toggleFavorite(b.userId, b));
      }
      const favGetM = p.match(/^\/v1\/favorites\/([^/]+)$/);
      if (req.method === 'GET' && favGetM) return json(res, 200, engine.getFavorites(favGetM[1]));
      // Worldwide Feature #5: Order History
      const histM = p.match(/^\/v1\/orders\/history\/([^/]+)$/);
      if (req.method === 'GET' && histM) {
        return json(res, 200, engine.getOrderHistory(histM[1], {
          page: Number(url.searchParams.get('page') || 1),
          limit: Number(url.searchParams.get('limit') || 10),
          status: url.searchParams.get('status') || 'ALL',
          search: url.searchParams.get('search') || '',
        }));
      }
      // Worldwide Feature #6: Outlet Type (Ghost/Cloud Kitchen)
      const outTypeM = p.match(/^\/v1\/outlets\/([^/]+)\/type$/);
      if (req.method === 'PUT' && outTypeM) return json(res, 200, engine.setOutletType(outTypeM[1], await readBody(req)));
      // Worldwide Feature #7: Surge / Dynamic Delivery Fee
      if (req.method === 'GET' && p === '/v1/delivery/fee') {
        return json(res, 200, engine.computeDynamicDeliveryFee({ h3Cell: url.searchParams.get('h3Cell') || undefined, dropMode: url.searchParams.get('dropMode') || 'DOORSTEP' }));
      }
      // Worldwide Feature #8: i18n Locale
      if (req.method === 'PUT' && p === '/v1/users/locale') {
        const b = await readBody(req);
        return json(res, 200, engine.setUserLocale(b.userId, b));
      }
      // Worldwide Feature #9: Accessibility
      if (req.method === 'PUT' && p === '/v1/users/accessibility') {
        const b = await readBody(req);
        return json(res, 200, engine.setAccessibilityPreferences(b.userId, b));
      }
      // Worldwide Feature #10: Carbon Footprint
      const carbonM = p.match(/^\/v1\/users\/([^/]+)\/carbon-footprint$/);
      if (req.method === 'GET' && carbonM) return json(res, 200, engine.getCarbonFootprintSummary(carbonM[1]));
      const riderCarbonM = p.match(/^\/v1\/riders\/([^/]+)\/carbon-footprint$/);
      if (req.method === 'GET' && riderCarbonM) return json(res, 200, engine.getRiderCarbonFootprintSummary(riderCarbonM[1]));
      if (req.method === 'POST' && p === '/ondc/search') {
        const out = engine.outlets.get('out_paradise_78');
        return json(res, 200, toBecknSearchResponse(out, out.menu));
      }
      if (req.method === 'POST' && p === '/ondc/confirm') {
        const b = await readBody(req);
        const ord = engine.orders.get(b.orderId);
        if (!ord) throw new Error('Order not found');
        return json(res, 200, toBecknConfirmResponse(ord));
      }
      return json(res, 404, { error: 'Not Found' });
    } catch (err) {
      if (res.headersSent) {
        if (!res.writableEnded) res.end();
        return;
      }
      return json(res, 400, { error: err.message });
    }
  });
}

if (process.argv[1]?.endsWith('server.mjs')) {
  const port = Number(process.env.PORT || 4000);
  const srv = createServer();
  srv.on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
      console.log(`Port ${port} is already in use. Nom Nom is already running at http://localhost:${port} (or start on another port: PORT=4001 node backend/api/src/server.mjs).`);
      process.exit(0);
    }
    throw err;
  });
  srv.listen(port, () => console.log(`Nom Nom Commerce API & Web UI listening on http://localhost:${port}`));
}
