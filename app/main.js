// The router: reads the hash, draws the matching page, and wires its
// controls. Every page is a hash route, so the back button and bookmarks
// work, and every view is reached from the nav bar at the top.

import { HOUSEHOLD_NAME, MONTH_LABEL } from './data.js';
import { store } from './store.js';
import {
  afterBills,
  afterBudgets,
  afterDashboard,
  afterGoals,
  afterPlanner,
  afterReports,
  afterTransactions,
  incomeBreakdown,
  viewBills,
  viewBudgets,
  viewDashboard,
  viewGoals,
  viewPlanner,
  viewReports,
  viewTransactions,
} from './views.js';

const NAV = [
  { hash: '#/', label: 'Dashboard' },
  { hash: '#/transactions', label: 'Transactions' },
  { hash: '#/budgets', label: 'Budgets' },
  { hash: '#/goals', label: 'Goals' },
  { hash: '#/bills', label: 'Bills' },
  { hash: '#/reports', label: 'Reports' },
  { hash: '#/planner', label: 'Planner' },
];

const app = document.getElementById('app');
const nav = document.getElementById('main-nav');
let txnFilter = { category: 'all', q: '' };

function renderNav(current) {
  nav.innerHTML = NAV.map(
    (item) =>
      '<a href="' + item.hash + '"' + (item.hash === current ? ' aria-current="page"' : '') + '>' + item.label + '</a>',
  ).join('');
}

function draw() {
  const hash = location.hash || '#/';
  renderNav(hash.startsWith('#/transactions') ? '#/transactions' : hash);
  const rerender = (nextFilter) => {
    if (nextFilter) txnFilter = nextFilter;
    draw();
  };
  if (hash === '#/' || hash === '#') {
    app.innerHTML = viewDashboard() + incomeBreakdown();
    afterDashboard(app);
  } else if (hash.startsWith('#/transactions')) {
    app.innerHTML = viewTransactions(txnFilter);
    afterTransactions(app, rerender);
  } else if (hash === '#/budgets') {
    app.innerHTML = viewBudgets();
    afterBudgets(app);
  } else if (hash === '#/goals') {
    app.innerHTML = viewGoals();
    afterGoals(app, () => draw());
  } else if (hash === '#/bills') {
    app.innerHTML = viewBills();
    afterBills(app, () => draw());
  } else if (hash === '#/reports') {
    app.innerHTML = viewReports();
    afterReports(app);
  } else if (hash === '#/planner') {
    app.innerHTML = viewPlanner();
    afterPlanner(app);
  } else {
    app.innerHTML =
      '<h1>That page is not in the budget book</h1>' +
      '<p class="lede">The page you asked for does not exist. The dashboard is a good place to start.</p>' +
      '<p><a class="btn primary" href="#/">Back to the dashboard →</a></p>';
  }
  document.querySelector('header .month').textContent = MONTH_LABEL;
  window.scrollTo(0, 0);
}

store.load();
document.querySelector('header .household').textContent = HOUSEHOLD_NAME;
document.getElementById('reset-data').addEventListener('click', () => {
  if (window.confirm('Reset everything to the November starting figures?')) {
    store.reset();
    txnFilter = { category: 'all', q: '' };
    draw();
  }
});
window.addEventListener('hashchange', draw);
draw();
