// The household's live ledger: loads the seed data, keeps every change in
// localStorage, and answers the totals every view needs.

import {
  INCOME_SOURCES,
  SEED_BILLS,
  SEED_BUDGETS,
  SEED_GOALS,
  SEED_TRANSACTIONS,
} from './data.js';

const STORAGE_KEY = 'harlow-household-budget-v1';

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

function freshState() {
  return {
    transactions: clone(SEED_TRANSACTIONS),
    budgets: clone(SEED_BUDGETS),
    goals: clone(SEED_GOALS),
    bills: clone(SEED_BILLS),
  };
}

export const store = {
  state: freshState(),

  load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const saved = JSON.parse(raw);
      if (saved && Array.isArray(saved.transactions)) this.state = saved;
    } catch {
      // A damaged save falls back to the seed figures rather than a blank page.
      this.state = freshState();
    }
  },

  save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.state));
    } catch {
      // Private browsing can refuse storage; the page still works in memory.
    }
  },

  reset() {
    this.state = freshState();
    this.save();
  },

  totalIncome() {
    return INCOME_SOURCES.reduce((sum, source) => sum + source.amount, 0);
  },

  totalSpending() {
    return this.state.transactions.reduce((sum, t) => sum + t.amount, 0);
  },

  spendingByCategory() {
    const totals = new Map();
    for (const t of this.state.transactions) {
      totals.set(t.category, (totals.get(t.category) || 0) + t.amount);
    }
    return totals;
  },

  budgetProgress() {
    const spent = this.spendingByCategory();
    return this.state.budgets.map((b) => ({
      ...b,
      spent: spent.get(b.category) || 0,
      remaining: b.limit - (spent.get(b.category) || 0),
    }));
  },

  savingsRate() {
    const income = this.totalIncome();
    if (income <= 0) return 0;
    return Math.max(0, (income - this.totalSpending()) / income);
  },

  upcomingBills() {
    return this.state.bills
      .filter((b) => !b.paid)
      .sort((a, b) => a.dueDay - b.dueDay);
  },

  recentTransactions(count) {
    return [...this.state.transactions]
      .sort((a, b) => (a.date < b.date ? 1 : -1))
      .slice(0, count);
  },

  addTransaction(entry) {
    const id = 't' + Date.now().toString(36);
    this.state.transactions.push({ id, ...entry });
    this.save();
    return id;
  },

  updateTransaction(id, entry) {
    const found = this.state.transactions.find((t) => t.id === id);
    if (!found) return false;
    Object.assign(found, entry);
    this.save();
    return true;
  },

  deleteTransaction(id) {
    const before = this.state.transactions.length;
    this.state.transactions = this.state.transactions.filter((t) => t.id !== id);
    if (this.state.transactions.length !== before) this.save();
  },

  setBudgetLimit(category, limit) {
    const found = this.state.budgets.find((b) => b.category === category);
    if (found) {
      found.limit = limit;
      this.save();
    }
  },

  addToGoal(id, amount) {
    const goal = this.state.goals.find((g) => g.id === id);
    if (!goal || !(amount > 0)) return false;
    goal.saved = Math.min(goal.target, goal.saved + amount);
    this.save();
    return true;
  },

  toggleBill(id) {
    const bill = this.state.bills.find((b) => b.id === id);
    if (!bill) return false;
    bill.paid = !bill.paid;
    this.save();
    return true;
  },
};

export function money(amount) {
  return '$' + amount.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

export function moneyWhole(amount) {
  return '$' + Math.round(amount).toLocaleString('en-US');
}

export function percent(value) {
  return Math.round(value * 100) + '%';
}
