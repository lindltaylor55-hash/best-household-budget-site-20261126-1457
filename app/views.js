// One render function per page of the site. Each returns HTML for its
// route, and each page wires up its own controls after it is drawn.

import { CATEGORIES, INCOME_SOURCES, MONTHLY_TREND, categoryById } from './data.js';
import { drawDonut, drawTrendBars } from './charts.js';
import { money, moneyWhole, percent, store } from './store.js';
import { wireEmergencyCalculator, wireSplitCalculator } from './planner.js';

function esc(text) {
  return String(text ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function categoryOptions(selected) {
  return CATEGORIES.map(
    (c) => '<option value="' + c.id + '"' + (c.id === selected ? ' selected' : '') + '>' + esc(c.label) + '</option>',
  ).join('');
}

function healthLabel(rate) {
  if (rate >= 0.2) return { word: 'On track', cls: 'good' };
  if (rate >= 0.1) return { word: 'Tight', cls: 'warn' };
  return { word: 'Over budget', cls: 'bad' };
}

export function viewDashboard() {
  const income = store.totalIncome();
  const spent = store.totalSpending();
  const rate = store.savingsRate();
  const health = healthLabel(rate);
  const upcoming = store.upcomingBills();
  const recent = store.recentTransactions(6);
  const over = store.budgetProgress().filter((b) => b.remaining < 0);

  return (
    '<section class="hero"><div><p class="eyebrow">November 2026 · The Harlow Household</p>' +
    '<h1>Your money, in one calm place.</h1>' +
    '<p class="lede">Income, spending, bills and goals for a family of four — tracked together, updated as you spend, and saved on this device.</p></div>' +
    '<div class="hero-card"><p class="muted">Left to save this month</p><p class="big-number">' + money(income - spent) + '</p>' +
    '<p class="muted">of ' + money(income) + ' coming in · ' + percent(rate) + ' saved</p></div></section>' +

    '<section class="stat-grid">' +
    '<div class="stat"><span>Income</span><strong>' + money(income) + '</strong><p>3 sources this month</p></div>' +
    '<div class="stat"><span>Spending so far</span><strong>' + money(spent) + '</strong><p>' + store.state.transactions.length + ' transactions</p></div>' +
    '<div class="stat"><span>Savings rate</span><strong>' + percent(rate) + '</strong><p class="' + health.cls + '">' + health.word + '</p></div>' +
    '<div class="stat"><span>Budget health</span><strong>' + (over.length === 0 ? 'All green' : over.length + ' over') + '</strong><p>' + (over.length === 0 ? 'No category over its limit' : over.map((b) => esc(categoryById(b.category).label)).join(', ') + ' over limit') + '</p></div>' +
    '</section>' +

    '<section class="two-col"><div class="card"><h2>Upcoming bills</h2>' +
    (upcoming.length === 0
      ? '<p class="good">Everything is paid for November.</p>'
      : '<ul class="bill-list">' + upcoming.map((b) =>
        '<li><div><strong>' + esc(b.name) + '</strong><p class="muted">Due ' + b.dueDay + ' November</p></div><strong>' + money(b.amount) + '</strong></li>').join('') + '</ul>') +
    '<p><a class="btn" href="#/bills">See all bills →</a></p></div>' +

    '<div class="card"><h2>Recent spending</h2><ul class="txn-list">' +
    recent.map((t) =>
      '<li><span class="cat-dot" style="background:' + categoryById(t.category).color + '">' + esc(categoryById(t.category).icon) + '</span>' +
      '<div><strong>' + esc(t.payee) + '</strong><p class="muted">' + esc(t.date) + ' · ' + esc(categoryById(t.category).label) + '</p></div>' +
      '<strong>' + money(t.amount) + '</strong></li>').join('') + '</ul>' +
    '<p><a class="btn" href="#/transactions">All transactions →</a></p></div></section>' +

    '<section class="card"><h2>Where November’s money went</h2>' +
    '<p class="muted">Housing is the biggest slice, as it should be — groceries and utilities follow. <a href="#/reports">Full reports →</a></p>' +
    '<canvas id="dash-donut" class="donut" width="520" height="300" role="img" aria-label="Donut chart of spending by category"></canvas></section>' +

    '<section class="card tips"><h2>Three things to do this week</h2><ol>' +
    '<li><strong>Pay home insurance ($210)</strong> — due 25 November, the last big bill of the month.</li>' +
    '<li><strong>Groceries are $59.95 over budget</strong> — six weekly shops added up to $579.95 against a $520 limit. Either raise the limit for December or move the difference from dining out.</li>' +
    '<li><strong>Move $150 to the emergency fund</strong> — it is 70% funded and a month ahead of plan.</li>' +
    '</ol></section>'
  );
}

export function afterDashboard(root) {
  const canvas = root.querySelector('#dash-donut');
  if (canvas) {
    const spent = store.spendingByCategory();
    drawDonut(canvas, [...spent.entries()].map(([category, value]) => ({ category, value })));
  }
}

function transactionForm(editing) {
  const t = editing || { date: '2026-11-26', payee: '', category: 'groceries', amount: '', note: '' };
  return (
    '<form id="txn-form" class="form-card" data-editing="' + (editing ? editing.id : '') + '">' +
    '<h2>' + (editing ? 'Edit transaction' : 'Add a transaction') + '</h2>' +
    '<label>Date<input type="date" name="date" value="' + esc(t.date) + '" required></label>' +
    '<label>Paid to<input type="text" name="payee" value="' + esc(t.payee) + '" placeholder="Shop, person or company" required maxlength="80"></label>' +
    '<label>Category<select name="category">' + categoryOptions(t.category) + '</select></label>' +
    '<label>Amount ($)<input type="number" name="amount" min="0.01" step="0.01" value="' + esc(t.amount) + '" required></label>' +
    '<label>Note<input type="text" name="note" value="' + esc(t.note || '') + '" placeholder="What was it for?" maxlength="120"></label>' +
    '<div class="form-actions"><button class="btn primary" type="submit">' + (editing ? 'Save changes' : 'Add transaction') + '</button>' +
    (editing ? '<button class="btn" type="button" id="txn-cancel">Cancel</button>' : '') + '</div></form>'
  );
}

export function viewTransactions(filter) {
  const query = (filter.q || '').toLowerCase();
  const category = filter.category || 'all';
  let list = [...store.state.transactions].sort((a, b) => (a.date < b.date ? 1 : -1));
  if (category !== 'all') list = list.filter((t) => t.category === category);
  if (query) list = list.filter((t) => (t.payee + ' ' + (t.note || '')).toLowerCase().includes(query));
  const shown = list.reduce((sum, t) => sum + t.amount, 0);

  return (
    '<h1>Transactions</h1><p class="lede">Every dollar out, in one list. Add, edit or delete — the totals everywhere else update straight away.</p>' +
    transactionForm(null) +
    '<section class="card"><div class="filter-row">' +
    '<label>Category <select id="txn-filter-cat"><option value="all">All categories</option>' + categoryOptions(category === 'all' ? '' : category) + '</select></label>' +
    '<label>Search <input type="search" id="txn-filter-q" value="' + esc(filter.q || '') + '" placeholder="Shop or note"></label>' +
    '<p class="muted">' + list.length + ' shown · ' + money(shown) + '</p></div>' +
    '<ul class="txn-list full">' + (list.length === 0
      ? '<li class="muted">Nothing matches — try a different filter.</li>'
      : list.map((t) =>
        '<li><span class="cat-dot" style="background:' + categoryById(t.category).color + '">' + esc(categoryById(t.category).icon) + '</span>' +
        '<div><strong>' + esc(t.payee) + '</strong><p class="muted">' + esc(t.date) + ' · ' + esc(categoryById(t.category).label) + (t.note ? ' · ' + esc(t.note) : '') + '</p></div>' +
        '<strong>' + money(t.amount) + '</strong>' +
        '<span class="row-actions"><button class="btn small" data-edit="' + t.id + '">Edit</button>' +
        '<button class="btn small danger" data-delete="' + t.id + '">Delete</button></span></li>').join('')) +
    '</ul></section>'
  );
}

export function afterTransactions(root, rerender) {
  const form = root.querySelector('#txn-form');
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const data = new FormData(form);
    const entry = {
      date: String(data.get('date')),
      payee: String(data.get('payee')).trim(),
      category: String(data.get('category')),
      amount: Math.round(Number(data.get('amount')) * 100) / 100,
      note: String(data.get('note') || '').trim(),
    };
    if (!entry.payee || !(entry.amount > 0)) return;
    const editingId = form.dataset.editing;
    if (editingId) store.updateTransaction(editingId, entry);
    else store.addTransaction(entry);
    rerender();
  });
  const cancel = root.querySelector('#txn-cancel');
  if (cancel) cancel.addEventListener('click', rerender);
  root.querySelector('#txn-filter-cat').addEventListener('change', (e) => {
    rerender({ category: e.target.value, q: root.querySelector('#txn-filter-q').value });
  });
  root.querySelector('#txn-filter-q').addEventListener('input', (e) => {
    rerender({ category: root.querySelector('#txn-filter-cat').value, q: e.target.value });
  });
  root.querySelectorAll('[data-edit]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const t = store.state.transactions.find((x) => x.id === btn.dataset.edit);
      if (!t) return;
      root.querySelector('#txn-form').outerHTML = transactionForm(t);
      afterTransactions(root, rerender);
      root.querySelector('#txn-form').scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });
  root.querySelectorAll('[data-delete]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (window.confirm('Delete this transaction?')) {
        store.deleteTransaction(btn.dataset.delete);
        rerender();
      }
    });
  });
}

export function viewBudgets() {
  const progress = store.budgetProgress();
  const totalLimit = progress.reduce((s, b) => s + b.limit, 0);
  const totalSpent = progress.reduce((s, b) => s + b.spent, 0);
  return (
    '<h1>Budgets</h1><p class="lede">A monthly limit for each category. ' + money(totalSpent) + ' spent of ' + money(totalLimit) + ' budgeted — ' + percent(totalSpent / totalLimit) + ' of the plan used.</p>' +
    '<section class="budget-grid">' + progress.map((b) => {
      const cat = categoryById(b.category);
      const used = b.limit > 0 ? b.spent / b.limit : 0;
      const cls = used > 1 ? 'over' : used > 0.85 ? 'warn' : 'ok';
      return '<article class="card budget-card"><div class="budget-head"><span class="cat-dot" style="background:' + cat.color + '">' + esc(cat.icon) + '</span>' +
        '<div><h2>' + esc(cat.label) + '</h2><p class="muted">' + money(b.spent) + ' of ' + money(b.limit) + '</p></div>' +
        '<strong class="' + cls + '">' + Math.round(used * 100) + '%</strong></div>' +
        '<div class="meter"><span class="' + cls + '" style="width:' + Math.min(100, used * 100) + '%"></span></div>' +
        '<p>' + (b.remaining >= 0 ? money(b.remaining) + ' left' : money(-b.remaining) + ' over budget') + '</p>' +
        '<label class="limit-edit">Monthly limit $ <input type="number" min="0" step="5" value="' + b.limit + '" data-limit="' + b.category + '"></label></article>';
    }).join('') + '</section>' +
    '<section class="card tips"><h2>How the Harlows set these limits</h2><p>Each limit comes from last year’s average, rounded to the nearest $10, then trimmed by 5% — enough to stretch, not so tight it breaks in week one. Rent is fixed; groceries get the most room to move because prices move. If a category runs over two months in a row, the limit is wrong, not the family — raise it and find the money somewhere else.</p></section>'
  );
}

export function afterBudgets(root) {
  root.querySelectorAll('[data-limit]').forEach((input) => {
    input.addEventListener('change', () => {
      const value = Math.max(0, Math.round(Number(input.value) || 0));
      store.setBudgetLimit(input.dataset.limit, value);
      location.hash = '#/budgets';
      location.reload();
    });
  });
}

export function viewGoals() {
  return (
    '<h1>Savings goals</h1><p class="lede">Four things the family is saving for. Add money whenever there is some to spare — progress moves at once.</p>' +
    '<section class="goal-grid">' + store.state.goals.map((g) => {
      const done = g.saved / g.target;
      return '<article class="card goal-card"><h2>' + esc(g.name) + '</h2><p class="muted">' + esc(g.note) + '</p>' +
        '<p class="big-number">' + money(g.saved) + ' <span class="muted">of ' + money(g.target) + '</span></p>' +
        '<div class="meter"><span style="width:' + Math.min(100, done * 100) + '%"></span></div>' +
        '<p>' + Math.round(done * 100) + '% there · ' + money(g.target - g.saved) + ' to go</p>' +
        '<form class="add-funds" data-goal="' + g.id + '"><label>Add funds $ <input type="number" min="1" step="1" value="50" required></label>' +
        '<button class="btn primary" type="submit">Add to goal</button></form></article>';
    }).join('') + '</section>' +
    '<section class="card tips"><h2>How the Harlows save</h2><p>Payday comes, and the savings move first — $400 to the emergency fund, $150 to the holiday, $200 to the car — before the rest of the month is spent. What is left in the account is what can be spent, not what is saved later. Small, regular amounts beat rare big ones: $50 a week is $2,600 a year.</p></section>'
  );
}

export function afterGoals(root, rerender) {
  root.querySelectorAll('.add-funds').forEach((form) => {
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const amount = Number(form.querySelector('input').value);
      if (store.addToGoal(form.dataset.goal, amount)) rerender();
    });
  });
}

export function viewBills() {
  const total = store.state.bills.reduce((s, b) => s + b.amount, 0);
  const paidTotal = store.state.bills.filter((b) => b.paid).reduce((s, b) => s + b.amount, 0);
  return (
    '<h1>Bills</h1><p class="lede">The regular bills, with their due days. Tap a bill to mark it paid — ' + money(paidTotal) + ' of ' + money(total) + ' settled for November.</p>' +
    '<section class="card"><ul class="bill-list full">' +
    [...store.state.bills].sort((a, b) => a.dueDay - b.dueDay).map((b) =>
      '<li><span class="due-day">' + b.dueDay + '</span><div><strong>' + esc(b.name) + '</strong>' +
      '<p class="muted">Due ' + b.dueDay + ' November · ' + (b.paid ? 'Paid' : 'Still to pay') + '</p></div>' +
      '<strong>' + money(b.amount) + '</strong>' +
      '<button class="btn small' + (b.paid ? '' : ' primary') + '" data-bill="' + b.id + '">' + (b.paid ? 'Mark unpaid' : 'Mark paid') + '</button></li>').join('') +
    '</ul></section>' +
    '<section class="card tips"><h2>Never miss one</h2><p>Rent and insurance are set to leave the account the day after payday, so the big ones can never be spent by accident. Everything else is paid by hand here on the day it is due, and the list above is the check — if a bill still says “still to pay” on its due day, it gets paid before dinner.</p></section>'
  );
}

export function afterBills(root, rerender) {
  root.querySelectorAll('[data-bill]').forEach((btn) => {
    btn.addEventListener('click', () => {
      store.toggleBill(btn.dataset.bill);
      rerender();
    });
  });
}

export function viewReports() {
  const spent = store.spendingByCategory();
  const slices = [...spent.entries()]
    .map(([category, value]) => ({ category, value }))
    .sort((a, b) => b.value - a.value);
  const total = slices.reduce((s, x) => s + x.value, 0);
  const trend = MONTHLY_TREND.map((m) => (m.month === 'Nov' ? { ...m, spending: store.totalSpending() } : m));
  return (
    '<h1>Reports</h1><p class="lede">Where the money actually went — not where the plan said it would.</p>' +
    '<section class="two-col"><div class="card"><h2>Spending by category</h2>' +
    '<canvas id="report-donut" class="donut" width="520" height="300" role="img" aria-label="Donut chart of spending by category"></canvas>' +
    '<ul class="legend">' + slices.map((s) => {
      const cat = categoryById(s.category);
      return '<li><span class="swatch" style="background:' + cat.color + '"></span>' + esc(cat.label) + '<strong>' + money(s.value) + ' · ' + Math.round((s.value / total) * 100) + '%</strong></li>';
    }).join('') + '</ul></div>' +
    '<div class="card"><h2>Biggest costs</h2><ol class="ranked">' +
    slices.slice(0, 5).map((s, i) => '<li><strong>' + (i + 1) + '. ' + esc(categoryById(s.category).label) + '</strong><span>' + money(s.value) + '</span></li>').join('') +
    '</ol><p>Housing, groceries and utilities take ' + Math.round(slices.slice(0, 3).reduce((s, x) => s + x.value, 0) / total * 100) + '% of all spending. That is normal for a family of four — the money to save comes from the smaller slices, not from rent.</p>' +
    '<h2>Budget vs actual</h2><p>' + store.budgetProgress().filter((b) => b.remaining < 0).map((b) => esc(categoryById(b.category).label) + ' is ' + money(-b.remaining) + ' over').join('; ') + '. Every other category is inside its limit.</p></div></section>' +
    '<section class="card"><h2>Income vs spending, June to November</h2>' +
    '<canvas id="trend-bars" class="bars" width="900" height="320" role="img" aria-label="Bar chart of income and spending by month"></canvas>' +
    '<p class="muted">November spending is live — it grows as transactions are added. August was the dearest month: the car needed new tyres and the kids went back to school in the same week.</p></section>'
  );
}

export function afterReports(root) {
  const donut = root.querySelector('#report-donut');
  if (donut) {
    const spent = store.spendingByCategory();
    drawDonut(donut, [...spent.entries()].map(([category, value]) => ({ category, value })));
  }
  const bars = root.querySelector('#trend-bars');
  if (bars) {
    const trend = MONTHLY_TREND.map((m) => (m.month === 'Nov' ? { ...m, spending: store.totalSpending() } : m));
    drawTrendBars(bars, trend);
  }
}

export function viewPlanner() {
  return (
    '<h1>Planner tools</h1><p class="lede">Two quick calculators the Harlows actually use — no sign-up, no data leaving this device.</p>' +
    '<section class="two-col">' +
    '<div class="card"><h2>The 50/30/20 split</h2><p>Split take-home pay into needs, wants and savings. Start with your monthly pay after tax.</p>' +
    '<label>Monthly take-home pay ($)<input type="number" id="split-income" min="0" step="50" value="7650"></label>' +
    '<div id="split-result" class="calc-result"></div></div>' +
    '<div class="card"><h2>Emergency fund</h2><p>How big a safety net do you need, and how fast can you build it?</p>' +
    '<label>Essential spending a month ($)<input type="number" id="fund-expenses" min="0" step="50" value="3200"></label>' +
    '<label>Months of cover <input type="number" id="fund-months" min="1" max="12" step="1" value="3"></label>' +
    '<label>Already saved ($)<input type="number" id="fund-saved" min="0" step="50" value="4200"></label>' +
    '<label>Build it over (months)<input type="number" id="fund-target-months" min="1" max="36" step="1" value="12"></label>' +
    '<div id="fund-result" class="calc-result"></div></div>' +
    '</section>' +
    '<section class="card tips"><h2>Harlow rules of thumb</h2><ol>' +
    '<li><strong>Save first, spend second.</strong> Money moved on payday never gets spent by accident.</li>' +
    '<li><strong>One month of buffer.</strong> Keep a month of essentials in the current account, so a late pay day never means a late bill.</li>' +
    '<li><strong>Round down the month.</strong> If the budget says $520 for groceries, shop as if it were $500 — the $20 is the cushion.</li>' +
    '<li><strong>Review on the first Sunday.</strong> Ten minutes, one coffee, the reports page open. That is the whole habit.</li>' +
    '</ol></section>'
  );
}

export function afterPlanner(root) {
  wireSplitCalculator(root);
  wireEmergencyCalculator(root);
}

export function incomeBreakdown() {
  return '<section class="card"><h2>Where the money comes from</h2><ul class="legend">' +
    INCOME_SOURCES.map((s) => '<li><span class="swatch" style="background:#2f6b4f"></span>' + esc(s.label) + '<strong>' + money(s.amount) + '</strong></li>').join('') +
    '</ul><p class="muted">Total take-home pay: ' + money(store.totalIncome()) + ' a month. The market stall varies — November was a good month for it.</p></section>';
}
