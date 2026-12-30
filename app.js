"use strict";

const servicesEl = document.getElementById("services");
const bannerEl = document.getElementById("banner");
const updatedEl = document.getElementById("updated");

function ago(ts, now) {
  if (!ts) return "never checked";
  const s = Math.max(0, Math.round(now - ts));
  if (s < 90) return "just now";
  return Math.round(s / 60) + " min ago";
}

function render(data) {
  const down = data.services.filter(s => s.ok === false);
  const stale = Date.now() / 1000 - data.now > 15 * 60;
  bannerEl.className = "banner show " +
    (stale ? "stale" : down.length ? "down" : "ok");
  bannerEl.textContent = stale
    ? "Status data is stale — checks are not running."
    : down.length
      ? down.length + (down.length === 1 ? " service is down." : " services are down.")
      : "All services are online.";
  updatedEl.textContent = "Last checked: " +
    new Date(data.now * 1000).toLocaleTimeString([], {hour: "2-digit", minute: "2-digit"});

  servicesEl.textContent = "";
  data.services.forEach(s => {
    const card = document.createElement("section");
    card.className = "card";
    const top = document.createElement("div");
    top.className = "top";
    const name = document.createElement("div");
    name.className = "name";
    const dot = document.createElement("span");
    dot.className = "dot " + (s.ok === null ? "" : s.ok ? "on" : "off");
    const link = document.createElement("a");
    link.href = s.url;
    link.textContent = s.name;
    name.append(dot, link);
    const state = document.createElement("div");
    state.className = "state " + (s.ok === null ? "" : s.ok ? "on" : "off");
    state.textContent = s.ok === null ? "Pending" : s.ok ? "Online" : "Offline";
    top.append(name, state);

    const meta = document.createElement("div");
    meta.className = "meta";
    const parts = [];
    if (s.ms !== null) parts.push(s.ms + " ms response");
    if (s.uptime_24h !== null) parts.push(s.uptime_24h + "% over 24 h");
    parts.push("checked " + ago(s.checked_at, Date.now() / 1000));
    parts.forEach(p => {
      const span = document.createElement("span");
      span.textContent = p;
      meta.appendChild(span);
    });

    const bars = document.createElement("div");
    bars.className = "bars";
    s.hourly.forEach(v => {
      const bar = document.createElement("i");
      if (v !== null) {
        bar.className = v >= 99 ? "good" : v >= 50 ? "partial" : "bad";
        bar.title = v + " %";
      } else {
        bar.title = "no data";
      }
      bars.appendChild(bar);
    });
    const scale = document.createElement("div");
    scale.className = "scale";
    scale.innerHTML = "<span>24 h ago</span><span>now</span>";

    card.append(top, meta, bars, scale);
    servicesEl.appendChild(card);
  });
}

async function load() {
  try {
    const r = await fetch("data.json?t=" + Date.now());
    render(await r.json());
  } catch (e) {
    updatedEl.textContent = "Could not load the status.";
  }
}

load();
setInterval(load, 30000);
