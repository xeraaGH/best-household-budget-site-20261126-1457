/* Hearth & Ledger — router, views and interactions.
   Plain script, no libraries. State lives in localStorage so edits survive
   a reload; "Reset demo data" restores the seed from data.js. */
'use strict';

const STORE_KEY = 'hearth-ledger-v1';
const TODAY = '2026-11-26';

/* ---------- state ---------- */
function loadState() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.transactions) && Array.isArray(parsed.budgets)) return parsed;
    }
  } catch (e) { /* fall through to seed */ }
  return structuredClone(HL_SEED);
}
let state = loadState();
function saveState() {
  try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch (e) { /* storage full/blocked: keep in memory */ }
}
function resetState() {
  state = structuredClone(HL_SEED);
  saveState();
  render();
}

/* ---------- helpers ---------- */
const $ = (sel, el) => (el || document).querySelector(sel);
const money = n => (n < 0 ? '-$' : '$') + Math.abs(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const money0 = n => '$' + Math.round(Math.abs(n)).toLocaleString('en-US');
const pct = (a, b) => b ? Math.round((a / b) * 100) : 0;
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmtDate = d => {
  const dt = new Date(d + 'T12:00:00');
  return dt.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
};
const fmtDateLong = d => {
  const dt = new Date(d + 'T12:00:00');
  return dt.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });
};

function totals(txns) {
  let income = 0, spending = 0;
  for (const t of txns) {
    if (t.amount >= 0) income += t.amount; else spending += -t.amount;
  }
  return { income, spending, remaining: income - spending };
}
function spentByCategory(txns) {
  const out = {};
  for (const t of txns) {
    if (t.amount < 0) out[t.category] = (out[t.category] || 0) + -t.amount;
  }
  return out;
}
function categoryLimit(cat) {
  const b = state.budgets.find(x => x.category === cat);
  return b ? b.limit : 0;
}
function updateHeader() {
  const t = totals(state.transactions);
  const el = $('#header-remaining');
  if (el) el.textContent = 'Remaining in November: ' + money(t.remaining);
}
function navActive(route) {
  document.querySelectorAll('.main-nav a').forEach(a => {
    a.classList.toggle('active', (a.dataset.route || '') === route);
  });
}

/* ---------- shared bits ---------- */
function progressBar(spent, limit) {
  const p = limit ? Math.min(100, (spent / limit) * 100) : 0;
  const cls = spent > limit ? 'red' : spent / limit >= 0.85 ? 'amber' : '';
  const note = spent > limit
    ? '<div class="bar-note over">Over budget by ' + money(spent - limit) + '</div>'
    : spent / limit >= 0.85
      ? '<div class="bar-note near">Near the limit — ' + money(limit - spent) + ' left</div>'
      : '<div class="bar-note">' + money(limit - spent) + ' left of ' + money(limit) + '</div>';
  return '<div class="bar-track" role="img" aria-label="' + pct(spent, limit) + '% of budget spent">'
    + '<div class="bar-fill ' + cls + '" style="width:' + p.toFixed(1) + '%"></div></div>' + note;
}

function txnRows(txns, showBalance) {
  const sorted = [...txns].sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id));
  const ascending = [...txns].sort((a, b) => a.date.localeCompare(b.date) || a.id.localeCompare(b.id));
  let balance = 0;
  const balAfter = {};
  for (const t of ascending) { balance += t.amount; balAfter[t.id] = balance; }
  return sorted.map(t => '<tr>'
    + '<td>' + fmtDate(t.date) + '</td>'
    + '<td>' + esc(t.note) + '</td>'
    + '<td><span class="cat-chip' + (t.category === 'Income' ? ' income' : '') + '">' + esc(t.category) + '</span></td>'
    + '<td class="num ' + (t.amount >= 0 ? 'pos' : 'neg') + '">' + (t.amount >= 0 ? '+' : '') + money(t.amount) + '</td>'
    + (showBalance ? '<td class="num">' + money(balAfter[t.id]) + '</td>' : '')
    + '</tr>').join('');
}

/* ---------- views ---------- */
function viewDashboard() {
  const t = totals(state.transactions);
  const rate = pct(t.remaining, t.income);
  const spent = spentByCategory(state.transactions);
  const cats = state.budgets.slice().sort((a, b) => (spent[b.category] || 0) - (spent[a.category] || 0));
  const upcoming = state.bills.filter(b => !b.paid).sort((a, b) => a.due.localeCompare(b.due));
  const recent = [...state.transactions].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 6);

  return '<div class="page-head"><h1>November at a glance</h1>'
    + '<p class="lede">The Marlowe household — Dana, Priya &amp; June — has brought in ' + money(t.income)
    + ' so far this month and spent ' + money(t.spending) + '. Here is where the month stands.</p></div>'

    + '<div class="grid grid-4" style="margin-bottom:18px">'
    + '<div class="card stat good"><div class="label">Income</div><div class="value">' + money(t.income) + '</div><div class="sub">Salary, freelance &amp; refund</div></div>'
    + '<div class="card stat"><div class="label">Spending so far</div><div class="value">' + money(t.spending) + '</div><div class="sub">' + state.transactions.filter(x => x.amount < 0).length + ' expenses in November</div></div>'
    + '<div class="card stat good"><div class="label">Remaining</div><div class="value">' + money(t.remaining) + '</div><div class="sub">Left to spend or save</div></div>'
    + '<div class="card stat"><div class="label">Savings rate</div><div class="value big-rate">' + rate + '%</div><div class="sub">Of income kept, not spent</div></div>'
    + '</div>'

    + '<div class="grid grid-main">'
    + '<div class="stack">'
    + '<section class="card"><h2>Where the money went</h2>'
    + cats.map(c => {
        const s = spent[c.category] || 0;
        return '<div class="bar-row"><div class="bar-head"><span>' + esc(c.category) + '</span>'
          + '<span class="amt">' + money(s) + ' <span class="pct">of ' + money(c.limit) + ' &middot; ' + pct(s, c.limit) + '%</span></span></div>'
          + '<div class="bar-track"><div class="bar-fill' + (s > c.limit ? ' red' : s / c.limit >= 0.85 ? ' amber' : '') + '" style="width:' + Math.min(100, (s / c.limit) * 100).toFixed(1) + '%"></div></div></div>';
      }).join('')
    + '<p class="small muted" style="margin-top:12px">Groceries ran over budget this month — the Thanksgiving shop pushed it $18.15 past the $900 limit. See <a href="#/budgets">Budgets</a>.</p>'
    + '</section>'
    + '<section class="card"><h2>Recent transactions</h2>'
    + '<table><thead><tr><th>Date</th><th>What</th><th>Category</th><th class="num">Amount</th></tr></thead><tbody>'
    + txnRows(recent, false)
    + '</tbody></table>'
    + '<p style="margin-top:12px"><a href="#/transactions">See all ' + state.transactions.length + ' transactions &rarr;</a></p>'
    + '</section></div>'

    + '<div class="stack">'
    + '<section class="card"><h2>Upcoming bills</h2>'
    + (upcoming.length ? upcoming.map(b => '<div class="bill-row"><div><div class="bill-name">' + esc(b.name) + '</div><div class="bill-due">Due ' + fmtDateLong(b.due) + '</div></div><span class="bill-amt">' + money(b.amount) + '</span><span class="pill due">Unpaid</span></div>').join('')
      : '<p class="empty-note">Every bill is paid for November. Nice work.</p>')
    + '<p style="margin-top:12px"><a href="#/bills">All bills &rarr;</a></p></section>'
    + '<section class="card"><h2>Savings goals</h2>'
    + state.goals.map(g => '<div class="bar-row"><div class="bar-head"><span>' + esc(g.name) + '</span><span class="amt">' + money(g.saved) + ' <span class="pct">of ' + money(g.target) + '</span></span></div>'
      + '<div class="bar-track"><div class="bar-fill" style="width:' + pct(g.saved, g.target) + '%"></div></div></div>').join('')
    + '<p style="margin-top:12px"><a href="#/goals">Add to a goal &rarr;</a></p></section>'
    + '<aside class="callout green"><p class="insight"><strong>Good month so far.</strong> With ' + money(t.remaining)
    + ' still unspent and a ' + rate + '% savings rate, the Marlowes are on track to add to the emergency fund before December.</p></aside>'
    + '</div></div>';
}

/* --- Transactions (list rendered by render() with action buttons) --- */
let txnFilter = { month: '2026-11', category: 'all', search: '' };
let editingId = null;

function filteredTxns() {
  return state.transactions.filter(t => {
    if (txnFilter.month !== 'all' && !t.date.startsWith(txnFilter.month)) return false;
    if (txnFilter.category !== 'all' && t.category !== txnFilter.category) return false;
    if (txnFilter.search && !(t.note + ' ' + t.category).toLowerCase().includes(txnFilter.search.toLowerCase())) return false;
    return true;
  });
}

/* The list table needs per-row Edit/Delete buttons; build it separately. */
function txnTableRows(list) {
  const sorted = [...list].sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id));
  const ascending = [...list].sort((a, b) => a.date.localeCompare(b.date) || a.id.localeCompare(b.id));
  let balance = 0;
  const balAfter = {};
  for (const t of ascending) { balance += t.amount; balAfter[t.id] = balance; }
  return sorted.map(t => '<tr>'
    + '<td>' + fmtDate(t.date) + '</td>'
    + '<td>' + esc(t.note) + '</td>'
    + '<td><span class="cat-chip' + (t.category === 'Income' ? ' income' : '') + '">' + esc(t.category) + '</span></td>'
    + '<td class="num ' + (t.amount >= 0 ? 'pos' : 'neg') + '">' + (t.amount >= 0 ? '+' : '') + money(t.amount) + '</td>'
    + '<td class="num">' + money(balAfter[t.id]) + '</td>'
    + '<td class="num"><button type="button" class="btn-ghost btn-small" data-edit="' + t.id + '">Edit</button> '
    + '<button type="button" class="btn-danger btn-small" data-delete="' + t.id + '">Delete</button></td>'
    + '</tr>').join('');
}

/* --- Budgets --- */
function viewBudgets() {
  const spent = spentByCategory(state.transactions);
  const totalLimit = state.budgets.reduce((s, b) => s + b.limit, 0);
  const totalSpent = state.budgets.reduce((s, b) => s + (spent[b.category] || 0), 0);
  const over = state.budgets.filter(b => (spent[b.category] || 0) > b.limit);

  return '<div class="page-head"><h1>Monthly budgets</h1>'
    + '<p class="lede">What the Marlowes planned to spend in November, against what actually left the account. Edit any limit — the bars and the dashboard update at once.</p></div>'
    + (over.length
      ? '<aside class="callout red" style="margin-bottom:18px"><p class="insight"><strong>Over budget:</strong> ' + over.map(b => esc(b.category) + ' is ' + money((spent[b.category] || 0) - b.limit) + ' over its ' + money(b.limit) + ' limit').join('; ') + '.</p></aside>'
      : '<aside class="callout green" style="margin-bottom:18px"><p class="insight"><strong>All budgets on track.</strong> No category has passed its November limit.</p></aside>')
    + '<div class="grid grid-4" style="margin-bottom:18px">'
    + '<div class="card stat"><div class="label">Total budgeted</div><div class="value">' + money(totalLimit) + '</div><div class="sub">Across 8 categories</div></div>'
    + '<div class="card stat"><div class="label">Total spent</div><div class="value">' + money(totalSpent) + '</div><div class="sub">' + pct(totalSpent, totalLimit) + '% of the plan</div></div>'
    + '<div class="card stat"><div class="label">Still in the plan</div><div class="value">' + money(totalLimit - totalSpent) + '</div><div class="sub">Unspent budget</div></div>'
    + '<div class="card stat' + (over.length ? ' bad' : ' good') + '"><div class="label">Over budget</div><div class="value">' + over.length + ' categor' + (over.length === 1 ? 'y' : 'ies') + '</div><div class="sub">' + (over.length ? over.map(b => b.category).join(', ') : 'None — nice going') + '</div></div>'
    + '</div>'
    + '<div class="grid grid-2">'
    + state.budgets.map(b => {
        const s = spent[b.category] || 0;
        return '<section class="card"><div class="goal-head"><h2 style="margin:0">' + esc(b.category) + '</h2><span class="saved">' + money(s) + ' <span class="goal-target">of ' + money(b.limit) + '</span></span></div>'
          + '<div style="margin-top:10px">' + progressBar(s, b.limit) + '</div>'
          + '<form class="inline-form budget-form" data-category="' + esc(b.category) + '" style="margin-top:12px">'
          + '<div class="field"><label for="limit-' + esc(b.category) + '">Monthly limit ($)</label>'
          + '<input id="limit-' + esc(b.category) + '" name="limit" type="number" min="0" step="1" value="' + b.limit + '" required></div>'
          + '<button type="submit" class="btn-small">Update limit</button></form></section>';
      }).join('')
    + '</div>';
}

/* --- Bills --- */
function viewBills() {
  const sorted = [...state.bills].sort((a, b) => a.due.localeCompare(b.due));
  const unpaid = state.bills.filter(b => !b.paid);
  const paidTotal = state.bills.filter(b => b.paid).reduce((s, b) => s + b.amount, 0);
  const unpaidTotal = unpaid.reduce((s, b) => s + b.amount, 0);
  const nextDue = unpaid.sort((a, b) => a.due.localeCompare(b.due))[0];

  return '<div class="page-head"><h1>Recurring bills</h1>'
    + '<p class="lede">The fixed bills that land every month. Mark one paid and the dashboard&rsquo;s upcoming list updates with it.</p></div>'
    + '<div class="grid grid-3" style="margin-bottom:18px">'
    + '<div class="card stat"><div class="label">Bills this month</div><div class="value">' + money(paidTotal + unpaidTotal) + '</div><div class="sub">' + state.bills.length + ' recurring bills</div></div>'
    + '<div class="card stat good"><div class="label">Paid</div><div class="value">' + money(paidTotal) + '</div><div class="sub">' + state.bills.filter(b => b.paid).length + ' of ' + state.bills.length + ' bills settled</div></div>'
    + '<div class="card stat' + (unpaid.length ? ' warn' : ' good') + '"><div class="label">Still to pay</div><div class="value">' + money(unpaidTotal) + '</div><div class="sub">' + (nextDue ? 'Next: ' + nextDue.name + ' — ' + fmtDate(nextDue.due) : 'Nothing left this month') + '</div></div>'
    + '</div>'
    + '<section class="card"><h2>November bill list</h2>'
    + sorted.map(b => {
        const overdue = !b.paid && b.due < TODAY;
        return '<div class="bill-row"><div><div class="bill-name">' + esc(b.name) + '</div><div class="bill-due">' + esc(b.detail) + ' &middot; due ' + fmtDateLong(b.due) + '</div></div>'
          + '<span class="bill-amt">' + money(b.amount) + '</span>'
          + '<span class="pill ' + (b.paid ? 'paid' : overdue ? 'overdue' : 'due') + '">' + (b.paid ? 'Paid' : overdue ? 'Overdue' : 'Unpaid') + '</span>'
          + '<button type="button" class="' + (b.paid ? 'btn-ghost' : 'btn-amber') + ' btn-small" data-toggle-bill="' + b.id + '">' + (b.paid ? 'Mark unpaid' : 'Mark paid') + '</button></div>';
      }).join('')
    + '</section>'
    + '<aside class="callout" style="margin-top:18px"><p class="insight"><strong>Tip:</strong> the mortgage, electric and internet bills all land in the first two weeks — the Marlowes keep a $2,000 buffer in checking so the first of the month never bites.</p></aside>';
}

/* --- Goals --- */
function viewGoals() {
  const t = totals(state.transactions);
  const totalSaved = state.goals.reduce((s, g) => s + g.saved, 0);
  const totalTarget = state.goals.reduce((s, g) => s + g.target, 0);

  return '<div class="page-head"><h1>Savings goals</h1>'
    + '<p class="lede">What the Marlowes are saving toward, and how close each goal is. Add money you have set aside — it comes out of November&rsquo;s remaining ' + money(t.remaining) + '.</p></div>'
    + '<div class="grid grid-3" style="margin-bottom:18px">'
    + '<div class="card stat good"><div class="label">Saved across goals</div><div class="value">' + money(totalSaved) + '</div><div class="sub">' + pct(totalSaved, totalTarget) + '% of all targets</div></div>'
    + '<div class="card stat"><div class="label">Still to save</div><div class="value">' + money(totalTarget - totalSaved) + '</div><div class="sub">Across ' + state.goals.length + ' goals</div></div>'
    + '<div class="card stat"><div class="label">November remaining</div><div class="value">' + money(t.remaining) + '</div><div class="sub">Available to put toward a goal</div></div>'
    + '</div>'
    + '<div class="grid grid-2">'
    + state.goals.map(g => {
        const left = g.target - g.saved;
        return '<section class="card"><div class="goal-head"><h2 style="margin:0">' + esc(g.name) + '</h2><span class="saved">' + money(g.saved) + ' <span class="goal-target">of ' + money(g.target) + '</span></span></div>'
          + '<p class="small muted">' + esc(g.detail) + '</p>'
          + '<div class="bar-track" role="img" aria-label="' + pct(g.saved, g.target) + '% saved"><div class="bar-fill" style="width:' + pct(g.saved, g.target) + '%"></div></div>'
          + '<div class="bar-note">' + pct(g.saved, g.target) + '% saved &middot; ' + (left > 0 ? money(left) + ' to go' : 'Goal reached!') + '</div>'
          + '<form class="inline-form goal-form" data-goal="' + g.id + '" style="margin-top:12px">'
          + '<div class="field"><label for="add-' + g.id + '">Add to this goal ($)</label><input id="add-' + g.id + '" name="amount" type="number" min="1" step="1" placeholder="50" required></div>'
          + '<button type="submit" class="btn-small">Add money</button></form></section>';
      }).join('')
    + '</div>';
}

/* --- Reports --- */
function weeklyChart() {
  /* Spending per week of November, mortgage excluded so everyday
     spending is readable; the mortgage lands in week 1. */
  const weeks = [
    { label: 'Nov 1–7', start: '2026-11-01', end: '2026-11-07' },
    { label: 'Nov 8–14', start: '2026-11-08', end: '2026-11-14' },
    { label: 'Nov 15–21', start: '2026-11-15', end: '2026-11-21' },
    { label: 'Nov 22–28', start: '2026-11-22', end: '2026-11-28' }
  ];
  const values = weeks.map(w => state.transactions
    .filter(t => t.amount < 0 && t.category !== 'Housing' && t.date >= w.start && t.date <= w.end)
    .reduce((s, t) => s + -t.amount, 0));
  const max = Math.max(...values, 1);
  const W = 640, H = 260, base = 220, top = 24;
  const bw = 90, gap = (W - bw * 4) / 5;
  let bars = '';
  values.forEach((v, i) => {
    const h = Math.max(4, ((v / max) * (base - top)).toFixed(1));
    const x = gap + i * (bw + gap);
    bars += '<rect x="' + x.toFixed(0) + '" y="' + (base - h) + '" width="' + bw + '" height="' + h + '" rx="6" fill="' + (i === 3 ? '#c77f0a' : '#2f7a54') + '"></rect>'
      + '<text x="' + (x + bw / 2).toFixed(0) + '" y="' + (base - h - 8) + '" text-anchor="middle" font-size="14" font-weight="700" fill="#173d2c">' + money0(v) + '</text>'
      + '<text x="' + (x + bw / 2).toFixed(0) + '" y="' + (base + 22) + '" text-anchor="middle" font-size="13" fill="#55655c">' + weeks[i].label + '</text>';
  });
  return '<svg viewBox="0 0 ' + W + ' ' + H + '" width="100%" role="img" aria-label="Weekly spending bar chart: ' + values.map((v, i) => weeks[i].label + ' ' + money0(v)).join(', ') + '">'
    + '<line x1="0" y1="' + base + '" x2="' + W + '" y2="' + base + '" stroke="#ddd3bd" stroke-width="1"></line>'
    + bars + '</svg>'
    + '<div class="legend"><span><i style="background:#2f7a54"></i>Everyday spending</span><span><i style="background:#c77f0a"></i>Thanksgiving week</span></div>';
}

function viewReports() {
  const spent = spentByCategory(state.transactions);
  const t = totals(state.transactions);
  const oct = HL_SEED.october;
  const octTotal = Object.values(oct.spending).reduce((s, v) => s + v, 0);

  const rows = state.budgets.map(b => {
    const nov = spent[b.category] || 0;
    const o = oct.spending[b.category] || 0;
    const d = nov - o;
    const dp = o ? Math.round((d / o) * 100) : 0;
    return { category: b.category, oct: o, nov, diff: d, diffPct: dp };
  }).sort((a, b) => b.nov - a.nov);

  /* Insight: the category that moved most vs October, in either direction. */
  const mover = [...rows].sort((a, b) => Math.abs(b.diffPct) - Math.abs(a.diffPct))[0];
  const moverDir = mover.diffPct > 0 ? 'up' : 'down';
  const insight = mover.category + ' is ' + Math.abs(mover.diffPct) + '% ' + moverDir + ' on October ('
    + money(mover.oct) + ' \u2192 ' + money(mover.nov) + '). '
    + (mover.diffPct > 0
      ? 'The biggest driver was ' + (mover.category === 'Fun' ? 'the concert tickets and a movie night' : mover.category === 'Groceries' ? 'the Thanksgiving shop' : 'a few larger purchases') + ' — worth a look before December.'
      : 'Good discipline here — the Marlowes spent less than last month in this category.');

  const topCats = [...rows].slice(0, 3);
  const biggest = [...state.transactions].filter(x => x.amount < 0).sort((a, b) => a.amount - b.amount).slice(0, 5);

  return '<div class="page-head"><h1>Reports — October vs November</h1>'
    + '<p class="lede">How November compares with October, where the money actually went, and what the numbers are saying.</p></div>'

    + '<aside class="callout" style="margin-bottom:18px"><p class="insight"><strong>What the numbers say:</strong> ' + esc(insight) + '</p></aside>'

    + '<div class="grid grid-4" style="margin-bottom:18px">'
    + '<div class="card stat"><div class="label">November spending</div><div class="value">' + money(t.spending) + '</div><div class="sub">vs ' + money(octTotal) + ' in October</div></div>'
    + '<div class="card stat"><div class="label">Change vs October</div><div class="value">' + (t.spending >= octTotal ? '+' : '-') + money(Math.abs(t.spending - octTotal)) + '</div><div class="sub">' + Math.abs(Math.round(((t.spending - octTotal) / octTotal) * 100)) + '% ' + (t.spending >= octTotal ? 'more' : 'less') + ' than October</div></div>'
    + '<div class="card stat"><div class="label">October income</div><div class="value">' + money(oct.income) + '</div><div class="sub">November: ' + money(t.income) + '</div></div>'
    + '<div class="card stat good"><div class="label">Savings rate</div><div class="value big-rate">' + pct(t.remaining, t.income) + '%</div><div class="sub">' + (pct(t.remaining, t.income) > pct(oct.income - octTotal, oct.income) ? 'Up from ' + pct(oct.income - octTotal, oct.income) + '% in October' : pct(t.remaining, t.income) < pct(oct.income - octTotal, oct.income) ? 'Down from ' + pct(oct.income - octTotal, oct.income) + '% in October' : 'Same as October\u2019s ' + pct(oct.income - octTotal, oct.income) + '%') + '</div></div>'
    + '</div>'

    + '<div class="grid grid-main">'
    + '<div class="stack">'
    + '<section class="card"><h2>October vs November by category</h2>'
    + '<table><thead><tr><th>Category</th><th class="num">October</th><th class="num">November</th><th class="num">Change</th></tr></thead><tbody>'
    + rows.map(r => '<tr><td>' + esc(r.category) + '</td><td class="num">' + money(r.oct) + '</td><td class="num">' + money(r.nov) + '</td>'
      + '<td class="num ' + (r.diff > 0 ? 'neg' : 'pos') + '">' + (r.diff > 0 ? '+' : '') + money(r.diff) + ' (' + (r.diffPct > 0 ? '+' : '') + r.diffPct + '%)</td></tr>').join('')
    + '<tr><td><strong>Total</strong></td><td class="num"><strong>' + money(octTotal) + '</strong></td><td class="num"><strong>' + money(t.spending) + '</strong></td><td class="num"><strong>' + (t.spending >= octTotal ? '+' : '-') + money(Math.abs(t.spending - octTotal)) + '</strong></td></tr>'
    + '</tbody></table></section>'
    + '<section class="card"><h2>Weekly spending</h2>'
    + '<p class="small muted">Everyday spending by week, mortgage excluded (it lands in week 1 and would swamp the chart).</p>'
    + '<div class="chart-wrap">' + weeklyChart() + '</div>'
    + '<p class="small">Week 4 is the biggest everyday week — Thanksgiving groceries and the concert tickets both landed there.</p></section>'
    + '</div>'
    + '<div class="stack">'
    + '<section class="card"><h2>Top spending categories</h2>'
    + topCats.map((c, i) => '<div class="kv"><span class="k">' + (i + 1) + '. ' + esc(c.category) + '</span><span class="v">' + money(c.nov) + ' &middot; ' + pct(c.nov, t.spending) + '%</span></div>').join('')
    + '<p class="small muted" style="margin-top:10px">Housing is half of all spending — a fixed cost, so the Marlowes watch groceries and fun instead.</p></section>'
    + '<section class="card"><h2>Biggest single expenses</h2>'
    + biggest.map(x => '<div class="kv"><span class="k">' + esc(x.note) + ' <span class="muted">&middot; ' + fmtDate(x.date) + '</span></span><span class="v">' + money(-x.amount) + '</span></div>').join('')
    + '</section>'
    + '<section class="card"><h2>Where November stands</h2>'
    + '<div class="kv"><span class="k">Income</span><span class="v">' + money(t.income) + '</span></div>'
    + '<div class="kv"><span class="k">Spending</span><span class="v">' + money(t.spending) + '</span></div>'
    + '<div class="kv"><span class="k">Remaining</span><span class="v">' + money(t.remaining) + '</span></div>'
    + '<div class="kv"><span class="k">Savings rate</span><span class="v">' + pct(t.remaining, t.income) + '%</span></div>'
    + '</section>'
    + '</div></div>';
}

/* ---------- router & wiring ---------- */
const VIEWS = {
  '': viewDashboard,
  'budgets': viewBudgets,
  'bills': viewBills,
  'goals': viewGoals,
  'reports': viewReports
};

function render() {
  const route = (location.hash.replace(/^#\/?/, '') || '').split('/')[0];
  const view = VIEWS[route] || viewDashboard;
  const main = $('#view');
  if (route === 'transactions') {
    /* Transactions view builds its table with action buttons. */
    const list = filteredTxns();
    const t = totals(list);
    const editing = editingId ? state.transactions.find(x => x.id === editingId) : null;
    const catOptions = ['all', ...state.categories].map(c =>
      '<option value="' + c + '"' + (txnFilter.category === c ? ' selected' : '') + '>' + (c === 'all' ? 'All categories' : c) + '</option>').join('');
    main.innerHTML = '<div class="page-head"><h1>Transactions</h1>'
      + '<p class="lede">Every dollar in and out for the Marlowe household. Add, edit or delete entries; filter by month or category; search by note. Changes save in this browser.</p></div>'
      + '<section class="card" style="margin-bottom:18px"><h2>' + (editing ? 'Edit transaction' : 'Add a transaction') + '</h2>'
      + '<form id="txn-form" class="inline-form">'
      + '<div class="field"><label for="f-date">Date</label><input id="f-date" name="date" type="date" value="' + (editing ? editing.date : TODAY) + '" min="2026-11-01" max="2026-11-30" required></div>'
      + '<div class="field"><label for="f-type">Type</label><select id="f-type" name="type"><option value="expense"' + (!editing || editing.amount < 0 ? ' selected' : '') + '>Expense</option><option value="income"' + (editing && editing.amount >= 0 ? ' selected' : '') + '>Income</option></select></div>'
      + '<div class="field"><label for="f-cat">Category</label><select id="f-cat" name="category">' + state.categories.map(c => '<option' + ((editing ? editing.category : 'Groceries') === c ? ' selected' : '') + '>' + c + '</option>').join('') + '</select></div>'
      + '<div class="field"><label for="f-amount">Amount ($)</label><input id="f-amount" name="amount" type="number" min="0.01" step="0.01" placeholder="0.00" value="' + (editing ? Math.abs(editing.amount).toFixed(2) : '') + '" required></div>'
      + '<div class="field" style="flex:1;min-width:180px"><label for="f-note">Note</label><input id="f-note" name="note" type="text" maxlength="80" placeholder="e.g. Weekly shop — Trader Joe\u2019s" value="' + (editing ? esc(editing.note) : '') + '" required></div>'
      + '<button type="submit">' + (editing ? 'Save changes' : 'Add transaction') + '</button>'
      + (editing ? '<button type="button" class="btn-ghost" id="cancel-edit">Cancel</button>' : '')
      + '</form></section>'
      + '<div class="toolbar">'
      + '<div class="field"><label for="flt-month">Month</label><select id="flt-month"><option value="2026-11"' + (txnFilter.month === '2026-11' ? ' selected' : '') + '>November 2026</option><option value="all"' + (txnFilter.month === 'all' ? ' selected' : '') + '>All months</option></select></div>'
      + '<div class="field"><label for="flt-cat">Category</label><select id="flt-cat">' + catOptions + '</select></div>'
      + '<div class="field"><label for="flt-search">Search</label><input id="flt-search" type="search" placeholder="Search notes…" value="' + esc(txnFilter.search) + '"></div>'
      + '<span class="spacer"></span>'
      + '<button type="button" class="btn-ghost btn-small" id="reset-data">Reset demo data</button>'
      + '</div>'
      + '<section class="card"><div class="kv"><span class="k">Showing ' + list.length + ' of ' + state.transactions.length + ' transactions</span><span class="v">In ' + money(t.income) + ' &middot; Out ' + money(t.spending) + ' &middot; Net ' + money(t.remaining) + '</span></div>'
      + (list.length
        ? '<table><thead><tr><th>Date</th><th>What</th><th>Category</th><th class="num">Amount</th><th class="num">Balance</th><th><span class="sr-only">Actions</span></th></tr></thead><tbody>' + txnTableRows(list) + '</tbody></table>'
        : '<p class="empty-note">No transactions match these filters.</p>')
      + '</section>';
  } else {
    main.innerHTML = view();
  }
  navActive(['', 'transactions', 'budgets', 'bills', 'goals', 'reports'].includes(route) ? route : '');
  updateHeader();
  wireView(route);
  window.scrollTo(0, 0);
}

function wireView(route) {
  if (route === 'transactions') {
    const form = $('#txn-form');
    if (form) form.addEventListener('submit', e => {
      e.preventDefault();
      const fd = new FormData(form);
      const amount = parseFloat(fd.get('amount'));
      if (!amount || amount <= 0) return;
      const signed = fd.get('type') === 'income' ? amount : -amount;
      const note = String(fd.get('note') || '').trim() || 'Untitled';
      if (editingId) {
        const t = state.transactions.find(x => x.id === editingId);
        if (t) { t.date = fd.get('date'); t.category = fd.get('category'); t.amount = signed; t.note = note; }
        editingId = null;
      } else {
        state.transactions.push({ id: 't' + Date.now(), date: fd.get('date'), note, category: fd.get('category'), amount: signed });
      }
      saveState();
      render();
    });
    const cancel = $('#cancel-edit');
    if (cancel) cancel.addEventListener('click', () => { editingId = null; render(); });
    const fm = $('#flt-month');
    if (fm) fm.addEventListener('change', () => { txnFilter.month = fm.value; render(); });
    const fc = $('#flt-cat');
    if (fc) fc.addEventListener('change', () => { txnFilter.category = fc.value; render(); });
    const fs = $('#flt-search');
    if (fs) {
      fs.addEventListener('input', () => { txnFilter.search = fs.value; render(); const again = $('#flt-search'); if (again) { again.focus(); again.setSelectionRange(again.value.length, again.value.length); } });
    }
    const reset = $('#reset-data');
    if (reset) reset.addEventListener('click', () => { if (confirm('Restore the original November demo data? Your edits will be lost.')) { editingId = null; txnFilter = { month: '2026-11', category: 'all', search: '' }; resetState(); } });
    document.querySelectorAll('[data-edit]').forEach(b => b.addEventListener('click', () => { editingId = b.dataset.edit; render(); }));
    document.querySelectorAll('[data-delete]').forEach(b => b.addEventListener('click', () => {
      const t = state.transactions.find(x => x.id === b.dataset.delete);
      if (t && confirm('Delete "' + t.note + '" (' + money(t.amount) + ')?')) {
        state.transactions = state.transactions.filter(x => x.id !== t.id);
        saveState();
        render();
      }
    }));
  }
  if (route === 'budgets') {
    document.querySelectorAll('.budget-form').forEach(f => f.addEventListener('submit', e => {
      e.preventDefault();
      const limit = parseFloat(new FormData(f).get('limit'));
      const b = state.budgets.find(x => x.category === f.dataset.category);
      if (b && limit >= 0) { b.limit = Math.round(limit); saveState(); render(); }
    }));
  }
  if (route === 'bills') {
    document.querySelectorAll('[data-toggle-bill]').forEach(btn => btn.addEventListener('click', () => {
      const b = state.bills.find(x => x.id === btn.dataset.toggleBill);
      if (b) { b.paid = !b.paid; saveState(); render(); }
    }));
  }
  if (route === 'goals') {
    document.querySelectorAll('.goal-form').forEach(f => f.addEventListener('submit', e => {
      e.preventDefault();
      const amount = parseFloat(new FormData(f).get('amount'));
      const g = state.goals.find(x => x.id === f.dataset.goal);
      if (g && amount > 0) {
        g.saved = Math.min(g.target, g.saved + Math.round(amount));
        saveState();
        render();
      }
    }));
  }
}

window.addEventListener('hashchange', render);
render();
