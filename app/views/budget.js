// Budget envelopes: a limit per category per month, spending against it, and
// inline editing that saves straight back to the store.

import { getState, txForMonth, budgetFor, setBudget, CATEGORIES, DEMO_TODAY } from '../store.js';
import { esc, money, monthNav, progressBar, catColor, catName, monthLabel } from '../ui.js';

const EXPENSE_CATS = CATEGORIES.filter((c) => !['salary', 'other'].includes(c.id));

export function budget(params) {
  const month = params.month || params.base;
  const txs = txForMonth(month);
  const byCat = {};
  txs.filter((t) => t.kind === 'expense').forEach((t) => {
    byCat[t.cat] = (byCat[t.cat] || 0) + t.amount;
  });

  const rows = EXPENSE_CATS.map((c) => {
    const spent = byCat[c.id] || 0;
    const limit = budgetFor(c.id, month);
    const left = limit - spent;
    return { cat: c, spent, limit, left };
  }).sort((a, b) => b.spent - a.spent || a.cat.name.localeCompare(b.cat.name));

  const totalLimit = rows.reduce((a, r) => a + r.limit, 0);
  const totalSpent = rows.reduce((a, r) => a + r.spent, 0);
  const overCount = rows.filter((r) => r.left < 0).length;

  return monthNav('budget', month) + `
  <section class="card">
    <h2>${monthLabel(month)} envelopes</h2>
    <p class="lead">Set a plan for each category, then watch the fill bars. ${overCount ? `<strong class="neg">${overCount} envelope${overCount > 1 ? 's are' : ' is'} over plan.</strong>` : 'Every envelope is inside its plan so far.'}</p>
    <p class="totals">Planned <strong>${money(totalLimit)}</strong> · spent <strong>${money(totalSpent)}</strong> · remaining <strong class="${totalLimit - totalSpent < 0 ? 'neg' : 'up'}">${money(totalLimit - totalSpent)}</strong></p>
    <ul class="envelope-list">
      ${rows
        .map(
          (r) => `<li class="envelope">
            <div class="env-head">
              <span class="dot" style="background:${r.cat.color}"></span>
              <strong>${esc(r.cat.name)}</strong>
              <span class="env-nums ${r.left < 0 ? 'neg' : ''}">${r.left < 0 ? `${money(-r.left)} over` : `${money(r.left)} left`}</span>
            </div>
            ${progressBar(r.spent, r.limit, r.cat.color)}
            <div class="env-foot">
              <span>${money(r.spent)} of <input class="limit-input" data-cat="${r.cat.id}" data-month="${month}" type="number" min="0" step="5" value="${r.limit}" aria-label="${esc(r.cat.name)} limit"> planned</span>
              <span>${Math.round(r.limit > 0 ? (r.spent / r.limit) * 100 : 0)}% used</span>
            </div>
          </li>`,
        )
        .join('')}
    </ul>
  </section>`;
}
