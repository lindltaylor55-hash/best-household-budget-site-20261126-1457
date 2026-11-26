// The two planner tools: the 50/30/20 split and the emergency-fund
// calculator. Both read plain inputs, do the maths here, and write the
// answers back into their own result panels — no page reload.

import { money } from './store.js';

function readNumber(input, fallback) {
  const value = Number(input.value);
  return Number.isFinite(value) && value > 0 ? value : fallback;
}

export function wireSplitCalculator(root) {
  const incomeInput = root.querySelector('#split-income');
  const output = root.querySelector('#split-result');
  if (!incomeInput || !output) return;

  function recalc() {
    const income = readNumber(incomeInput, 0);
    if (income <= 0) {
      output.innerHTML = '<p class="muted">Enter your monthly take-home pay to see the split.</p>';
      return;
    }
    const needs = income * 0.5;
    const wants = income * 0.3;
    const savings = income * 0.2;
    output.innerHTML =
      '<div class="split-row"><span class="split-dot needs"></span><div><strong>Needs — 50%</strong><p>Rent, bills, groceries, transport.</p></div><strong>' + money(needs) + '</strong></div>' +
      '<div class="split-row"><span class="split-dot wants"></span><div><strong>Wants — 30%</strong><p>Eating out, films, hobbies, treats.</p></div><strong>' + money(wants) + '</strong></div>' +
      '<div class="split-row"><span class="split-dot savings"></span><div><strong>Savings — 20%</strong><p>Emergency fund, goals, extra debt payments.</p></div><strong>' + money(savings) + '</strong></div>' +
      '<p class="muted">The Harlows run close to this split: about half their pay covers the must-haves, and a fifth is saved before the month starts.</p>';
  }
  incomeInput.addEventListener('input', recalc);
  recalc();
}

export function wireEmergencyCalculator(root) {
  const expensesInput = root.querySelector('#fund-expenses');
  const monthsInput = root.querySelector('#fund-months');
  const savedInput = root.querySelector('#fund-saved');
  const targetInput = root.querySelector('#fund-target-months');
  const output = root.querySelector('#fund-result');
  if (!expensesInput || !output) return;

  function recalc() {
    const monthly = readNumber(expensesInput, 0);
    const months = Math.max(1, Math.min(12, Math.round(readNumber(monthsInput, 3))));
    const saved = Number(savedInput.value) || 0;
    const horizon = Math.max(1, Math.min(36, Math.round(readNumber(targetInput, 12))));
    if (monthly <= 0) {
      output.innerHTML = '<p class="muted">Enter your essential monthly spending to size the fund.</p>';
      return;
    }
    const target = monthly * months;
    const gap = Math.max(0, target - saved);
    const perMonth = gap / horizon;
    const done = gap === 0;
    output.innerHTML =
      '<p class="big-number">' + money(target) + '</p>' +
      '<p>That is your ' + months + '-month safety net, based on ' + money(monthly) + ' of essential spending a month.</p>' +
      (done
        ? '<p class="good">Your fund is fully covered — well done. Keep it topped up as costs change.</p>'
        : '<p>You have ' + money(saved) + ' saved, so ' + money(gap) + ' is still to go. Saving <strong>' + money(perMonth) + ' a month</strong> gets you there in ' + horizon + ' months.</p>') +
      '<div class="meter"><span style="width:' + Math.min(100, (saved / target) * 100) + '%"></span></div>' +
      '<p class="muted">' + Math.round(Math.min(100, (saved / target) * 100)) + '% funded</p>';
  }
  for (const input of [expensesInput, monthsInput, savedInput, targetInput]) {
    input.addEventListener('input', recalc);
  }
  recalc();
}
