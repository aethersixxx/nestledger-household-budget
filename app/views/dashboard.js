// Overview page: this month's numbers at a glance, envelope progress, the
// bills due soonest, and the latest activity.

import { getState, txForMonth, budgetFor, monthKey, DEMO_TODAY } from '../store.js';
import { esc, money, monthNav, progressBar, catColor, catName, dayLabel } from '../ui.js';
import { donut } from '../charts.js';

export function dashboard(params) {
  const month = params.month || params.base;
  const s = getState();
  const txs = txForMonth(month);
  const income = txs.filter((t) => t.kind === 'income').reduce((a, t) => a + t.amount, 0);
  const spend = txs.filter((t) => t.kind === 'expense').reduce((a, t) => a + t.amount, 0);
  const left = income - spend;

  // Envelope progress for the month's top categories.
  const byCat = {};
  txs.filter((t) => t.kind === 'expense').forEach((t) => {
    byCat[t.cat] = (byCat[t.cat] || 0) + t.amount;
  });
  const envRows = Object.entries(byCat)
    .map(([cat, spent]) => ({ cat, spent, limit: budgetFor(cat, month) }))
    .filter((r) => r.limit > 0)
    .sort((a, b) => b.spent - a.spent)
    .slice(0, 5);

  const donutParts = Object.entries(byCat)
    .sort((a, b) => b[1] - a[1])
    .map(([cat, value]) => ({ name: catName(cat), color: catColor(cat), value }));

  const today = new Date(DEMO_TODAY);
  const billsSoon = s.bills
    .filter((b) => !s.paidThisMonth.includes(`${b.id}:${month}`))
    .slice()
    .sort((a, b) => a.day - b.day)
    .slice(0, 4);
  const billsTotal = s.bills.reduce((a, b) => a + b.amount, 0);

  const recent = txs.slice().sort((a, b) => b.date.localeCompare(a.date)).slice(0, 6);

  return monthNav('dashboard', month) + `
  <section class="hero">
    <div class="stat">
      <p class="stat-label">Money left this month</p>
      <p class="stat-big ${left < 0 ? 'neg' : ''}">${money(left)}</p>
      <p class="stat-sub">of ${money(income)} income</p>
    </div>
    <div class="stat-grid">
      <div class="mini"><p class="mini-label">Income</p><p class="mini-val up">${money(income, { sign: true })}</p></div>
      <div class="mini"><p class="mini-label">Spent</p><p class="mini-val down">${money(-spend, { sign: true })}</p></div>
      <div class="mini"><p class="mini-label">Scheduled bills</p><p class="mini-val">${money(billsTotal)}</p></div>
      <div class="mini"><p class="mini-label">Goals funded</p><p class="mini-val">${Math.round((s.goals.reduce((a, g) => a + g.saved, 0) / Math.max(1, s.goals.reduce((a, g) => a + g.target, 0))) * 100)}%</p></div>
    </div>
  </section>

  <div class="cols">
    <section class="card">
      <h2>Where the money goes</h2>
      ${donut(donutParts, spend, money(spend).replace(/\.\d\d$/, ''))}
    </section>
    <section class="card">
      <h2>Envelope progress</h2>
      <ul class="env-list">
        ${envRows
          .map(
            (r) => `<li>
              <div class="env-head"><a href="#/budget/${month}" data-nav>${esc(catName(r.cat))}</a><span>${money(r.spent)} / ${money(r.limit)}</span></div>
              ${progressBar(r.spent, r.limit, catColor(r.cat))}
            </li>`,
          )
          .join('')}
        ${envRows.length === 0 ? '<li class="empty">No spending recorded yet this month.</li>' : ''}
      </ul>
    </section>
  </div>

  <div class="cols">
    <section class="card">
      <h2>Due soon <a class="more" href="#/bills" data-nav>All bills &rarr;</a></h2>
      <ul class="bill-list">
        ${billsSoon
          .map(
            (b) => `<li>
              <span class="due">${dayLabel(`${month}-${String(Math.min(b.day, 28)).padStart(2, '0')}`)}</span>
              <span class="bill-name">${esc(b.name)}${b.autopay ? ' <span class="tag">autopay</span>' : ''}</span>
              <strong>${money(b.amount)}</strong>
            </li>`,
          )
          .join('')}
        ${billsSoon.length === 0 ? '<li class="empty">Everything is marked paid — nice.</li>' : ''}
      </ul>
    </section>
    <section class="card">
      <h2>Latest activity <a class="more" href="#/transactions" data-nav>All transactions &rarr;</a></h2>
      <ul class="tx-list">
        ${recent
          .map(
            (t) => `<li>
              <span class="dot" style="background:${catColor(t.cat)}"></span>
              <span class="tx-note">${esc(t.note || catName(t.cat))}<small>${dayLabel(t.date)} · ${esc(catName(t.cat))}</small></span>
              <strong class="${t.kind === 'income' ? 'up' : ''}">${money(t.kind === 'income' ? t.amount : -t.amount, { sign: true })}</strong>
            </li>`,
          )
          .join('')}
        ${recent.length === 0 ? '<li class="empty">Nothing logged yet — add the first transaction.</li>' : ''}
      </ul>
    </section>
  </div>`;
}
