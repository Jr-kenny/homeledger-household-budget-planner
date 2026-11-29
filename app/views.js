// Page views for the household budget planner.
import { CATEGORIES, money, spentByCategory, totals } from './data.js';
import { categoryBars, spendingChart } from './charts.js';

function kpi(label, value, sub) {
  return `<article class="card kpi"><div class="label">${label}</div><div class="value">${value}</div><div class="sub">${sub}</div></article>`;
}

export function dashboardView(state) {
  const t = totals(state);
  const spent = spentByCategory(state);
  const top = Object.entries(spent).sort((a, b) => b[1] - a[1])[0] || ['None', 0];
  const dueSoon = state.bills.filter((b) => !b.paid).sort((a, b) => a.due.localeCompare(b.due))[0];
  return `
  <h1>November household plan</h1>
  <p class="lede">Income, spending, category budgets, goals and bills in one place. Add a transaction and every figure on this page moves with it.</p>
  <section class="kpi-grid">
    ${kpi('Income in', money(t.income, state.currency), 'Salary and side payments this month')}
    ${kpi('Spent so far', money(t.spending, state.currency), 'All outgoing transactions')}
    ${kpi('Left to plan', money(t.left, state.currency), 'Income minus spending')}
    ${kpi('Savings rate', `${t.savingsRate.toFixed(1)}%`, 'Share of income not spent')}
  </section>
  <section class="grid-2">
    <article class="card"><h3>Spending by day</h3>${spendingChart(state)}<p class="sub">Hover a bar for the exact day total.</p></article>
    <article class="card"><h3>Where the money went</h3>${categoryBars(state, spent)}<p class="sub">Largest category: ${top[0]} at ${money(top[1], state.currency)}.</p></article>
  </section>
  <section class="grid-3">
    <article class="card"><h3>Next bill</h3><p>${dueSoon ? `${dueSoon.name}, ${money(dueSoon.amount, state.currency)}, due ${dueSoon.due}.` : 'Every listed bill is marked paid.'}</p><a href="#/goals">Open goals and bills</a></article>
    <article class="card"><h3>Budget watch</h3><p>${budgetWatch(state, spent)}</p><a href="#/budgets">Open budgets</a></article>
    <article class="card"><h3>Quick add</h3><p>Record a new income or expense in under a minute.</p><a href="#/transactions">Add a transaction</a></article>
  </section>`;
}

function budgetWatch(state, spent) {
  const over = CATEGORIES.filter((c) => (spent[c] || 0) > state.budgets[c]);
  if (over.length) return `${over.join(', ')} is over its monthly budget. Open Budgets to adjust the plan.`;
  const near = CATEGORIES.map((c) => [c, (spent[c] || 0) / state.budgets[c]]).sort((a, b) => b[1] - a[1])[0];
  return `${near[0]} is closest to its limit at ${Math.round(near[1] * 100)}% used.`;
}

export function transactionsView(state, filter) {
  const rows = state.transactions.filter((t) => filter === 'All' || t.category === filter || (filter === 'Income' && t.amount > 0));
  const options = ['All', 'Income', ...CATEGORIES].map((c) => `<option value="${c}" ${c === filter ? 'selected' : ''}>${c}</option>`).join('');
  return `
  <h1>Transactions</h1>
  <p class="lede">Add income with a positive amount and spending with a negative amount. The dashboard and budgets update at once.</p>
  <article class="card"><h3>Add a transaction</h3>
    <form class="form" id="txForm">
      <label>Date <input name="date" type="date" value="2026-11-24" required></label>
      <label>Label <input name="label" type="text" placeholder="Groceries" required></label>
      <label>Category <select name="category"><option>Income</option>${CATEGORIES.map((c) => `<option>${c}</option>`).join('')}</select></label>
      <label>Amount <input name="amount" type="number" step="1" placeholder="-25000" required></label>
      <button class="button" type="submit">Add transaction</button>
    </form>
  </article>
  <div class="controls"><label>Show <select id="txFilter">${options}</select></label><strong>${rows.length} transactions shown</strong></div>
  <article class="card"><table><thead><tr><th>Date</th><th>Label</th><th>Category</th><th>Amount</th><th></th></tr></thead>
  <tbody>${rows.map((t) => `<tr><td>${t.date}</td><td>${t.label}</td><td><span class="pill">${t.category}</span></td><td class="${t.amount >= 0 ? 'pos' : 'neg'}">${money(t.amount, state.currency)}</td><td><button class="button ghost" data-delete="${t.id}">Delete</button></td></tr>`).join('') || '<tr><td colspan="5">No transactions in this filter yet.</td></tr>'}</tbody></table></article>`;
}

export function budgetsView(state) {
  const spent = spentByCategory(state);
  return `
  <h1>Category budgets</h1>
  <p class="lede">Move a slider to change the monthly limit. The used share and the remaining amount update immediately.</p>
  <section class="grid-2">
  ${CATEGORIES.map((c) => {
    const used = spent[c] || 0;
    const limit = state.budgets[c];
    const pct = Math.min(100, Math.round((used / limit) * 100));
    return `<article class="card"><h3>${c}</h3><p><strong>${money(used, state.currency)}</strong> used of ${money(limit, state.currency)} (${pct}%). ${used > limit ? `Over by ${money(used - limit, state.currency)}.` : `${money(limit - used, state.currency)} left.`}</p><div class="progress"><span style="width:${pct}%;background:${used > limit ? '#c2410c' : '#16825d'}"></span></div><label>Monthly limit <input type="range" min="5000" max="250000" step="5000" value="${limit}" data-budget="${c}"></label></article>`;
  }).join('')}
  </section>`;
}

export function goalsView(state) {
  return `
  <h1>Goals and bills</h1>
  <p class="lede">Add money to a goal, or mark a bill paid. Progress and due lists stay current.</p>
  <section class="grid-3">
  ${state.goals.map((g) => {
    const pct = Math.min(100, Math.round((g.saved / g.target) * 100));
    return `<article class="card"><h3>${g.name}</h3><p><strong>${money(g.saved, state.currency)}</strong> saved of ${money(g.target, state.currency)} (${pct}%).</p><div class="progress"><span style="width:${pct}%"></span></div><div class="controls"><button class="button" data-goal="${g.id}" data-amount="10000">Add ${money(10000, state.currency)}</button><button class="button secondary" data-goal="${g.id}" data-amount="50000">Add ${money(50000, state.currency)}</button></div></article>`;
  }).join('')}
  </section>
  <h2>Bills</h2>
  <article class="card"><table><thead><tr><th>Bill</th><th>Due</th><th>Amount</th><th>Status</th><th></th></tr></thead>
  <tbody>${state.bills.map((b) => `<tr><td>${b.name}</td><td>${b.due}</td><td>${money(b.amount, state.currency)}</td><td>${b.paid ? '<span class="pos">Paid</span>' : '<span class="neg">Due</span>'}</td><td><button class="button ghost" data-bill="${b.id}">${b.paid ? 'Mark due' : 'Mark paid'}</button></td></tr>`).join('')}</tbody></table></article>`;
}

export function guideView() {
  return `
  <h1>How to run the month</h1>
  <p class="lede">A simple routine for a household that wants the plan to stay honest.</p>
  <section class="grid-3">
    <article class="card"><h3>1. Record on the day</h3><p>Add each income and expense the day it happens. Small cash spending is where most plans drift.</p><a href="#/transactions">Open transactions</a></article>
    <article class="card"><h3>2. Watch two budgets</h3><p>Food and transport move fastest in most homes. Check their bars twice a week and adjust early.</p><a href="#/budgets">Open budgets</a></article>
    <article class="card"><h3>3. Pay future bills first</h3><p>When income lands, cover bills due before the next income, then add to the nearest goal.</p><a href="#/goals">Open goals and bills</a></article>
  </section>
  <article class="note"><h3>Reading the savings rate</h3><p>The savings rate is income minus spending, divided by income. A negative month is not a failure to hide: it is a signal to lower a flexible budget or move a bill date before the next income arrives.</p></article>`;
}
