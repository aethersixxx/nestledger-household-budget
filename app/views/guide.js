// Budget guide: the practical advice a household needs, plus a sinking-fund
// calculator that turns annual costs into a monthly set-aside.

import { getState } from '../store.js';
import { esc, money } from '../ui.js';

const GUIDE = [
  {
    h: 'Start with what actually comes in',
    p: 'Write down net pay — after tax, pension and any union dues — for every earner, and only count income you can rely on. Variable pay, overtime and side work go in a separate “extra” line you plan with once it lands. NestLedger keeps salary and other income in their own categories so the Overview total is money you can actually commit.',
  },
  {
    h: 'Give every category a job',
    p: 'The envelope method works because a limit is a decision made once, in calm, instead of every evening at the shop. Set groceries, transport, eating out and fun first; housing and utilities are usually fixed. A workable starting split for many households is 50% needs, 30% wants, 20% saving and debt — then adjust to your rent and family size rather than forcing the ratio.',
  },
  {
    h: 'Plan for the bills that only arrive once a year',
    p: 'Insurance, car tax, school trips, dentist and the boiler service are the payments that wreck a monthly plan. Add them up for the year, divide by twelve, and set that aside every month. The calculator below does exactly that: enter the yearly costs you know about and it shows the monthly amount to move into a “bills” pot.',
  },
  {
    h: 'Keep a buffer before you invest',
    p: 'Aim for one month of essential spending in checking, then three to six months in a separate savings account. Until the buffer exists, saving for it beats every other goal. Once it is in place, extra money can go to debt, holidays or a bigger goal without risking next month’s rent.',
  },
  {
    h: 'Review monthly, not daily',
    p: 'Fifteen minutes at the end of the month: compare what you planned with what you spent, move money between envelopes if life changed, and check the next month’s due dates. Daily tracking burns people out; a monthly review catches overspending while it can still be fixed.',
  },
];

const SINKING_DEFAULTS = [
  { name: 'Car insurance', amount: 640 },
  { name: 'Home & contents insurance', amount: 300 },
  { name: 'Car tax & service', amount: 520 },
  { name: 'Holidays & birthdays', amount: 900 },
  { name: 'Dentist & optician', amount: 260 },
];

export function guide(params) {
  const s = getState();
  return `
  <section class="card">
    <h2>How to run a household budget that survives the month</h2>
    <p class="lead">Five habits behind the numbers on the other pages of NestLedger.</p>
    <ol class="guide-list">
      ${GUIDE.map((g) => `<li><h3>${esc(g.h)}</h3><p>${esc(g.p)}</p></li>`).join('')}
    </ol>
  </section>

  <div class="cols">
    <section class="card">
      <h2>Sinking-fund calculator</h2>
      <p class="lead">Yearly costs, divided into a monthly set-aside. Edit any line and the total follows.</p>
      <form id="sink-form">
        <table class="sink-table">
          <thead><tr><th>Annual cost</th><th class="num">Per year</th></tr></thead>
          <tbody id="sink-rows">
            ${SINKING_DEFAULTS.map(
              (r, i) => `<tr>
                <td><input name="name${i}" value="${esc(r.name)}" aria-label="Cost name"></td>
                <td class="num"><input class="sink-amount" name="amt${i}" type="number" min="0" step="10" value="${r.amount}" aria-label="Yearly amount"></td>
              </tr>`,
            ).join('')}
          </tbody>
        </table>
      </form>
      <p class="totals">Monthly set-aside: <strong id="sink-total">${money(total(SINKING_DEFAULTS.map((r) => r.amount)))}</strong> · yearly total <span id="sink-year">${money(SINKING_DEFAULTS.reduce((a, r) => a + r.amount, 0))}</span></p>
    </section>
    <section class="card">
      <h2>Rules of thumb, with real figures</h2>
      <ul class="tip-list">
        <li><strong>One month of essentials</strong> for this household is about ${money(2350)} — rent, utilities, food, transport and insurance.</li>
        <li><strong>Three months</strong> of that buffer is ${money(7050)}; the emergency-fund goal on the Goals page is set to ${money(9000)} to cover a little more.</li>
        <li><strong>Groceries</strong> for ${s.members.length} people at ${money(520)} a month is ${money(520 / (30 * s.members.length))} per person per day — a useful number to sanity-check the plan.</li>
        <li><strong>Dining out</strong> above ${money(160)} a month is the easiest overspend to spot: it is the category most households can trim without pain.</li>
        <li><strong>Any bill you cannot pay in full</strong> this month goes to the top of next month’s plan — never to a new credit line.</li>
      </ul>
    </section>
  </div>`;
}

function total(amounts) {
  return Math.round((amounts.reduce((a, b) => a + b, 0) / 12) * 100) / 100;
}
