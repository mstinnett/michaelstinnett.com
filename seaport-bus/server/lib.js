'use strict';
// Pure logic for the Seaport bus logger: reading the tracker page, geometry,
// run records (when the bus reached and left each stop) and estimates from history.
// No I/O here, so test.js can run all of it.

const NEAR = 150;        // m: the bus is "at" a stop
const TERMINAL = 260;    // m: same, for the first and last stop (the bus parks beside them)
const OFF = 1200;        // m from the line of stops: the bus is off the route

// ---- geometry: meters on a flat map, good for a few km ----
const rad = d => d * Math.PI / 180;
const xy = (p, o) => ({ x: rad(p.lng - o.lng) * Math.cos(rad(o.lat)) * 6371000, y: rad(p.lat - o.lat) * 6371000 });
const dist = (a, b) => { const p = xy(a, b); return Math.hypot(p.x, p.y); };

// Where the bus is along the straight lines between the stops:
// seg = the nearest leg, s = meters run along the line, off = meters away from it.
function place(bus, stops) {
  const P = stops.map(p => xy(p, stops[0])), b = xy(bus, stops[0]), cum = [0];
  let best = { off: Infinity, seg: 0, s: 0 };
  for (let i = 0; i < P.length - 1; i++) {
    const dx = P[i + 1].x - P[i].x, dy = P[i + 1].y - P[i].y, len = Math.hypot(dx, dy);
    const k = len ? Math.min(1, Math.max(0, ((b.x - P[i].x) * dx + (b.y - P[i].y) * dy) / (len * len))) : 0;
    const off = Math.hypot(b.x - P[i].x - k * dx, b.y - P[i].y - k * dy);
    if (off < best.off) best = { off, seg: i, s: cum[i] + k * len };
    cum.push(cum[i] + len);
  }
  return { ...best, cum, total: cum[cum.length - 1] || 1 };
}

// ---- the tracker page (ASP.NET WebForms) ----
const unesc = s => s.replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');

function hiddenFields(html) {
  const o = {};
  for (const m of html.matchAll(/<input[^>]*type="hidden"[^>]*>/gi)) {
    const n = m[0].match(/name="([^"]*)"/), v = m[0].match(/value="([^"]*)"/);
    if (n) o[n[1]] = v ? unesc(v[1]) : '';
  }
  return o;
}

// The route's checkbox in the list, found by its label. Routes are listed only while their bus is out.
function routeBox(html, routeRe) {
  for (const m of html.matchAll(/<label for="(ucRouteManager1_lstRoutes_\d+)">([^<]*)<\/label>/gi)) {
    if (!routeRe.test(m[2])) continue;
    const name = (html.match(new RegExp('id="' + m[1] + '"[^>]*name="([^"]+)"')) || [])[1] || m[1].split('_').join('$');
    return { field: name, label: unesc(m[2]).trim() };
  }
  return null;
}

// The route that the page draws on its map: the JSON argument of DrawRouteNew([...]).
function drawnRoute(html, routeRe) {
  const i = html.lastIndexOf('DrawRouteNew([');
  if (i < 0) return null;
  let depth = 0, text = false, j = i + 13;
  for (; j < html.length; j++) {
    const c = html[j];
    if (text) { if (c === '\\') j++; else if (c === '"') text = false; }
    else if (c === '"') text = true;
    else if (c === '[' || c === '{') depth++;
    else if ((c === ']' || c === '}') && --depth === 0) break;
  }
  try { return JSON.parse(html.slice(i + 13, j + 1)).find(r => routeRe.test(r.RouteName || '')) || null; }
  catch (e) { return null; }
}

const formBody = fields => Object.keys(fields).map(k => encodeURIComponent(k) + '=' + encodeURIComponent(fields[k])).join('&');

// One reading of the route: its stops in order and the bus, if one is out.
function snapshot(route, now) {
  // "School - Seaport - PM" -> "Seaport PM": the tracker puts the organisation first.
  const parts = String(route.RouteName || '').split(/\s+-\s+/).map(s => s.trim()).filter(Boolean);
  const name = (parts.length > 2 ? parts.slice(1) : parts).join(' ') || 'Bus';
  const stops = (route.Stops || []).map(p => ({ name: String(p.Name || '').trim(), lat: +p.Latitude, lng: +p.Longitude }))
    .filter(p => p.name && isFinite(p.lat) && isFinite(p.lng));
  const v = (route.RouteVehicles || [])[0];
  let bus = null;
  if (v && isFinite(+v.Latitude) && isFinite(+v.Longitude)) {
    // The page gives 2 times, one of them shifted by the time zone: the true one is nearest to now.
    const times = [v.ReceivedDateTime_local, v.ReceivedDateTime].map(d => +(String(d).match(/\d{10,}/) || [])[0]).filter(Boolean)
      .sort((a, b) => Math.abs(a - now) - Math.abs(b - now));
    bus = { lat: +v.Latitude, lng: +v.Longitude, kmh: +v.Speed_KmPerHour || 0, id: String(v.DeviceName || ''), seen: times[0] || now };
  }
  return { name, stops, bus, at: now };
}

// ---- time in the school's time zone ----
function localParts(ms, tz) {
  const p = {};
  for (const part of new Intl.DateTimeFormat('en-CA', { timeZone: tz, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit', weekday: 'short' }).formatToParts(new Date(ms))) p[part.type] = part.value;
  return p;
}
const dayKey = (ms, tz) => { const p = localParts(ms, tz); return p.year + '-' + p.month + '-' + p.day; };
const sinceMidnight = (ms, tz) => { const p = localParts(ms, tz); return ((+p.hour * 60 + +p.minute) * 60 + +p.second) * 1000 + (ms % 1000); };
const weekday = (ms, tz) => ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(localParts(ms, tz).weekday);
const median = a => { const s = [...a].sort((x, y) => x - y), n = s.length; return n ? (n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2) : null; };

// ---- a run: one trip of the route, with the time the bus reached and left each stop ----
function newRun(snap, stopRe, tz) {
  return { id: dayKey(snap.at, tz) + ' ' + snap.name, route: snap.name, date: dayKey(snap.at, tz), started: snap.at, ended: null,
    target: snap.stops.findIndex(s => stopRe.test(s.name)),
    stops: snap.stops.map(s => ({ name: s.name, lat: s.lat, lng: s.lng, arrived: null, left: null, lastHere: null })),
    lastT: null, lastS: null, bus: null };
}

// Feed a new reading into the run. Returns the events it caused: [{type: 'arrived'|'left', index, t}].
function advance(run, snap) {
  const bus = snap.bus, events = [];
  if (!bus || !run.stops.length) return events;
  if (run.lastT && bus.seen <= run.lastT) { run.bus = bus; return events; }   // the same reading again
  const g = place(bus, run.stops), t = bus.seen, on = g.off < OFF, last = run.stops.length - 1;
  run.stops.forEach((s, i) => {
    const here = dist(s, bus) < (i === 0 || i === last ? TERMINAL : NEAR);
    if (here) {
      if (!s.arrived) { s.arrived = t; events.push({ type: 'arrived', index: i, t }); }
      if (!s.left) s.lastHere = t;
    } else if (s.arrived && !s.left) {
      s.left = Math.round(((s.lastHere || s.arrived) + t) / 2);   // it left between the last reading here and this one
      events.push({ type: 'left', index: i, t: s.left });
    } else if (!s.arrived && on && run.lastS != null && run.lastS < g.cum[i] && g.s >= g.cum[i] && g.s - run.lastS < 3000) {
      // It drove past between two readings without stopping: take the time by its share of the way.
      const at = Math.round(run.lastT + (g.cum[i] - run.lastS) / Math.max(1, g.s - run.lastS) * (t - run.lastT));
      s.arrived = at; s.left = at;
      events.push({ type: 'arrived', index: i, t: at }, { type: 'left', index: i, t: at });
    }
  });
  run.lastT = t; if (on) run.lastS = g.s; run.bus = bus;
  return events;
}

// ---- estimates from history ----
// usual: the median clock time of arrival at the stop over the last runs of this route.
// predicted: the time of the latest event of this run (left or reached an earlier stop) plus the median
// time that past runs took from that same event to the stop. With no such history: by distance, at a
// city pace, which is rough. deltaMin: predicted minus usual, in minutes (negative = early).
function estimate(run, history, now, tz, opts = {}) {
  const window = opts.window || 15, tgt = run.stops[run.target];
  const out = { predicted: null, basis: null, usual: null, deltaMin: null, samples: 0 };
  if (!tgt) return out;
  const past = history.filter(r => r.route === run.route && r.id !== run.id && r.stops[r.target] && r.stops[r.target].arrived).slice(-window);
  out.samples = past.length;
  if (past.length) out.usual = now - sinceMidnight(now, tz) + Math.round(median(past.map(r => sinceMidnight(r.stops[r.target].arrived, tz))));
  if (tgt.arrived) { out.predicted = tgt.arrived; out.basis = 'arrived'; }
  else {
    find: for (let i = run.target - 1; i >= 0; i--) for (const kind of ['left', 'arrived']) {
      const t0 = run.stops[i][kind]; if (!t0) continue;
      const took = past.map(r => { const s = r.stops.find(x => x.name === run.stops[i].name); return s && s[kind] ? r.stops[r.target].arrived - s[kind] : null; })
        .filter(d => d != null && d > 0 && d < 2 * 3600 * 1000);
      if (took.length) { out.predicted = t0 + Math.round(median(took)); out.basis = 'history'; break find; }
    }
    if (!out.predicted && run.bus) {
      const g = place(run.bus, run.stops), remain = Math.max(g.cum[run.target] - g.s, dist(run.bus, tgt));
      if (g.off < OFF && g.s <= g.cum[run.target] + NEAR) { out.predicted = run.bus.seen + Math.round(remain * 1.4 / 5 * 1000); out.basis = 'distance'; }
    }
    if (!out.predicted && out.usual) { out.predicted = out.usual; out.basis = 'usual'; }
    if (out.predicted && out.predicted < now && out.basis !== 'usual') out.predicted = now;   // overdue: any moment now
  }
  if (out.predicted && out.usual && out.basis !== 'usual' && out.basis !== 'distance') out.deltaMin = Math.round((out.predicted - out.usual) / 60000);
  return out;
}

// ---- what the app, the widget and the Live Activity show ----
function summarize(run, est, now) {
  if (!run) return { listed: false, status: 'idle', updated: now };
  const tgt = run.stops[run.target], bus = run.bus, last = run.stops.length - 1;
  const base = { listed: true, updated: now, runId: run.id, route: run.route, targetIndex: run.target, stop: tgt ? tgt.name : null,
    stops: run.stops.map(s => ({ name: s.name, lat: s.lat, lng: s.lng, arrived: s.arrived, left: s.left })),
    bus, predicted: est.predicted, basis: est.basis, usual: est.usual, deltaMin: est.deltaMin, samples: est.samples };
  if (!bus || !tgt) return { ...base, status: 'waiting', where: bus ? 'Stop not on this route' : 'No bus out yet', distanceM: null, progress: 0 };
  const g = place(bus, run.stops), at = run.stops.findIndex((s, i) => dist(s, bus) < (i === 0 || i === last ? TERMINAL : NEAR));
  const status = tgt.left ? 'passed' : tgt.arrived ? 'arrived' : at < 0 && g.off > OFF ? 'off'
    : at === 0 && !run.stops[0].left ? 'waiting' : 'enroute';
  const where = at >= 0 ? 'At ' + run.stops[at].name : status === 'off' ? 'Away from the route'
    : 'Between ' + run.stops[g.seg].name + ' and ' + run.stops[g.seg + 1].name;
  return { ...base, status, where, distanceM: Math.round(dist(bus, tgt)), progress: Math.max(0, Math.min(1, g.s / (g.cum[run.target] || 1))) };
}

// The Live Activity's content state: small, flat, times in seconds since 1970.
function contentState(sum) {
  const sec = ms => (ms ? Math.round(ms / 1000) : null);
  return { status: sum.status, place: sum.where || '', distanceM: sum.distanceM == null ? null : sum.distanceM, predicted: sec(sum.predicted),
    basis: sum.basis || null, deltaMin: sum.deltaMin == null ? null : sum.deltaMin, progress: sum.progress || 0, updated: sec(sum.updated) };
}

module.exports = { NEAR, TERMINAL, OFF, dist, place, hiddenFields, routeBox, drawnRoute, formBody, snapshot, localParts, dayKey, sinceMidnight, weekday, median, newRun, advance, estimate, summarize, contentState };
