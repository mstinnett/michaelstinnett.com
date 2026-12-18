'use strict';
// Seaport bus logger. Runs on the NAS beside perdiem-sync, reachable only on the tailnet.
//  - watches the school's bus tracker page while a route may be out
//  - records when the bus reached and left each stop (data/history.json)
//  - estimates the arrival at your stop from that history
//  - starts, updates and ends the iPhone Live Activity through Apple's push service
// No dependencies: Node 20+ only. Settings come from the environment (see README.md).

const fs = require('fs'), path = require('path'), http = require('http'), http2 = require('http2'), crypto = require('crypto');
const L = require('./lib');

const env = process.env;
const cfg = {
  port: +env.PORT || 8788,
  dataDir: env.DATA_DIR || path.join(__dirname, 'data'),
  trackerUrl: env.TRACKER_URL || '',                       // the school's link, with its access code. Never commit it.
  route: new RegExp(env.ROUTE || 'seaport', 'i'),
  stop: new RegExp(env.STOP || '^$', 'i'),                 // your stop, matched in its name. Set it in .env, not here.
  tz: env.TZ_NAME || 'America/New_York',
  days: (env.ACTIVE_DAYS || '1,2,3,4,5').split(',').map(Number),   // 0 = Sunday
  hours: (env.ACTIVE_HOURS || '6-19').split('-').map(Number),      // local hours in which a bus may run
  idleSeconds: +env.IDLE_SECONDS || 300,                   // between looks while the route is not listed
  liveSeconds: +env.LIVE_SECONDS || 30,                    // between looks while it is
  token: env.TOKEN || '',                                  // optional: requests must send Authorization: Bearer <TOKEN>
  apns: { keyFile: env.APNS_KEY_FILE || '', keyId: env.APNS_KEY_ID || '', teamId: env.APNS_TEAM_ID || '', bundleId: env.APNS_BUNDLE_ID || '' },
};
fs.mkdirSync(cfg.dataDir, { recursive: true });

// ---- storage: small JSON files ----
const file = name => path.join(cfg.dataDir, name);
const load = (name, fallback) => { try { return JSON.parse(fs.readFileSync(file(name), 'utf8')); } catch (e) { return fallback; } };
const save = (name, value) => { const tmp = file(name) + '.tmp'; fs.writeFileSync(tmp, JSON.stringify(value)); fs.renameSync(tmp, file(name)); };

let history = load('history.json', []);                    // finished runs, oldest first
let run = load('current.json', null);                      // the run in progress, if any
let devices = load('devices.json', { start: {}, activity: {} });   // push tokens: token -> { env, runId?, at }
let summary = { listed: false, status: 'idle', updated: 0 };
let lastError = null, lastPush = { at: 0, key: '' };
const log = (...a) => console.log(new Date().toISOString(), ...a);

// ---- the tracker ----
async function readTracker() {
  const now = Date.now(), headers = { 'User-Agent': 'seaport-bus-logger (parent of a rider)' };
  const get = await fetch(cfg.trackerUrl, { headers, redirect: 'follow' });
  if (!get.ok) throw new Error('tracker page: HTTP ' + get.status);
  const html = await get.text(), url = get.url || cfg.trackerUrl;
  let route = L.drawnRoute(html, cfg.route);
  const box = L.routeBox(html, cfg.route);
  if (!route && box) {      // listed, but another route is drawn: tick its box, as the page does
    const fields = L.hiddenFields(html); fields.__EVENTTARGET = box.field; fields[box.field] = 'on';
    const cookie = (get.headers.getSetCookie ? get.headers.getSetCookie() : []).map(c => c.split(';')[0]).join('; ');
    const post = await fetch(url, { method: 'POST', redirect: 'follow', headers: { ...headers, 'Content-Type': 'application/x-www-form-urlencoded', ...(cookie ? { Cookie: cookie } : {}) }, body: L.formBody(fields) });
    if (!post.ok) throw new Error('tracker route: HTTP ' + post.status);
    route = L.drawnRoute(await post.text(), cfg.route);
    if (!route) throw new Error('tracker gave no route after selecting ' + box.label);
  }
  return route ? L.snapshot(route, now) : null;
}

// ---- Apple push (Live Activity) ----
const apnsReady = () => cfg.apns.keyFile && cfg.apns.keyId && cfg.apns.teamId && cfg.apns.bundleId;
let jwt = { value: '', at: 0 };
function apnsJwt() {
  if (jwt.value && Date.now() - jwt.at < 40 * 60000) return jwt.value;   // Apple wants it renewed within the hour, not more often than every 20 min
  const b64 = o => Buffer.from(JSON.stringify(o)).toString('base64url');
  const head = b64({ alg: 'ES256', kid: cfg.apns.keyId }) + '.' + b64({ iss: cfg.apns.teamId, iat: Math.floor(Date.now() / 1000) });
  const sig = crypto.sign('sha256', Buffer.from(head), { key: fs.readFileSync(cfg.apns.keyFile, 'utf8'), dsaEncoding: 'ieee-p1363' }).toString('base64url');
  jwt = { value: head + '.' + sig, at: Date.now() };
  return jwt.value;
}
// Sends one payload to many tokens. Resolves to [{token, status, reason}].
function apnsSend(tokens, aps, { priority = 5, apnsEnv = 'production' } = {}) {
  if (!apnsReady() || !tokens.length) return Promise.resolve([]);
  const host = apnsEnv === 'development' ? 'https://api.development.push.apple.com' : 'https://api.push.apple.com';
  return new Promise(resolve => {
    const results = [], client = http2.connect(host);
    const done = () => { if (results.length === tokens.length) { client.close(); resolve(results); } };
    client.on('error', e => { log('apns connection', e.message); while (results.length < tokens.length) results.push({ token: tokens[results.length], status: 0, reason: e.message }); resolve(results); });
    client.setTimeout(15000, () => client.destroy(new Error('timeout')));
    for (const token of tokens) {
      const req = client.request({ ':method': 'POST', ':path': '/3/device/' + token, authorization: 'bearer ' + apnsJwt(), 'apns-push-type': 'liveactivity',
        'apns-topic': cfg.apns.bundleId + '.push-type.liveactivity', 'apns-priority': String(priority), 'apns-expiration': String(Math.floor(Date.now() / 1000) + 120), 'content-type': 'application/json' });
      let status = 0, body = '';
      req.on('response', h => { status = h[':status']; });
      req.on('data', d => { body += d; });
      req.on('end', () => { let reason = ''; try { reason = JSON.parse(body).reason || ''; } catch (e) {} results.push({ token, status, reason }); done(); });
      req.on('error', e => { results.push({ token, status: 0, reason: e.message }); done(); });
      req.end(JSON.stringify({ aps }));
    }
  });
}
// Tokens grouped by APNs environment (an Xcode build uses development, TestFlight and the App Store production).
const byEnv = map => { const o = {}; for (const [t, d] of Object.entries(map)) (o[d.env || 'production'] = o[d.env || 'production'] || []).push(t); return o; };
async function pushAll(map, aps, priority) {
  for (const [apnsEnv, tokens] of Object.entries(byEnv(map))) {
    for (const r of await apnsSend(tokens, aps, { priority, apnsEnv })) {
      if (r.status === 200) continue;
      log('apns', r.status, r.reason, r.token.slice(0, 8));
      if (r.status === 410 || /BadDeviceToken|Unregistered|ExpiredToken/.test(r.reason)) { delete map[r.token]; save('devices.json', devices); }
    }
  }
}

const clock = ms => new Intl.DateTimeFormat('en-US', { timeZone: cfg.tz, hour: 'numeric', minute: '2-digit' }).format(new Date(ms));
async function pushRun(events) {
  if (!apnsReady() || !run) return;
  const now = Math.floor(Date.now() / 1000), state = L.contentState(summary), stopName = summary.stop || 'the stop';
  if (!run.startSent && summary.bus && Object.keys(devices.start).length) {
    run.startSent = Date.now();
    await pushAll(devices.start, { timestamp: now, event: 'start', 'content-state': state, 'stale-date': now + 300, 'attributes-type': 'BusActivityAttributes',
      attributes: { route: run.route, stop: stopName }, 'input-push-token': 1, alert: { title: run.route + ' bus is out', body: summary.where || 'Tracking to ' + stopName } }, 10);
  }
  // A Live Activity that the app started by hand before the run began has no run yet: it joins this one.
  for (const d of Object.values(devices.activity)) if (d.runId == null) d.runId = run.id;
  const mine = Object.fromEntries(Object.entries(devices.activity).filter(([, d]) => d.runId === run.id));
  if (!Object.keys(mine).length) return;
  // An alert for the moments that matter: it left the stop before yours, and it reached yours.
  const before = events.find(e => e.type === 'left' && e.index === run.target - 1), here = events.find(e => e.type === 'arrived' && e.index === run.target);
  const alert = here ? { title: 'Bus is at ' + stopName, body: 'Arrived ' + clock(here.t) }
    : before ? { title: 'Bus left ' + run.stops[before.index].name, body: summary.predicted ? 'About ' + clock(summary.predicted) + ' at ' + stopName : 'Next stop: ' + stopName } : null;
  const key = JSON.stringify([state.status, state.place, state.predicted && Math.round(state.predicted / 60), state.distanceM && Math.round(state.distanceM / 100)]);
  if (!alert && key === lastPush.key && Date.now() - lastPush.at < 120000) return;   // nothing to say
  lastPush = { at: Date.now(), key };
  await pushAll(mine, { timestamp: now, event: 'update', 'content-state': state, 'stale-date': now + 300, ...(alert ? { alert } : {}) }, alert ? 10 : 5);
  for (const t of Object.keys(mine)) if (!devices.activity[t]) delete mine[t];
}
async function pushEnd(finished, sum) {
  const mine = Object.fromEntries(Object.entries(devices.activity).filter(([, d]) => d.runId === finished.id));
  if (!apnsReady() || !Object.keys(mine).length) return;
  const now = Math.floor(Date.now() / 1000);
  await pushAll(mine, { timestamp: now, event: 'end', 'content-state': L.contentState(sum), 'dismissal-date': now + 600 }, 10);
  for (const t of Object.keys(mine)) delete devices.activity[t];
  save('devices.json', devices);
}

// ---- the loop ----
function finish(reason) {
  if (!run) return;
  const finished = run, sum = summary;
  finished.ended = Date.now(); finished.endReason = reason;
  for (const s of finished.stops) delete s.lastHere;
  if (finished.stops.some(s => s.arrived)) { history.push(finished); history = history.slice(-400); save('history.json', history); }
  log('run ended', finished.id, reason, 'target arrived', finished.stops[finished.target] && finished.stops[finished.target].arrived);
  run = null; try { fs.unlinkSync(file('current.json')); } catch (e) {}
  summary = { listed: false, status: 'idle', updated: Date.now(), last: { runId: finished.id, arrived: finished.stops[finished.target] ? finished.stops[finished.target].arrived : null } };
  pushEnd(finished, sum).catch(e => log('push end', e.message));
}

async function tick() {
  const now = Date.now();
  const snap = await readTracker();
  lastError = null;
  if (!snap) { if (run) finish('route no longer listed'); else summary = { ...summary, listed: false, status: 'idle', updated: now }; return; }
  if (run && run.id !== L.dayKey(now, cfg.tz) + ' ' + snap.name) finish('a new run began');
  if (!run) { run = L.newRun(snap, cfg.stop, cfg.tz); log('run began', run.id, 'stops', run.stops.map(s => s.name).join(' > ')); }
  const events = L.advance(run, snap);
  for (const e of events) log(e.type, run.stops[e.index].name, clock(e.t));
  summary = L.summarize(run, L.estimate(run, history, now, cfg.tz), now);
  save('current.json', run);
  await pushRun(events);
  // The Live Activity ends 10 min after the bus has left your stop; the run itself goes on being recorded.
  const tgt = run.stops[run.target];
  if (tgt && tgt.left && now - tgt.left > 600000 && !run.endSent) { run.endSent = now; pushEnd(run, summary).catch(e => log('push end', e.message)); }
}

const active = now => { const h = +L.localParts(now, cfg.tz).hour; return cfg.days.includes(L.weekday(now, cfg.tz)) && h >= cfg.hours[0] && h < cfg.hours[1]; };
async function loop() {
  const now = Date.now();
  if (cfg.trackerUrl && (active(now) || run)) {
    try { await tick(); } catch (e) { lastError = { at: now, message: e.message }; log('tick failed:', e.message); }
  } else if (run) finish('outside active hours');
  setTimeout(loop, (run ? cfg.liveSeconds : cfg.idleSeconds) * 1000);
}

// ---- the API for the app ----
const send = (res, status, body) => { res.writeHead(status, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }); res.end(JSON.stringify(body)); };
const readBody = req => new Promise((resolve, reject) => { let s = ''; req.on('data', d => { s += d; if (s.length > 20000) { reject(new Error('too large')); req.destroy(); } }); req.on('end', () => { try { resolve(JSON.parse(s || '{}')); } catch (e) { reject(e); } }); req.on('error', reject); });

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://x');
  try {
    if (url.pathname === '/health') return send(res, 200, { ok: true, tracker: !!cfg.trackerUrl, push: !!apnsReady(), lastError });
    if (cfg.token && req.headers.authorization !== 'Bearer ' + cfg.token) return send(res, 401, { error: 'unauthorized' });
    if (req.method === 'GET' && url.pathname === '/state') return send(res, 200, { ...summary, now: Date.now(), active: active(Date.now()), lastError });
    if (req.method === 'GET' && url.pathname === '/history') {
      const limit = Math.min(400, +url.searchParams.get('limit') || 60);
      return send(res, 200, { runs: history.slice(-limit).reverse().map(r => ({ id: r.id, route: r.route, date: r.date, started: r.started, ended: r.ended, targetIndex: r.target,
        stops: r.stops.map(s => ({ name: s.name, arrived: s.arrived, left: s.left })) })) });
    }
    if (req.method === 'POST' && url.pathname === '/register') {
      // { kind: 'start' | 'activity', token: hex, env: 'development' | 'production' }
      const b = await readBody(req);
      if (!/^[0-9a-f]{32,400}$/i.test(b.token || '') || !['start', 'activity'].includes(b.kind)) return send(res, 400, { error: 'bad token or kind' });
      const entry = { env: b.env === 'development' ? 'development' : 'production', at: Date.now() };
      if (b.kind === 'start') devices.start[b.token] = entry;
      else { devices.activity[b.token] = { ...entry, runId: run ? run.id : null }; lastPush = { at: 0, key: '' }; }
      save('devices.json', devices);
      return send(res, 200, { ok: true, push: !!apnsReady() });
    }
    if (req.method === 'POST' && url.pathname === '/unregister') {
      const b = await readBody(req); delete devices.start[b.token]; delete devices.activity[b.token]; save('devices.json', devices);
      return send(res, 200, { ok: true });
    }
    send(res, 404, { error: 'not found' });
  } catch (e) { send(res, 400, { error: e.message }); }
});

if (require.main === module) {
  if (!cfg.trackerUrl) log('TRACKER_URL is not set: nothing will be tracked');
  if (!env.STOP) log('STOP is not set: runs are recorded, but no arrival at your stop');
  if (!apnsReady()) log('APNS_* not set: no Live Activity pushes');
  server.listen(cfg.port, () => log('seaport-bus logger on :' + cfg.port, 'tz', cfg.tz));
  loop();
}
