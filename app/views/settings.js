// Settings: household name and members, account balances, category list with
// budgets, and the demo-data controls (reset, export, import nothing — the
// export is a download of the whole state as JSON).

import { getState, update, resetAll, CATEGORIES, defaultBudgets } from '../store.js';
import { esc, money } from '../ui.js';

export function settings() {
  const s = getState();
  return `
  <section class="card">
    <h2>Household</h2>
    <form id="house-form" class="tx-form">
      <label class="wide">Household name <input name="household" value="${esc(s.household)}" maxlength="60" required></label>
      <label class="wide">Members (comma-separated) <input name="members" value="${esc(s.members.join(', '))}"></label>
      <label>Checking balance <input name="checking" type="number" step="0.01" value="${s.accounts.checking}"></label>
      <label>Savings balance <input name="savings" type="number" step="0.01" value="${s.accounts.savings}"></label>
      <button class="btn primary" type="submit">Save settings</button>
    </form>
  </section>

  <section class="card">
    <h2>Default envelopes</h2>
    <p class="lead">These limits are used for any month you have not overridden on the Budget page.</p>
    <ul class="env-list">
      ${CATEGORIES.filter((c) => !['salary', 'other'].includes(c.id))
        .map(
          (c) => `<li>
            <div class="env-head"><span class="dot" style="background:${c.color}"></span><span>${esc(c.name)}</span>
            <input class="limit-input def-limit" data-cat="${c.id}" type="number" min="0" step="5" value="${s.monthBudgets[c.id] ?? 0}" aria-label="${esc(c.name)} default limit"></div>
          </li>`,
        )
        .join('')}
    </ul>
    <button class="btn" id="restore-defaults" type="button">Restore make.fun starter defaults</button>
  </section>

  <section class="card">
    <h2>Your data</h2>
    <p class="lead">NestLedger keeps everything in this browser's local storage — nothing leaves the device.</p>
    <div class="btn-row">
      <button class="btn" id="export-data" type="button">Download a JSON backup</button>
      <button class="btn danger" id="reset-data" type="button">Reset to demo data</button>
    </div>
    <p class="since">${s.transactions.length} transactions · ${s.bills.length} bills · ${s.goals.length} goals on file.</p>
  </section>`;
}
