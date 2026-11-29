// Router, saved state and controls for the budget planner.
import { seedState } from './data.js';
import { budgetsView, dashboardView, goalsView, guideView, transactionsView } from './views.js';

const app = document.querySelector('#app');
const currencySelect = document.querySelector('#currencySelect');
let state = seedState();
try {
  const saved = localStorage.getItem('homeledger-state');
  if (saved) state = JSON.parse(saved);
} catch { /* in-memory state still works */ }
let txFilter = 'All';
currencySelect.value = state.currency;
currencySelect.addEventListener('change', () => { state.currency = currencySelect.value; save(); render(); });

function save() {
  try { localStorage.setItem('homeledger-state', JSON.stringify(state)); } catch { /* ignore */ }
}
function markNav(route) {
  document.querySelectorAll('.nav a').forEach((a) => a.classList.toggle('active', a.getAttribute('href') === `#/${route}`));
}
function render() {
  const route = (location.hash.replace('#/', '') || 'dashboard').split('?')[0];
  markNav(route);
  if (route === 'transactions') {
    app.innerHTML = transactionsView(state, txFilter);
    document.querySelector('#txFilter').addEventListener('change', (e) => { txFilter = e.target.value; render(); });
    document.querySelector('#txForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const data = new FormData(e.target);
      const amount = Number(data.get('amount'));
      if (!amount) return;
      state.transactions.push({ id: Date.now(), date: String(data.get('date')), label: String(data.get('label')), category: String(data.get('category')), amount });
      state.transactions.sort((a, b) => a.date.localeCompare(b.date));
      save(); render();
    });
    document.querySelectorAll('[data-delete]').forEach((b) => b.addEventListener('click', () => {
      state.transactions = state.transactions.filter((t) => t.id !== Number(b.dataset.delete));
      save(); render();
    }));
  } else if (route === 'budgets') {
    app.innerHTML = budgetsView(state);
    document.querySelectorAll('[data-budget]').forEach((input) => input.addEventListener('input', () => {
      state.budgets[input.dataset.budget] = Number(input.value);
      save(); render();
    }));
  } else if (route === 'goals') {
    app.innerHTML = goalsView(state);
    document.querySelectorAll('[data-goal]').forEach((b) => b.addEventListener('click', () => {
      const goal = state.goals.find((g) => g.id === Number(b.dataset.goal));
      goal.saved = Math.min(goal.target, goal.saved + Number(b.dataset.amount));
      save(); render();
    }));
    document.querySelectorAll('[data-bill]').forEach((b) => b.addEventListener('click', () => {
      const bill = state.bills.find((x) => x.id === Number(b.dataset.bill));
      bill.paid = !bill.paid;
      save(); render();
    }));
  } else if (route === 'guide') {
    app.innerHTML = guideView();
  } else {
    app.innerHTML = dashboardView(state);
  }
}
window.addEventListener('hashchange', render);
render();
