'use strict';
// node --test   (no network: the tracker page is built here from the shape the real one has)
const test = require('node:test'), assert = require('node:assert');
const L = require('./lib');

const TZ = 'America/New_York', ROUTE = /seaport/i, STOP = /maple and 2nd/i;
const STOPS = [['Depot School', 40.0065948, -75.13015], ['Maple and 2nd', 40.0098755, -75.11606], ['Oak St', 40.02175, -75.1104355],
  ['Corner Diner', 40.0229141, -75.09937], ['1750 Main St', 40.0364449, -75.0766754], ['Harbor Terminal', 40.04416, -75.0453]];
const routeJson = (bus, t) => [{ RouteID: 735, RouteName: 'Acme School - Seaport - PM', TravelTimeFromPreviousStopInSecond: 1482,
  Stops: STOPS.map(([Name, Latitude, Longitude], i) => ({ StopID: i, Name, Latitude, Longitude })),
  RouteVehicles: bus ? [{ DeviceName: '840', Latitude: bus[0], Longitude: bus[1], Speed_KmPerHour: 28, ReceivedDateTime: '/Date(' + (t + 5 * 3600000) + ')/', ReceivedDateTime_local: '/Date(' + t + ')/' }] : [] }];
const page = (drawn, labels) => '<form><input type="hidden" name="__VIEWSTATE" id="__VIEWSTATE" value="a&amp;b" /><input type="hidden" name="__EVENTVALIDATION" value="ev" />'
  + labels.map((l, i) => '<input id="ucRouteManager1_lstRoutes_' + i + '" type="checkbox" name="ucRouteManager1$lstRoutes$' + i + '" value="' + i + '" /><label for="ucRouteManager1_lstRoutes_' + i + '">' + l + '</label>').join('')
  + '</form><script>DrawRouteNew(' + JSON.stringify(drawn) + ', false);</script>';

// 15:40 local on a school day, as epoch ms
const T0 = Date.UTC(2026, 11, 16, 20, 40, 0);
const at = (i, f = 0) => [STOPS[i][1] + (STOPS[i + 1] ? (STOPS[i + 1][1] - STOPS[i][1]) * f : 0), STOPS[i][2] + (STOPS[i + 1] ? (STOPS[i + 1][2] - STOPS[i][2]) * f : 0)];
const snapAt = (pos, t) => L.snapshot(routeJson(pos, t)[0], t);

test('page: finds the route box by its label and the hidden fields', () => {
  const html = page(routeJson(null, T0).map(r => ({ ...r, RouteName: 'Acme School - Belmont - PM' })), ['Acme School - Belmont - PM', 'Acme School - Seaport - PM']);
  assert.equal(L.drawnRoute(html, ROUTE), null);
  assert.deepEqual(L.routeBox(html, ROUTE), { field: 'ucRouteManager1$lstRoutes$1', label: 'Acme School - Seaport - PM' });
  assert.equal(L.hiddenFields(html).__VIEWSTATE, 'a&b');
  assert.equal(L.routeBox(page([], ['Acme School - Belmont - PM']), ROUTE), null);
});

test('page: reads the drawn route, and picks the true one of the two times', () => {
  const s = L.snapshot(L.drawnRoute(page(routeJson(at(0, 0.5), T0), ['Acme School - Seaport - PM']), ROUTE), T0 + 4000);
  assert.equal(s.name, 'Seaport PM');
  assert.equal(s.stops.length, 6);
  assert.equal(s.bus.seen, T0);
  assert.equal(s.bus.id, '840');
});

test('time: day key and clock time in the school zone', () => {
  assert.equal(L.dayKey(T0, TZ), '2026-12-16');
  assert.equal(L.sinceMidnight(T0, TZ), (15 * 60 + 40) * 60000);
  assert.equal(L.weekday(T0, TZ), 3);
});

// A whole run: parked at school, leaves, stops at Maple and 2nd, drives past Oak St without stopping.
function drive(dayOffset, legMin) {
  const t0 = T0 + dayOffset * 86400000, run = L.newRun(snapAt(at(0), t0), STOP, TZ), events = [];
  const feed = (pos, min) => events.push(...L.advance(run, snapAt(pos, t0 + min * 60000)));
  feed(at(0), 0); feed(at(0), 1); feed(at(0), 2);              // parked
  feed(at(0, 0.4), 2.5); feed(at(0, 0.8), 2.5 + legMin * 0.6);  // on the way
  feed(at(1), 2.5 + legMin); feed(at(1), 3 + legMin);           // at Maple and 2nd
  feed(at(1, 0.5), 4 + legMin); feed(at(2, 0.2), 6 + legMin);   // past Oak St between two readings
  return { run, events, t0 };
}

test('run: records reaching and leaving each stop', () => {
  const { run, events, t0 } = drive(0, 4);
  assert.equal(run.target, 1);
  assert.equal(run.stops[0].arrived, t0);
  assert.equal(run.stops[0].left, t0 + 2.25 * 60000);           // between the last reading there and the next
  assert.equal(run.stops[1].arrived, t0 + 6.5 * 60000);
  assert.equal(run.stops[1].left, t0 + 7.5 * 60000);
  assert.ok(run.stops[2].arrived > t0 + 8 * 60000 && run.stops[2].arrived < t0 + 10 * 60000, 'passed Oak St between readings');
  assert.equal(run.stops[3].arrived, null);
  assert.deepEqual(events.map(e => e.type + e.index), ['arrived0', 'left0', 'arrived1', 'left1', 'arrived2', 'left2']);
});

test('run: the same reading twice changes nothing', () => {
  const run = L.newRun(snapAt(at(0), T0), STOP, TZ);
  L.advance(run, snapAt(at(0), T0));
  assert.deepEqual(L.advance(run, snapAt(at(0, 0.5), T0)), []);
  assert.equal(run.stops[0].left, null);
});

test('estimate: from history once the bus has left the stop before', () => {
  const history = [drive(-3, 4).run, drive(-2, 6).run, drive(-1, 5).run];   // leg took 4, 6 and 5 min; arrived 15:46:30, 15:48:30, 15:47:30
  const t0 = T0, run = L.newRun(snapAt(at(0), t0), STOP, TZ);
  L.advance(run, snapAt(at(0), t0));
  let e = L.estimate(run, history, t0 + 30000, TZ);
  assert.equal(e.basis, 'history');                              // it has reached the school: usual time from there
  assert.equal(e.samples, 3);
  assert.equal(L.sinceMidnight(e.usual, TZ), (15 * 60 + 47.5) * 60000);
  // today it leaves 10 min late
  L.advance(run, snapAt(at(0), t0 + 12 * 60000)); L.advance(run, snapAt(at(0, 0.5), t0 + 12.5 * 60000));
  e = L.estimate(run, history, t0 + 13 * 60000, TZ);
  assert.equal(e.basis, 'history');
  assert.equal(e.predicted, run.stops[0].left + 5.25 * 60000);   // median of left-school to Maple and 2nd
  assert.equal(e.deltaMin, 10);
  const sum = L.summarize(run, e, t0 + 13 * 60000);
  assert.equal(sum.status, 'enroute');
  assert.equal(sum.where, 'Between Depot School and Maple and 2nd');
  assert.ok(sum.progress > 0.4 && sum.progress < 0.6);
  const cs = L.contentState(sum);
  assert.equal(cs.deltaMin, 10); assert.equal(cs.predicted, Math.round(e.predicted / 1000));
});

test('estimate: with no history, by distance and with no early/late', () => {
  const run = L.newRun(snapAt(at(0), T0), STOP, TZ);
  L.advance(run, snapAt(at(0, 0.5), T0));
  const e = L.estimate(run, [], T0, TZ);
  assert.equal(e.basis, 'distance'); assert.equal(e.deltaMin, null); assert.equal(e.usual, null);
  assert.ok(e.predicted > T0 && e.predicted < T0 + 10 * 60000);
});

// The whole service against a stand-in tracker: GET draws another route, the POST that ticks Seaport's box draws Seaport.
test('service: selects the route on the page, tracks it, and files the run when it is delisted', async () => {
  const http = require('http'), os = require('os'), fs = require('fs'), path = require('path'), { spawn } = require('child_process');
  let listed = true, pos = at(0), posted = '';
  const tracker = http.createServer((req, res) => {
    let body = ''; req.on('data', d => { body += d; }); req.on('end', () => {
      const labels = listed ? ['Acme School - Belmont - PM', 'Acme School - Seaport - PM'] : ['Acme School - Belmont - PM'], now = Date.now();
      const belmont = routeJson(null, now).map(r => ({ ...r, RouteName: 'Acme School - Belmont - PM' }));
      if (req.method === 'POST') posted = body;
      res.setHeader('Set-Cookie', 'ASP.NET_SessionId=abc; path=/; HttpOnly');
      res.end(page(req.method === 'POST' && listed && /lstRoutes%241=on/.test(body) ? routeJson(pos, now) : belmont, labels));
    });
  });
  await new Promise(r => tracker.listen(0, r));
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'sb-')), port = 18000 + Math.floor(Math.random() * 1000);
  const child = spawn(process.execPath, [path.join(__dirname, 'server.js')], { env: { ...process.env, PORT: port, DATA_DIR: dir, TRACKER_URL: 'http://127.0.0.1:' + tracker.address().port + '/RouteManager.aspx?ac=test',
    STOP: 'maple', ACTIVE_DAYS: '0,1,2,3,4,5,6', ACTIVE_HOURS: '0-24', LIVE_SECONDS: '0.2', IDLE_SECONDS: '0.2' }, stdio: 'ignore' });
  const state = async () => (await fetch('http://127.0.0.1:' + port + '/state')).json();
  const until = async (ok, what) => { for (let i = 0; i < 60; i++) { try { const s = await state(); if (ok(s)) return s; } catch (e) {} await new Promise(r => setTimeout(r, 100)); } throw new Error('never: ' + what); };
  try {
    let s = await until(x => x.listed && x.bus, 'listed with a bus');
    assert.equal(s.route, 'Seaport PM'); assert.equal(s.stop, 'Maple and 2nd'); assert.equal(s.status, 'waiting');
    assert.match(posted, /__EVENTTARGET=ucRouteManager1%24lstRoutes%241/); assert.match(posted, /__VIEWSTATE=a%26b/);
    pos = at(0, 0.5); s = await until(x => x.status === 'enroute', 'enroute');
    assert.equal(s.where, 'Between Depot School and Maple and 2nd'); assert.equal(s.basis, 'distance');
    pos = at(1); await until(x => x.status === 'arrived', 'arrived');
    listed = false; await until(x => !x.listed, 'delisted');
    const h = await (await fetch('http://127.0.0.1:' + port + '/history')).json();
    assert.equal(h.runs.length, 1); assert.ok(h.runs[0].stops[1].arrived > 0); assert.ok(h.runs[0].stops[0].left > 0);
  } finally { child.kill(); tracker.close(); fs.rmSync(dir, { recursive: true, force: true }); }
});

test('summary: waiting at the start, arrived, passed, idle', () => {
  const run = L.newRun(snapAt(at(0), T0), STOP, TZ), sum = () => L.summarize(run, L.estimate(run, [], T0, TZ), T0);
  L.advance(run, snapAt(at(0), T0)); assert.equal(sum().status, 'waiting'); assert.equal(sum().where, 'At Depot School');
  L.advance(run, snapAt(at(1), T0 + 300000)); assert.equal(sum().status, 'arrived');
  L.advance(run, snapAt(at(1, 0.6), T0 + 400000)); assert.equal(sum().status, 'passed');
  assert.equal(L.summarize(null, {}, T0).status, 'idle');
});
