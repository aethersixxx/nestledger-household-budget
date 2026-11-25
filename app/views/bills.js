// Bills: the recurring monthly commitments, with paid toggles per month, the
// days each falls due, autopay flags, and a form for a new bill.

import { getState, togglePaid, addBill, deleteBill, CATEGORIES } from '../store.js';
import { esc, money, monthNav, monthLabel, catName } from '../ui.js';

export function bills(params) {
  const month = params.month || params.base;
  const s = getState();
  const isPaid = (b) => s.paidThisMonth.includes(`${b.id}:${month}`);
  const total = s.bills.reduce((a, b) => a + b.amount, 0);
  const unpaid = s.bills.filter((b) => !isPaid(b)).reduce((a, b) => a + b.amount, 0);
  const todayDay = Number(month === '2026-11' ? '24' : '1');
  const overdue = s.bills.filter((b) => !isPaid(b) && b.day < todayDay);

  const catOpts = CATEGORIES.filter((c) => !['salary', 'other'].includes(c.id))
    .map((c) => `<option value="${c.id}">${esc(c.name)}</option>`)
    .join('');

  return monthNav('bills', month) + `
  <section class="card">
    <h2>${monthLabel(month)} bills</h2>
    <p class="totals">${s.bills.length} recurring bills · <strong>${money(total)}</strong> scheduled · <strong class="neg">${money(unpaid)}</strong> still to pay${overdue.length ? ` · <strong class="neg">${overdue.length} past due</strong>` : ''}</p>
    <table class="bill-table">
      <thead><tr><th>Due</th><th>Bill</th><th>Category</th><th class="num">Amount</th><th>Status</th><th></th></tr></thead>
      <tbody>
        ${s.bills
          .map(
            (b) => {
              const paid = isPaid(b);
              const late = !paid && b.day < todayDay;
              return `<tr class="${late ? 'late' : ''}">
                <td>Day ${b.day}${b.autopay ? ' <span class="tag">autopay</span>' : ''}</td>
                <td>${esc(b.name)}</td>
                <td>${esc(catName(b.cat))}</td>
                <td class="num">${money(b.amount)}</td>
                <td><button class="btn small ${paid ? 'ghost' : 'primary'} toggle-paid" data-id="${b.id}" data-month="${month}" type="button">${paid ? 'Paid ✓' : late ? 'Mark paid (late)' : 'Mark paid'}</button></td>
                <td><button class="btn ghost small del-bill" data-id="${b.id}" type="button" aria-label="Delete ${esc(b.name)}">✕</button></td>
              </tr>`;
            },
          )
          .join('')}
      </tbody>
    </table>
  </section>

  <section class="card">
    <h2>Add a recurring bill</h2>
    <form id="bill-form" class="tx-form">
      <label class="wide">Name <input name="name" required maxlength="60" placeholder="e.g. Pet insurance"></label>
      <label>Amount <input name="amount" type="number" min="0.01" step="0.01" required placeholder="25.00"></label>
      <label>Due day <input name="day" type="number" min="1" max="28" required placeholder="15"></label>
      <label>Category <select name="cat">${catOpts}</select></label>
      <label>Autopay <select name="autopay"><option value="no">No — I pay it</option><option value="yes">Yes, charged automatically</option></select></label>
      <button class="btn primary" type="submit">Add bill</button>
    </form>
  </section>`;
}
