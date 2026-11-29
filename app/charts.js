// SVG spending chart and category bars for the budget views.
import { money } from './data.js';

export function spendingChart(state) {
  const days = {};
  for (const t of state.transactions) {
    if (t.amount < 0) days[t.date] = (days[t.date] || 0) - t.amount;
  }
  const entries = Object.entries(days).sort((a, b) => a[0].localeCompare(b[0]));
  const width = 640;
  const height = 240;
  const pad = 38;
  const max = Math.max(...entries.map((e) => e[1]), 1);
  const barW = (width - pad * 2) / Math.max(entries.length, 1);
  const bars = entries.map(([date, value], i) => {
    const h = ((value / max) * (height - pad * 2)).toFixed(1);
    const x = (pad + i * barW + 4).toFixed(1);
    const y = (height - pad - h).toFixed(1);
    return `<rect x="${x}" y="${y}" width="${Math.max(8, barW - 8).toFixed(1)}" height="${h}" rx="4" fill="#16825d"><title>${date}: ${money(value, state.currency)}</title></rect><text x="${(pad + i * barW + barW / 2).toFixed(1)}" y="${height - 12}" text-anchor="middle" font-size="11" fill="#667085">${date.slice(5)}</text>`;
  }).join('');
  return `<svg class="chart" viewBox="0 0 ${width} ${height}" role="img" aria-label="Spending by day chart"><line x1="${pad}" y1="${height - pad}" x2="${width - pad}" y2="${height - pad}" stroke="#eadfc8"/>${bars}</svg>`;
}

export function categoryBars(state, spent) {
  const items = Object.entries(spent).sort((a, b) => b[1] - a[1]);
  const max = Math.max(...items.map((i) => i[1]), 1);
  const colors = ['#16825d', '#d97706', '#2563eb', '#c2410c', '#7c3aed', '#0f766e', '#be3455', '#475569'];
  return items.map(([name, value], i) => `<div class="bar-row"><span>${name}</span><span class="bar-track"><span class="bar-fill" style="display:block;width:${Math.max(2, (value / max) * 100).toFixed(1)}%;background:${colors[i % colors.length]}"></span></span><strong>${money(value, state.currency)}</strong></div>`).join('');
}
