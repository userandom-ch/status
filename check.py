"""Check the userandom.ch services and write data.json for the page.

Run by GitHub Actions every 5 minutes, outside the server being
checked, so the status page stays up when the server is down.
History (last 24 h of checks) is kept in history.json.
"""
import concurrent.futures
import json
import os
import time
import urllib.error
import urllib.request

BASE = os.path.dirname(os.path.abspath(__file__))
HISTORY = os.path.join(BASE, "history.json")
DATA = os.path.join(BASE, "data.json")
KEEP = 24 * 3600

TARGETS = [
    ("Shelf", "https://shelf.userandom.ch/login"),
    ("Dashboard", "https://dashboard.userandom.ch/login"),
    ("Hub", "https://userandom.ch/"),
    ("Skins", "https://skins.userandom.ch/login"),
    ("Random", "https://random.userandom.ch/login"),
    ("Health", "https://health.userandom.ch/login"),
    ("Stats", "https://stats.userandom.ch/login"),
]


def probe(url):
    """Return (ok, milliseconds) for one HTTP GET."""
    req = urllib.request.Request(url, headers={
        "User-Agent": "status.userandom.ch checker",
        "Cookie": "rien-counted=1",  # do not inflate the landing counter
    })
    start = time.time()
    try:
        with urllib.request.urlopen(req, timeout=10) as resp:
            resp.read(512)
            code = resp.status
    except urllib.error.HTTPError as e:
        code = e.code
    except Exception:
        return False, int((time.time() - start) * 1000)
    return 200 <= code < 400, int((time.time() - start) * 1000)


def main():
    now = int(time.time())
    try:
        with open(HISTORY) as f:
            history = json.load(f)
    except (OSError, ValueError):
        history = {}

    # Probe in parallel: worst case is one 10 s timeout, not seven.
    # executor.map keeps TARGETS order in the output.
    with concurrent.futures.ThreadPoolExecutor(
            max_workers=len(TARGETS)) as pool:
        results = list(pool.map(probe, [url for _, url in TARGETS]))

    services = []
    for (name, url), (ok, ms) in zip(TARGETS, results):
        rows = [r for r in history.get(name, []) if r[0] >= now - KEEP]
        rows.append([now, int(ok)])
        history[name] = rows

        buckets = []
        for h in range(24):
            lo = now - (24 - h) * 3600
            hi = lo + 3600
            in_hour = [r for r in rows
                       if lo <= r[0] < hi or (h == 23 and r[0] == now)]
            if in_hour:
                buckets.append(round(
                    100 * sum(r[1] for r in in_hour) / len(in_hour), 1))
            else:
                buckets.append(None)
        uptime = round(100 * sum(r[1] for r in rows) / len(rows), 1)
        services.append({
            "name": name, "url": url, "ok": ok, "ms": ms,
            "checked_at": now, "uptime_24h": uptime, "hourly": buckets,
        })

    with open(HISTORY, "w") as f:
        json.dump(history, f)
    with open(DATA, "w") as f:
        json.dump({"now": now, "services": services}, f)
    print(", ".join(
        "%s %s %dms" % (s["name"], "up" if s["ok"] else "DOWN", s["ms"])
        for s in services))


if __name__ == "__main__":
    main()
