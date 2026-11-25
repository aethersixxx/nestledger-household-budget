// Savings goals: each goal's target, what is in it, the monthly plan, a
// contribute control and an ETA at the planned pace.

import { getState, contributeGoal, addGoal, deleteGoal } from '../store.js';
import { esc, money, progressRing, monthLabel } from '../ui.js';

function etaMonths(g) {
  if (g.monthly <= 0) return null;
  return Math.ceil((g.target - g.saved) / g.monthly);
}

export function goals(params) {
  const month = params.month || params.base;
  const s = getState();
  const totalTarget = s.goals.reduce((a, g) => a + g.target, 0);
  const totalSaved = s.goals.reduce((a, g) => a + g.saved, 0);
  const monthlyPlan = s.goals.reduce((a, g) => a + g.monthly, 0);

  return `
  <section class="card">
    <h2>Savings goals</h2>
    <p class="totals">${money(totalSaved)} of ${money(totalTarget)} saved · <strong>${money(monthlyPlan)}</strong> planned per month</p>
    <ul class="goal-list">
      ${s.goals
        .map((g) => {
          const pct = Math.round((g.saved / g.target) * 100);
          const eta = etaMonths(g);
          return `<li class="goal">
            ${progressRing(pct, `${pct}%`)}
            <div class="goal-body">
              <div class="env-head"><strong>${esc(g.name)}</strong><span>${money(g.saved)} / ${money(g.target)}</span></div>
              <p class="goal-meta">${money(g.monthly)} a month · ${eta === null ? 'no monthly plan set' : eta <= 0 ? 'goal reached 🎉' : `about ${eta} month${eta === 1 ? '' : 's'} to go`}</p>
              <form class="goal-add">
                <input name="amount" type="number" min="1" step="1" placeholder="Add amount" aria-label="Amount to add to ${esc(g.name)}">
                <button class="btn small primary" type="submit" data-goal="${g.id}">Add</button>
                <button class="btn ghost small del-goal" data-id="${g.id}" type="button">Delete</button>
              </form>
            </div>
          </li>`;
        })
        .join('')}
      ${s.goals.length === 0 ? '<li class="empty">No goals yet — add the first one below.</li>' : ''}
    </ul>
  </section>

  <section class="card">
    <h2>New goal</h2>
    <form id="goal-form" class="tx-form">
      <label class="wide">Name <input name="name" required maxlength="50" placeholder="e.g. Winter tyres"></label>
      <label>Target <input name="target" type="number" min="1" step="1" required placeholder="500"></label>
      <label>Already saved <input name="saved" type="number" min="0" step="1" value="0"></label>
      <label>Monthly plan <input name="monthly" type="number" min="0" step="1" value="25"></label>
      <button class="btn primary" type="submit">Create goal</button>
    </form>
  </section>`;
}
