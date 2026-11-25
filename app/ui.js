// Small presentation helpers shared by every view: money and date formatting,
// HTML escaping, month pickers and the shared page chrome (sidebar nav + top bar).

import { getState, CATEGORIES } from './store.js';

export const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

export function money(n, { sign = false } = {}) {
  const cur = getState().currency;
  const abs = Math.abs(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const prefix = n < 0 ? '−' : sign && n > 0 ? '+' : '';
  return `${prefix}${cur}${abs}`;
}

export function monthLabel(month) {
  const [y, m] = month.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, 1)).toLocaleDateString('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' });
}

export function shortMonth(month) {
  const [, m] = month.split('-').map(Number);
  return new Date(Date.UTC(2000, m - 1, 1)).toLocaleDateString('en-US', { month: 'short', timeZone: 'UTC' });
}

export function dayLabel(date) {
  const [y, m, d] = date.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });
}

export function catName(id) {
  const c = CATEGORIES.find((x) => x.id === id);
  return c ? c.name : id;
}

export function catColor(id) {
  const c = CATEGORIES.find((x) => x.id === id);
  return c ? c.color : '#777';
}

export function monthOptions(current, back = 7) {
  const out = [];
  for (let i = back; i >= 0; i--) {
    const [y, m] = current.split('-').map(Number);
    const d = new Date(Date.UTC(y, m - 1 - i, 1));
    out.push(`${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}`);
  }
  return out;
}

export function monthNav(route, month) {
  const [y, m] = month.split('-').map(Number);
  const prev = new Date(Date.UTC(y, m - 2, 1));
  const next = new Date(Date.UTC(y, m, 1));
  const fmt = (d) => `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}`;
  return `<nav class="month-nav" aria-label="Month">
    <a href="#/${route}/${fmt(prev)}" data-nav>&larr; ${shortMonth(fmt(prev))}</a>
    <strong>${monthLabel(month)}</strong>
    <a href="#/${route}/${fmt(next)}" data-nav>${shortMonth(fmt(next))} &rarr;</a>
  </nav>`;
}

export function progressBar(spent, limit, color) {
  const pct = limit > 0 ? Math.min(100, Math.round((spent / limit) * 100)) : 0;
  const over = spent > limit;
  return `<div class="bar" role="img" aria-label="${pct}% of budget used">
    <div class="bar-fill${over ? ' over' : ''}" style="width:${pct}%;${color ? `background:${color}` : ''}"></div>
  </div>`;
}

export function progressRing(pct, label) {
  const r = 26, c = 2 * Math.PI * r;
  const on = Math.min(100, Math.max(0, pct));
  return `<svg class="ring" viewBox="0 0 64 64" role="img" aria-label="${Math.round(pct)}% funded">
    <circle cx="32" cy="32" r="${r}" class="ring-bg"></circle>
    <circle cx="32" cy="32" r="${r}" class="ring-fg" stroke-dasharray="${((on / 100) * c).toFixed(1)} ${c.toFixed(1)}"></circle>
    <text x="32" y="36" text-anchor="middle">${label}</text>
  </svg>`;
}

// The chrome around every page: household switcher, month clock, and the nav
// that reaches each section in one click on desktop and in the bottom bar on phone.
export function shell(active, month, content) {
  const s = getState();
  const links = [
    ['dashboard', 'Overview', '#/dashboard'],
    ['transactions', 'Transactions', '#/transactions'],
    ['budget', 'Budget envelopes', '#/budget'],
    ['bills', 'Bills & due dates', '#/bills'],
    ['goals', 'Savings goals', '#/goals'],
    ['reports', 'Reports', '#/reports'],
    ['guide', 'Budget guide', '#/guide'],
    ['settings', 'Settings', '#/settings'],
  ];
  const nav = links
    .map(([id, label, href]) => `<a href="${href}" data-nav class="${active === id ? 'active' : ''}" ${active === id ? 'aria-current="page"' : ''}>${label}</a>`)
    .join('');
  return `
  <div class="frame">
    <aside class="side">
      <a class="brand" href="#/dashboard" data-nav>
        <span class="brand-mark" aria-hidden="true"></span>
        <span>Nest<em>Ledger</em></span>
      </a>
      <nav class="side-nav" aria-label="Sections">${nav}</nav>
      <div class="side-foot">
        <p class="who">${esc(s.household)}</p>
        <p class="since">Demo data · resets in Settings</p>
      </div>
    </aside>
    <div class="page">
      <header class="topbar">
        <p class="crumb">${esc(s.household)} · ${monthLabel(month)}</p>
        <div class="cash">
          <span class="chip">Checking <strong>${money(s.accounts.checking)}</strong></span>
          <span class="chip">Savings <strong>${money(s.accounts.savings)}</strong></span>
        </div>
      </header>
      <main class="content" id="content">${content}</main>
    </div>
  </div>
  <nav class="tabbar" aria-label="Sections (phone)">
    ${links.slice(0, 5).map(([id, label, href]) => `<a href="${href}" data-nav class="${active === id ? 'active' : ''}">${label.split(' ')[0]}</a>`).join('')}
    <a href="#/settings" data-nav class="${active === 'settings' ? 'active' : ''}">More</a>
  </nav>`;
}
