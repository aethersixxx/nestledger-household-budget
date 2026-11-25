// NestLedger's data: a small reactive store over localStorage, seeded with one
// household's real-looking numbers so every page has figures to show and edit.

const KEY = 'nestledger-state-v1';

// Fixed "today" anchor so the seeded months always look recent relative to the demo clock.
export const DEMO_TODAY = '2026-11-24';

function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function monthKey(date) {
  return date.slice(0, 7);
}

function shiftMonth(key, n) {
  const [y, m] = key.split('-').map(Number);
  const d = new Date(Date.UTC(y, m - 1 + n, 1));
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}`;
}

// Deterministic spending history: 6 months of groceries, fuel, eating out and fun.
function seedTransactions() {
  const rand = rng(20261126);
  const out = [];
  const plans = [
    { cat: 'groceries', perMonth: [4, 6], base: 38, spread: 62 },
    { cat: 'transport', perMonth: [3, 5], base: 22, spread: 46 },
    { cat: 'dining', perMonth: [2, 5], base: 18, spread: 54 },
    { cat: 'fun', perMonth: [1, 3], base: 12, spread: 38 },
    { cat: 'health', perMonth: [0, 2], base: 15, spread: 40 },
    { cat: 'home', perMonth: [1, 2], base: 26, spread: 55 },
  ];
  const months = [];
  for (let i = 5; i >= 0; i--) months.push(shiftMonth('2026-11', -i));
  for (const month of months) {
    for (const plan of plans) {
      const n = plan.perMonth[0] + Math.floor(rand() * (plan.perMonth[1] - plan.perMonth[0] + 1));
      for (let k = 0; k < n; k++) {
        const day = 1 + Math.floor(rand() * 27);
        const amount = Math.round((plan.base + rand() * plan.spread) * 100) / 100;
        out.push(makeTx(out.length, `${month}-${String(day).padStart(2, '0')}`, 'expense', plan.cat, amount, noteFor(plan.cat)));
      }
    }
    out.push(makeTx(out.length, `${month}-25`, 'income', 'salary', 3450, 'Maya — payroll'));
    out.push(makeTx(out.length, `${month}-26`, 'income', 'salary', 2180, 'Tom — payroll'));
    if (rand() > 0.45) out.push(makeTx(out.length, `${month}-14`, 'income', 'other', 120 + Math.round(rand() * 180), 'Marketplace sale'));
  }
  return out;
}

function makeTx(id, date, kind, cat, amount, note) {
  return { id: `t${String(id + 1).padStart(4, '0')}`, date, kind, cat, amount, note };
}

function noteFor(cat) {
  const notes = {
    groceries: ['Freshmart weekly shop', 'Corner bakery', 'Green Grocers', 'Bulk pantry run'],
    transport: ['Petrol top-up', 'Bus pass', 'Parking', 'Car wash'],
    dining: ['Friday takeaway', 'Lunch with Sam', 'Family pizza night', 'Café breakfast'],
    fun: ['Cinema tickets', 'Board game', 'Swimming lessons', 'Streaming add-on'],
    health: ['Pharmacy', 'Dentist copay', 'Vitamins'],
    home: ['Hardware store', 'Light bulbs and filter', 'Cleaning supplies'],
  };
  const list = notes[cat] || ['Household expense'];
  return list[Math.floor(Math.random() * list.length)] || list[0];
}

function seed() {
  return {
    household: 'The Alvarez household',
    members: ['Maya', 'Tom', 'Lina (9)'],
    currency: '$',
    monthBudgets: defaultBudgets(),
    transactions: seedTransactions(),
    bills: [
      { id: 'b1', name: 'Rent — 2-bed flat', amount: 1450, day: 1, cat: 'housing', autopay: true },
      { id: 'b2', name: 'Electricity', amount: 96, day: 8, cat: 'utilities', autopay: false },
      { id: 'b3', name: 'Water & sewer', amount: 44, day: 12, cat: 'utilities', autopay: true },
      { id: 'b4', name: 'Home internet', amount: 55, day: 15, cat: 'utilities', autopay: true },
      { id: 'b5', name: 'Mobile plans', amount: 38, day: 18, cat: 'utilities', autopay: false },
      { id: 'b6', name: 'Car insurance', amount: 112, day: 20, cat: 'transport', autopay: true },
      { id: 'b7', name: 'Lina’s school lunch plan', amount: 65, day: 22, cat: 'kids', autopay: false },
      { id: 'b8', name: 'Streaming bundle', amount: 19, day: 24, cat: 'fun', autopay: true },
    ],
    paidThisMonth: ['b1:2026-11', 'b2:2026-11', 'b3:2026-11', 'b4:2026-11', 'b6:2026-11'],
    goals: [
      { id: 'g1', name: 'Emergency fund', target: 9000, saved: 6480, monthly: 250 },
      { id: 'g2', name: 'Summer trip to Lisbon', target: 3200, saved: 1140, monthly: 160 },
      { id: 'g3', name: 'New washing machine', target: 850, saved: 610, monthly: 60 },
      { id: 'g4', name: 'Lina’s bike', target: 300, saved: 90, monthly: 30 },
    ],
    accounts: {
      checking: 2864.42,
      savings: 8320.5,
    },
  };
}

export function defaultBudgets() {
  return {
    groceries: 520,
    transport: 180,
    dining: 160,
    fun: 110,
    health: 90,
    home: 130,
    kids: 120,
    housing: 1450,
    utilities: 260,
    savings: 500,
  };
}

export const CATEGORIES = [
  { id: 'groceries', name: 'Groceries', color: '#3f8f6b' },
  { id: 'housing', name: 'Housing', color: '#b3573f' },
  { id: 'utilities', name: 'Utilities', color: '#3f6f8f' },
  { id: 'transport', name: 'Transport', color: '#8f7a3f' },
  { id: 'dining', name: 'Eating out', color: '#b3763f' },
  { id: 'fun', name: 'Fun & streaming', color: '#7a4f8f' },
  { id: 'health', name: 'Health', color: '#4f8f8f' },
  { id: 'home', name: 'Home supplies', color: '#6f8f4f' },
  { id: 'kids', name: 'Kids', color: '#8f4f6a' },
  { id: 'salary', name: 'Salary', color: '#3f8f6b' },
  { id: 'other', name: 'Other income', color: '#5a7a9a' },
];

// Storage that degrades gracefully: some browsers (and sandboxed views) refuse
// localStorage, in which case the site runs on in-memory state for the session.
const memoryStore = {};
const safeStorage = {
  get(k) {
    try { return localStorage.getItem(k); } catch { return memoryStore[k] ?? null; }
  },
  set(k, v) {
    try { localStorage.setItem(k, v); } catch { memoryStore[k] = v; }
  },
};

function load() {
  try {
    const raw = safeStorage.get(KEY);
    if (raw) return JSON.parse(raw);
  } catch (err) {
    console.warn('NestLedger: stored state unreadable, reseeding', err);
  }
  const fresh = seed();
  save(fresh);
  return fresh;
}

let state = load();
const listeners = new Set();

function save(next) {
  safeStorage.set(KEY, JSON.stringify(next));
}

export function getState() {
  return state;
}

export function subscribe(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function update(mutator) {
  const next = structuredClone(state);
  mutator(next);
  state = next;
  save(state);
  listeners.forEach((fn) => fn(state));
}

// ---- transactions ----
export function addTx(tx) {
  update((s) => {
    const id = `t${Date.now().toString(36)}${Math.floor(Math.random() * 1000)}`;
    s.transactions.push({ id, ...tx });
    s.transactions.sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id));
  });
}

export function deleteTx(id) {
  update((s) => {
    s.transactions = s.transactions.filter((t) => t.id !== id);
  });
}

export function txForMonth(month) {
  return state.transactions.filter((t) => monthKey(t.date) === month);
}

// ---- bills ----
export function togglePaid(billId, month) {
  update((s) => {
    const mark = `${billId}:${month}`;
    const i = s.paidThisMonth.indexOf(mark);
    if (i >= 0) s.paidThisMonth.splice(i, 1);
    else s.paidThisMonth.push(mark);
  });
}

export function addBill(bill) {
  update((s) => {
    s.bills.push({ id: `b${Date.now().toString(36)}`, ...bill });
    s.bills.sort((a, b) => a.day - b.day);
  });
}

export function deleteBill(id) {
  update((s) => {
    s.bills = s.bills.filter((b) => b.id !== id);
  });
}

// ---- goals ----
export function contributeGoal(id, amount) {
  update((s) => {
    const g = s.goals.find((x) => x.id === id);
    if (g) g.saved = Math.max(0, Math.round((g.saved + amount) * 100) / 100);
  });
}

export function addGoal(goal) {
  update((s) => {
    s.goals.push({ id: `g${Date.now().toString(36)}`, ...goal });
  });
}

export function deleteGoal(id) {
  update((s) => {
    s.goals = s.goals.filter((g) => g.id !== id);
  });
}

// ---- budgets ----
export function setBudget(cat, month, amount) {
  update((s) => {
    s.monthBudgets[`${cat}:${month}`] = amount;
  });
}

export function budgetFor(cat, month) {
  const s = state;
  if (s.monthBudgets[`${cat}:${month}`] !== undefined) return s.monthBudgets[`${cat}:${month}`];
  return s.monthBudgets[cat] ?? 0;
}

export function resetAll() {
  update((s) => Object.assign(s, seed()));
}

export { monthKey, shiftMonth };
