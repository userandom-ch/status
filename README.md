# Status page

Public status page for the userandom.ch services, live at
https://status.userandom.ch.

Hosted on GitHub Pages, deliberately outside the server it checks:
if the server goes down, this page stays up and says so.

## How it works

- A GitHub Actions workflow (`.github/workflows/status.yml`) is
  scheduled every 5 minutes and runs on every push to `main`.
  GitHub can delay or drop scheduled runs under load, so the cron
  uses offset minutes with a second attempt two minutes later, and
  the page flags its data as stale when no check has landed for
  15 minutes.
- `check.py` probes Shelf, Dashboard, Hub, Skins, Random, Health and Stats
  over HTTPS, appends the result to `history.json` (last 24 hours)
  and writes `data.json` with the current state and hourly uptime.
- The workflow commits the updated data and deploys the page
  (`index.html`, `style.css`, `app.js`, `data.json`) to GitHub Pages.
- `CNAME` points the Pages site at `status.userandom.ch`.

No secrets, no account data: only up/down and response times.
