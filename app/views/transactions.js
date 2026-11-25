// Transactions: the running ledger. Add, edit and delete entries, filter by
// month, category, member note text and kind; totals react to the filters.

import { getState, CATEGORIES, addTx, deleteTx, txForMonth } from '../store.js';
import { esc, money, monthNav, monthOptions, monthLabel, catName, catColor, dayLabel } from '../ui.js';

export function transactions(params) {
  const month = params.month || params.base;
  const s = getState();
  const filterCat = params.cat || 'all';
  const filterKind = params.kind || 'all';
  const q = (params.q || '').toLowerCase();

  let txs = txForMonth(month);
  if (filterCat !== 'all') txs = txs.filter((t) => t.cat === filterCat);
  if (filterKind !== 'all') txs = txs.filter((t) => t.kind === filterKind);
  if (q) txs = txs.filter((t) => (t.note || '').toLowerCase().includes(q) || catName(t.cat).toLowerCase().includes(q));
  txs = txs.slice().sort((a, b) => b.date.localeCompare(a.date));

  const inc = txs.filter((t) => t.kind === 'income').reduce((a, t) => a + t.amount, 0);
  const exp = txs.filter((t) => t.kind === 'expense').reduce((a, t) => a + t.amount, 0);

  const catOpts = CATEGORIES.map(
    (c) => `<option value="${c.id}" ${filterCat === c.id ? 'selected' : ''}>${esc(c.name)}</option>`,
  ).join('');
  const monthOpts = monthOptions(month).map(
    (m) => `<option value="${m}" ${m === month ? 'selected' : ''}>${m}</option>`,
  ).join('');

  return monthNav('transactions', month) + `
  <section class="card">
    <h2>Add a transaction</h2>
    <form id="tx-form" class="tx-form">
      <label>Kind
        <select name="kind" required>
          <option value="expense">Money out</option>
          <option value="income">Money in</option>
        </select>
      </label>
      <label>Amount <input name="amount" type="number" min="0.01" step="0.01" required placeholder="24.50"></label>
      <label>Category
        <select name="cat" required>
          <optgroup label="Expense"> ${CATEGORIES.filter((c) => !['salary', 'other'].includes(c.id)).map((c) => `<option value="${c.id}">${esc(c.name)}</option>`).join('')}
          <optgroup label="Income"> ${CATEGORIES.filter((c) => ['salary', 'other'].includes(c.id)).map((c) => `<option value="${c.id}">${esc(c.name)}</option>`).join('')}
        </select>
      </label>
      <label>Date <input name="date" type="date" value="${month}-15" required></label>
      <label class="wide">Note <input name="note" type="text" maxlength="60" placeholder="What was it for?"></label>
      <button class="btn primary" type="submit">Add to ledger</button>
    </form>
  </section>

  <section class="card">
    <h2>${monthLabel(month)} ledger <span class="count">${txs.length} entries</span></h2>
    <form id="tx-filters" class="filters">
      <label>Month <select name="month">${monthOpts}</select></label>
      <label>Category <select name="cat">
        <option value="all">All categories</option>${catOpts}
      </select></label>
      <label>Kind <select name="kind">
        <option value="all">In &amp; out</option>
        <option value="expense" ${filterKind === 'expense' ? 'selected' : ''}>Money out</option>
        <option value="income" ${filterKind === 'income' ? 'selected' : ''}>Money in</option>
      </select></label>
      <label class="wide">Search <input name="q" type="search" value="${esc(params.q || '')}" placeholder="Note or category…"></label>
    </form>
    <p class="totals">Filtered totals: <strong class="up">${money(inc, { sign: true })}</strong> in · <strong class="down">${money(-exp, { sign: true })}</strong> out</p>
    <table class="tx-table">
      <thead><tr><th>Date</th><th>Category</th><th>Note</th><th class="num">Amount</th><th></th></tr></thead>
      <tbody>
        ${txs
          .map(
            (t) => `<tr>
              <td>${dayLabel(t.date)}</td>
              <td><span class="dot" style="background:${catColor(t.cat)}"></span> ${esc(catName(t.cat))}</td>
              <td class="note">${esc(t.note || '—')}</td>
              <td class="num ${t.kind === 'income' ? 'up' : ''}">${money(t.kind === 'income' ? t.amount : -t.amount, { sign: true })}</td>
              <td><button class="btn ghost small del-tx" data-id="${t.id}" type="button" aria-label="Delete ${esc(t.note || 'transaction')}">Delete</button></td>
            </tr>`,
          )
          .join('')}
        ${txs.length === 0 ? '<tr><td colspan="5" class="empty">No transactions match these filters.</td></tr>' : ''}
      </tbody>
    </table>
  </section>`;
}
