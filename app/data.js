// Starting household data and the money helpers shared by every view.
export const CATEGORIES = ['Housing', 'Food', 'Transport', 'Utilities', 'School', 'Health', 'Fun', 'Savings'];

export function seedState() {
  return {
    currency: 'NGN',
    transactions: [
      { id: 1, date: '2026-11-02', label: 'Monthly salary', category: 'Income', amount: 450000 },
      { id: 2, date: '2026-11-03', label: 'Rent share', category: 'Housing', amount: -180000 },
      { id: 3, date: '2026-11-05', label: 'Market food run', category: 'Food', amount: -62000 },
      { id: 4, date: '2026-11-07', label: 'Fuel and rides', category: 'Transport', amount: -28000 },
      { id: 5, date: '2026-11-09', label: 'Electricity token', category: 'Utilities', amount: -24000 },
      { id: 6, date: '2026-11-11', label: 'School supplies', category: 'School', amount: -31000 },
      { id: 7, date: '2026-11-14', label: 'Pharmacy', category: 'Health', amount: -12000 },
      { id: 8, date: '2026-11-16', label: 'Freelance payment', category: 'Income', amount: 85000 },
      { id: 9, date: '2026-11-18', label: 'Groceries top-up', category: 'Food', amount: -38000 },
      { id: 10, date: '2026-11-20', label: 'Movie night', category: 'Fun', amount: -15000 },
      { id: 11, date: '2026-11-22', label: 'Emergency fund transfer', category: 'Savings', amount: -60000 }
    ],
    budgets: { Housing: 190000, Food: 120000, Transport: 45000, Utilities: 40000, School: 40000, Health: 25000, Fun: 25000, Savings: 60000 },
    goals: [
      { id: 1, name: 'Emergency fund', target: 600000, saved: 245000 },
      { id: 2, name: 'School fees term', target: 350000, saved: 120000 },
      { id: 3, name: 'New laptop', target: 280000, saved: 64000 }
    ],
    bills: [
      { id: 1, name: 'Internet', due: '2026-11-28', amount: 18000, paid: false },
      { id: 2, name: 'Water', due: '2026-11-30', amount: 9000, paid: false },
      { id: 3, name: 'Phone plan', due: '2026-12-02', amount: 12000, paid: true }
    ]
  };
}

export function money(amount, currency) {
  const sign = amount < 0 ? '-' : '';
  return `${sign}${currency} ${Math.abs(amount).toLocaleString('en-US')}`;
}

export function totals(state) {
  const income = state.transactions.filter((t) => t.amount > 0).reduce((s, t) => s + t.amount, 0);
  const spending = -state.transactions.filter((t) => t.amount < 0).reduce((s, t) => s + t.amount, 0);
  return { income, spending, left: income - spending, savingsRate: income ? Math.max(0, ((income - spending) / income) * 100) : 0 };
}

export function spentByCategory(state) {
  const out = {};
  for (const t of state.transactions) {
    if (t.amount < 0) out[t.category] = (out[t.category] || 0) - t.amount;
  }
  return out;
}
