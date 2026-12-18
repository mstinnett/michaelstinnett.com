# Seaport Bus

Tracks a school bus route (Seaport) to one stop, keeps a record of when it
arrives, and says whether today's run is early or late. Two parts:

- **`server/`** — a small logger for the **NAS**, next to `perdiem-sync`. It watches the
  school's tracker page, records each run, estimates the arrival from history, and drives
  the iPhone **Live Activity** through Apple's push service.
- **`ios/`** — the iPhone app: a live map, the history, a Home/Lock Screen widget, and the
  Live Activity (Lock Screen and Dynamic Island).

> **Status: not yet built or run on a device.** The logger's logic is covered by tests
> (`node --test` in `server/`), including a stand-in tracker. The Swift was written without
> Xcode at hand, so expect to fix a compile error or two on the first build. The tracker
> has no official API: the logger reads its web page, and will need a fix if that page changes.

This repository is public. **The tracker link's access code and the Apple push key never
go in it**: they live in `server/.env` and `server/keys/` on the NAS (both git-ignored),
and the app keeps the link on the phone.

## How it works

```
school tracker page  <--- every 30 s during a run ---  logger (NAS)  ---> Apple push ---> Live Activity
                                                          ^   |
                                              app + widget    history.json
                                              (over Tailscale)
```

- The tracker lists a route **only while its bus is out**. On school days, 6:00–19:00, the
  logger looks every 5 minutes; once Seaport is listed it looks every 30 seconds.
- A **run** is one trip (e.g. `2026-12-16 Seaport PM`). For every stop the logger records
  when the bus **arrived** and **left**. A bus that drives past a stop between two looks is
  timed by its share of the way.
- **Estimate.** *Usual* = the median clock time the bus reached your stop over the last 15
  runs of that route. *Predicted* = the time of the latest thing that happened this run
  (it left, or reached, an earlier stop) plus the median time past runs took from that same
  point to your stop. *Early/late* = predicted minus usual. Until a route has history, the
  time is a rough guess from distance and the app says so; early/late appears after the
  first recorded run and gets steadier over a week or two.
- **Live Activity.** When the bus goes out the logger starts it by push (no need to open the
  app), updates it as things change, alerts when the bus leaves the stop before yours and when
  it reaches yours, and ends it 10 minutes after the bus has left your stop.

## 1. Apple developer setup (once)

In [Certificates, IDs & Profiles](https://developer.apple.com/account/resources):

1. **Identifiers → App IDs**: `com.michaelstinnett.seaportbus` with **Push Notifications**
   and **App Groups**; and `com.michaelstinnett.seaportbus.widgets` with **App Groups**.
   (Xcode's automatic signing creates these for you on the first build.)
2. **Identifiers → App Groups**: `group.com.michaelstinnett.seaportbus`.
3. **Keys → +**: enable **Apple Push Notifications service (APNs)**, download the
   `AuthKey_XXXXXXXXXX.p8` (you can download it only once). Note its **Key ID** and your
   **Team ID**.

To use other identifiers, change them in `ios/project.yml`, `ios/Shared/API.swift`
(`AppSettings.group`) and `APNS_BUNDLE_ID`.

## 2. Run the logger on the NAS

```sh
cd seaport-bus/server
cp .env.example .env          # then edit: TRACKER_URL, APNS_KEY_ID, APNS_TEAM_ID, APNS_KEY_FILE
mkdir -p keys && cp ~/AuthKey_XXXXXXXXXX.p8 keys/
docker compose up -d --build  # listens on 127.0.0.1:8788, data in ./data
docker compose logs -f        # "run began …", "arrived <your stop> 3:46 PM", …
```

Expose it on the tailnet over HTTPS, on its own port so it does not collide with Per Diem:

```sh
tailscale serve --bg --https=8443 8788   # see `tailscale serve --help` if your version differs
tailscale serve status        # shows the URL, e.g. https://nas.your-tailnet.ts.net:8443
```

As with Per Diem: use `serve`, **not** `funnel`. The NAS needs outbound internet to reach
the tracker and `api.push.apple.com`.

Settings (`.env`):

| | |
|---|---|
| `TRACKER_URL` | the school's link, with its access code |
| `ROUTE`, `STOP` | which route and stop, matched in the name (e.g. `seaport`, and part of your stop's name) |
| `TZ_NAME`, `ACTIVE_DAYS`, `ACTIVE_HOURS` | when a bus may run (`America/New_York`, `1,2,3,4,5`, `6-19`) |
| `IDLE_SECONDS`, `LIVE_SECONDS` | how often to look when the route is not / is listed (300, 30) |
| `APNS_KEY_FILE`, `APNS_KEY_ID`, `APNS_TEAM_ID`, `APNS_BUNDLE_ID` | Apple push; without them it logs and estimates but sends no pushes |
| `TOKEN` | optional: requests must then send `Authorization: Bearer <TOKEN>` |

Endpoints:

| | |
|---|---|
| `GET /health` | liveness, whether the tracker link and push are set, the last error |
| `GET /state` | the current run: status, where the bus is, stops with times, predicted and usual arrival |
| `GET /history?limit=60` | finished runs, newest first |
| `POST /register` | `{kind: "start" \| "activity", token, env}` — the app's Live Activity push tokens |
| `POST /unregister` | `{token}` |

Data: `data/history.json` (back it up), `data/current.json` (the run in progress, so a
restart loses nothing), `data/devices.json` (push tokens).

## 3. Build the app

On a Mac with Xcode 16 or later:

```sh
brew install xcodegen
cd seaport-bus/ios
xcodegen                      # writes SeaportBus.xcodeproj
open SeaportBus.xcodeproj
```

1. For **both** targets (SeaportBus and SeaportBusWidgets): *Signing & Capabilities* → pick
   your team.
2. Run on the iPhone (iOS 18 or later). Live Activities don't run usefully in the Simulator
   with pushes.
3. In the app: **Settings** → the logger's address from `tailscale serve status` → **Save
   and test**. It should say the phone is registered for the Live Activity. Paste the
   school's tracker link too, so the compass button on **Now** opens it.
4. Add the **Seaport Bus** widget to the Home or Lock Screen if you like.

A build run from Xcode uses Apple's *development* push service; a TestFlight or App Store
build uses *production*. The app tells the logger which, so both work with the same key.

## Checking that it works

- `curl -s localhost:8788/health` on the NAS → `"tracker": true, "push": true`.
- During a run, `docker compose logs -f` shows the stops as the bus reaches them, and any push that Apple refused, with its reason.
- In the app, **Settings → Live Activity → Start now** starts one by hand; the logger then
  updates it during the next run.
- `cd server && node --test` runs the logger's tests.

## Known limits

- **No official arrival time.** The tracker's own "minutes to stop" sits behind its Monitor
  form and was not reachable when this was written; the estimate comes from recorded history.
- **Half days and schedule changes** are picked up as long as the run falls inside
  `ACTIVE_HOURS`.
- **iOS decides how often the Home Screen widget reloads** (every 5–15 minutes at best). The
  Live Activity is the live view.
- The phone must be **on the tailnet** to open the app's data or register its push tokens.
  Pushes themselves come from Apple and arrive anywhere.
