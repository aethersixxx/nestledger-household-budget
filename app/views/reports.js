// Reports: six months of income versus spending, spending by category, the
// net-savings trend, and the biggest single expenses of the window.

import { getState, shiftMonth, monthKey } from '../store.js';
import { money, shortMonth, catName, catColor, dayLabel, esc, monthNav } from '../ui.js';
import { groupedBars, donut, trend, bars } from '../charts.js';

function windowData(month, n = 6) {
  const s = getState();
  const months = [];
  for (let i = n - 1; i >= 0; i--) months.push(shiftMonth(month, -i));
  const rows = months.map((m) => {
    const txs = s.transactions.filter((t) => monthKey(t.date) === m);
    return {
      month: m,
      income: txs.filter((t) => t.kind === 'income').reduce((a, t) => a + t.amount, 0),
      spend: txs.filter((t) => t.kind === 'expense').reduce((a, t) => a + t.amount, 0),
      txs,
    };
  });
  return rows;
}

export function reports(params) {
  const month = params.month || params.base;
  const rows = windowData(month);
  const labels = rows.map((r) => shortMonth(r.month));
  const incomes = rows.map((r) => Math.round(r.income));
  const spends = rows.map((r) => Math.round(r.spend));
  const nets = rows.map((r) => Math.round(r.income - r.spend));

  // Category mix across the whole six-month window.
  const byCat = {};
  rows.forEach((r) => r.txs.filter((t) => t.kind === 'expense').forEach((t) => {
    byCat[t.cat] = (byCat[t.cat] || 0) + t.amount;
  }));
  const parts = Object.entries(byCat)
    .sort((a, b) => b[1] - a[1])
    .map(([cat, value]) => ({ name: catName(cat), color: catColor(cat), value }));
  const windowSpend = parts.reduce((a, p) => a + p.value, 0);

  const biggest = getState().transactions
    .filter((t) => t.kind === 'expense' && rows.some((r) => r.month === monthKey(t.date)))
    .sort((a, b) => b.amount - a.amount)
    .slice(0, 5);

  const avgSpend = Math.round(windowSpend / rows.length);
  const best = nets.indexOf(Math.max(...nets));

  return monthNav('reports', month) + `
  <section class="card">
    <h2>Income vs spending</h2>
    ${groupedBars(incomes, spends, labels)}
    <p class="totals">Average month: <strong>${money(avgSpend)}</strong> spent · best saving month: <strong>${labels[best]}</strong> (${money(nets[best], { sign: true })})</p>
  </section>

  <div class="cols">
    <section class="card">
      <h2>Category mix, six months</h2>
      ${donut(parts, windowSpend, money(windowSpend).replace(/\.\d\d$/, ''))}
    </section>
    <section class="card">
      <h2>Net saved per month</h2>
      ${bars(nets, labels, { unit: '' })}
    </section>
  </div>

  <section class="card">
    <h2>Biggest single expenses in the window</h2>
    <table class="tx-table">
      <thead><tr><th>Date</th><th>Category</th><th>Note</th><th class="num">Amount</th></tr></thead>
      <tbody>
        ${biggest
          .map(
            (t) => `<tr><td>${dayLabel(t.date)}</td><td><span class="dot" style="background:${catColor(t.cat)}"></span> ${esc(catName(t.cat))}</td><td class="note">${esc(t.note)}</td><td class="num">${money(t.amount)}</td></tr>`,
          )
          .join('')}
      </tbody>
    </table>
  </section>`;
}
