// NestLedger — a household budget site on hash routes. One module per page,
// one store for the data, and this router gluing them together: it renders the
// active view and wires every control the views put on the page.

import { getState, addTx, deleteTx, togglePaid, addBill, deleteBill, contributeGoal, addGoal, deleteGoal, setBudget, update, resetAll, monthKey, DEMO_TODAY } from './store.js';
import { esc, money, shell } from './ui.js';
import { dashboard } from './views/dashboard.js';
import { transactions } from './views/transactions.js';
import { budget } from './views/budget.js';
import { bills } from './views/bills.js';
import { goals } from './views/goals.js';
import { reports } from './views/reports.js';
import { settings } from './views/settings.js';
import { guide } from './views/guide.js';

const routes = {
  dashboard,
  transactions,
  budget,
  bills,
  goals,
  reports,
  settings,
  guide,
};

function parseHash() {
  const raw = location.hash.replace(/^#\/?/, '');
  const parts = raw.split('/').filter(Boolean);
  const page = routes[parts[0]] ? parts[0] : 'dashboard';
  const rest = parts.slice(1);
  const params = { base: monthKey(DEMO_TODAY) };
  if (page === 'settings') {
    params.month = params.base;
  } else if (/^\d{4}-\d{2}$/.test(rest[0] || '')) {
    params.month = rest[0];
  } else {
    params.month = params.base;
  }
  // extra query-style params: #/transactions/2026-11?cat=food&q=park
  const qIndex = raw.indexOf('?');
  if (qIndex >= 0) {
    for (const [k, v] of new URLSearchParams(raw.slice(qIndex + 1))) params[k] = v;
    params.month = /^\d{4}-\d{2}$/.test(rest[0] || '') ? rest[0] : params.base;
  }
  return { page, params };
}

function render() {
  window.__shotReady = false;
  const { page, params } = parseHash();
  const view = routes[page](params);
  const app = document.getElementById('app');
  app.innerHTML = shell(page, params.month, view);
  document.title = `NestLedger · ${page === 'dashboard' ? 'Overview' : page[0].toUpperCase() + page.slice(1)}`;
  window.scrollTo(0, 0);
  wire(app, page);
  window.__shotReady = true;
}

// Event wiring: forms submit to the store, delete buttons confirm, budget
// limits save on change. Re-attached after every render.
function wire(root, page) {
  const form = (sel, fn) => {
    const el = root.querySelector(sel);
    if (!el) return;
    el.addEventListener('submit', (e) => {
      e.preventDefault();
      const data = Object.fromEntries(new FormData(el).entries());
      fn(data, el);
    });
  };

  if (page === 'transactions') {
    form('#tx-form', (d) => {
      const kind = d.kind === 'income' ? 'income' : 'expense';
      let cat = d.cat;
      if (kind === 'income' && !['salary', 'other'].includes(cat)) cat = 'other';
      if (kind === 'expense' && ['salary', 'other'].includes(cat)) cat = 'home';
      addTx({ date: d.date, kind, cat, amount: Math.round(Number(d.amount) * 100) / 100, note: (d.note || '').trim() });
      render();
    });
    const filters = root.querySelector('#tx-filters');
    if (filters) {
      filters.addEventListener('submit', (e) => e.preventDefault());
      filters.addEventListener('change', () => applyFilters(filters));
      filters.querySelector('input[name="q"]').addEventListener('input', () => applyFilters(filters));
    }
    root.querySelectorAll('.del-tx').forEach((btn) =>
      btn.addEventListener('click', () => {
        if (confirm('Delete this transaction?')) {
          deleteTx(btn.dataset.id);
          render();
        }
      }),
    );
  }

  if (page === 'budget') {
    root.querySelectorAll('.limit-input').forEach((input) =>
      input.addEventListener('change', () => {
        setBudget(input.dataset.cat, input.dataset.month, Math.max(0, Number(input.value) || 0));
        render();
      }),
    );
  }

  if (page === 'bills') {
    root.querySelectorAll('.toggle-paid').forEach((btn) =>
      btn.addEventListener('click', () => {
        togglePaid(btn.dataset.id, btn.dataset.month);
        render();
      }),
    );
    root.querySelectorAll('.del-bill').forEach((btn) =>
      btn.addEventListener('click', () => {
        if (confirm('Delete this recurring bill?')) {
          deleteBill(btn.dataset.id);
          render();
        }
      }),
    );
    form('#bill-form', (d) => {
      addBill({ name: d.name.trim(), amount: Math.round(Number(d.amount) * 100) / 100, day: Math.min(28, Math.max(1, Number(d.day))), cat: d.cat, autopay: d.autopay === 'yes' });
      render();
    });
  }

  if (page === 'goals') {
    root.querySelectorAll('.goal-add').forEach((f) =>
      f.addEventListener('submit', (e) => {
        e.preventDefault();
        const amount = Number(new FormData(f).get('amount'));
        if (amount > 0) contributeGoal(f.querySelector('button[type="submit"]').dataset.goal, amount);
        render();
      }),
    );
    root.querySelectorAll('.del-goal').forEach((btn) =>
      btn.addEventListener('click', () => {
        if (confirm('Delete this goal?')) {
          deleteGoal(btn.dataset.id);
          render();
        }
      }),
    );
    form('#goal-form', (d) => {
      addGoal({ name: d.name.trim(), target: Number(d.target), saved: Number(d.saved) || 0, monthly: Number(d.monthly) || 0 });
      render();
    });
  }

  if (page === 'guide') {
    const recompute = () => {
      const amounts = [...root.querySelectorAll('.sink-amount')].map((i) => Math.max(0, Number(i.value) || 0));
      const year = amounts.reduce((a, b) => a + b, 0);
      const el = root.querySelector('#sink-total');
      const yel = root.querySelector('#sink-year');
      if (el) el.textContent = money(Math.round((year / 12) * 100) / 100);
      if (yel) yel.textContent = money(year);
    };
    root.querySelectorAll('.sink-amount').forEach((i) => i.addEventListener('input', recompute));
  }

  if (page === 'settings') {
    form('#house-form', (d) => {
      update((s) => {
        s.household = d.household.trim() || s.household;
        s.members = d.members.split(',').map((m) => m.trim()).filter(Boolean);
        s.accounts.checking = Number(d.checking) || 0;
        s.accounts.savings = Number(d.savings) || 0;
      });
      render();
    });
    root.querySelectorAll('.def-limit').forEach((input) =>
      input.addEventListener('change', () => {
        update((s) => {
          s.monthBudgets[input.dataset.cat] = Math.max(0, Number(input.value) || 0);
        });
      }),
    );
    const restore = root.querySelector('#restore-defaults');
    if (restore) restore.addEventListener('click', () => {
      update((s) => Object.assign(s.monthBudgets, defaultBudgets()));
      render();
    });
    const exportBtn = root.querySelector('#export-data');
    if (exportBtn) exportBtn.addEventListener('click', () => {
      const blob = new Blob([JSON.stringify(getState(), null, 2)], { type: 'application/json' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'nestledger-backup.json';
      a.click();
      URL.revokeObjectURL(a.href);
    });
    const resetBtn = root.querySelector('#reset-data');
    if (resetBtn) resetBtn.addEventListener('click', () => {
      if (confirm('Reset everything back to the demo household?')) {
        resetAll();
        render();
      }
    });
  }
}

function applyFilters(filters) {
  const data = Object.fromEntries(new FormData(filters).entries());
  const month = data.month || parseHash().params.base;
  const q = new URLSearchParams();
  if (data.cat && data.cat !== 'all') q.set('cat', data.cat);
  if (data.kind && data.kind !== 'all') q.set('kind', data.kind);
  if (data.q) q.set('q', data.q);
  location.hash = `#/transactions/${month}${q.toString() ? `?${q}` : ''}`;
}

window.addEventListener('hashchange', render);
render();
