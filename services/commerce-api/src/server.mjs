import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { URL } from 'node:url';
import { NomNomEngine } from './engine.mjs';
import { toBecknSearchResponse, toBecknConfirmResponse } from '../../ondc-adapter/src/index.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PUBLIC_DIR = path.resolve(__dirname, '../../../apps/web-portal/public');
const WEB_UI_PATH = path.join(PUBLIC_DIR, 'index.html');
const ADMIN_UI_PATH = path.join(PUBLIC_DIR, 'admin.html');
const MOBILE_UI_PATH = path.join(PUBLIC_DIR, 'mobile-preview.html');
const STATE_PATH = path.resolve(__dirname, '../../../data/nomnom_state.json');

export const engine = new NomNomEngine({
  persistPath: process.argv[1]?.endsWith('server.mjs') ? STATE_PATH : null,
});

function json(res, status, data) {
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

      if (req.method === 'GET' && p === '/') {
        res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
        return res.end(fs.readFileSync(WEB_UI_PATH, 'utf8'));
      }
      if (req.method === 'GET' && p === '/admin') {
        res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
        return res.end(fs.readFileSync(ADMIN_UI_PATH, 'utf8'));
      }
      if (req.method === 'GET' && p === '/mobile-preview') {
        res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
        return res.end(fs.readFileSync(MOBILE_UI_PATH, 'utf8'));
      }
      if (req.method === 'GET' && p.startsWith('/images/')) {
        const imgPath = path.join(PUBLIC_DIR, 'images', path.basename(p));
        if (fs.existsSync(imgPath)) {
          res.writeHead(200, { 'Content-Type': 'image/jpeg' });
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
          supportTickets: Array.from(engine.supportTickets.values()),
          config: engine.config,
          balances: Object.fromEntries(engine.ledger.balances),
          ledgerEntries: engine.ledger.entries,
          auditLogs: engine.auditLogs,
        });
      }

      if (req.method === 'POST' && p === '/v1/auth/otp/send') return json(res, 200, engine.sendOtp(await readBody(req)));
      if (req.method === 'POST' && p === '/v1/auth/otp/verify') return json(res, 200, engine.authenticate(await readBody(req)));
      if (req.method === 'POST' && p === '/v1/auth/logout') return json(res, 200, engine.logout(await readBody(req)));
      if (req.method === 'PUT' && p === '/v1/preferences') {
        const b = await readBody(req);
        return json(res, 200, engine.setDietaryPreference(b.userId, b));
      }
      if (req.method === 'GET' && p === '/v1/discovery/search') {
        return json(res, 200, engine.searchDishes({ userId: url.searchParams.get('userId'), query: url.searchParams.get('query') || '' }));
      }
      if (req.method === 'GET' && p === '/v1/waves/match') {
        return json(res, 200, engine.matchWave({ userId: url.searchParams.get('userId'), query: url.searchParams.get('query') || '' }));
      }
      if (req.method === 'POST' && p === '/v1/waves/corridor') {
        return json(res, 201, engine.createCorridorWave(await readBody(req)));
      }
      const joinM = p.match(/^\/v1\/waves\/([^/]+)\/join$/);
      if (req.method === 'POST' && joinM) return json(res, 200, engine.joinAndCheckout({ waveId: joinM[1], ...(await readBody(req)) }));

      const extM = p.match(/^\/v1\/waves\/([^/]+)\/extend$/);
      if (req.method === 'POST' && extM) return json(res, 200, engine.extendWave(extM[1], (await readBody(req)).extraMinutes));

      const closeM = p.match(/^\/v1\/waves\/([^/]+)\/close$/);
      if (req.method === 'POST' && closeM) return json(res, 200, engine.closeWave(closeM[1], await readBody(req)));

      const cancelM = p.match(/^\/v1\/waves\/([^/]+)\/cancel$/);
      if (req.method === 'POST' && cancelM) return json(res, 200, engine.cancelWave(cancelM[1], await readBody(req)));

      if (req.method === 'POST' && p === '/v1/whatsapp/webhook') return json(res, 200, engine.handleWhatsAppWaveJoin(await readBody(req)));
      if (req.method === 'POST' && p === '/v1/ai/voice-order') return json(res, 200, engine.planVoiceWave(await readBody(req)));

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
      const ordOverM = p.match(/^\/v1\/admin\/orders\/([^/]+)\/override$/);
      if (req.method === 'POST' && ordOverM) return json(res, 200, engine.adminOverrideOrder(ordOverM[1], await readBody(req)));
      if (req.method === 'PUT' && p === '/v1/admin/config') {
        return json(res, 200, engine.updateConfig(await readBody(req)));
      }

      const podM = p.match(/^\/v1\/orders\/([^/]+)\/verify-pod$/);
      if (req.method === 'POST' && podM) return json(res, 200, engine.verifyPodAndFulfill(podM[1], await readBody(req)));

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
      return json(res, 400, { error: err.message });
    }
  });
}

if (process.argv[1]?.endsWith('server.mjs')) {
  const port = Number(process.env.PORT || 4000);
  const srv = createServer();
  srv.on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
      console.log(`Port ${port} is already in use. Nom Nom is already running at http://localhost:${port} (or start on another port: PORT=4001 node services/commerce-api/src/server.mjs).`);
      process.exit(0);
    }
    throw err;
  });
  srv.listen(port, () => console.log(`Nom Nom Commerce API & Web UI listening on http://localhost:${port}`));
}
