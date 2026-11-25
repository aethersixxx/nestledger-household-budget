// Hand-rolled SVG charts: no chart library, so the first load stays tiny.

import { esc } from './ui.js';

// Vertical bars for one value series over labels (months).
export function bars(values, labels, { height = 150, unit = '' } = {}) {
  const w = 560, pad = 28;
  const max = Math.max(...values.map((v) => Math.abs(v)), 1);
  const slot = (w - pad * 2) / values.length;
  const barW = Math.min(46, slot * 0.6);
  const rows = values
    .map((v, i) => {
      const h = Math.max(2, (Math.abs(v) / max) * (height - 46));
      const x = pad + slot * i + (slot - barW) / 2;
      const y = height - 26 - h;
      const neg = v < 0;
      return `<g>
        <rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${barW.toFixed(1)}" height="${h.toFixed(1)}" rx="4" class="chart-bar${neg ? ' neg' : ''}"><title>${esc(labels[i])}: ${unit}${Math.abs(v).toFixed(0)}</title></rect>
        <text x="${(x + barW / 2).toFixed(1)}" y="${height - 8}" class="chart-x">${esc(labels[i])}</text>
        <text x="${(x + barW / 2).toFixed(1)}" y="${(y - 5).toFixed(1)}" class="chart-y">${unit}${Math.abs(v).toFixed(0)}</text>
      </g>`;
    })
    .join('');
  return `<svg viewBox="0 0 ${w} ${height}" class="chart" role="img" aria-label="Bar chart">${rows}</svg>`;
}

// Grouped bars: two series (income vs spending) side by side per month.
export function groupedBars(a, b, labels, { height = 170 } = {}) {
  const w = 560, pad = 28;
  const max = Math.max(...a, ...b, 1);
  const slot = (w - pad * 2) / labels.length;
  const bw = Math.min(22, slot * 0.3);
  const rows = labels
    .map((label, i) => {
      const cx = pad + slot * i + slot / 2;
      const ha = (a[i] / max) * (height - 56);
      const hb = (b[i] / max) * (height - 56);
      const base = height - 28;
      return `<g>
        <rect x="${(cx - bw - 2).toFixed(1)}" y="${(base - ha).toFixed(1)}" width="${bw.toFixed(1)}" height="${Math.max(2, ha).toFixed(1)}" rx="3" class="chart-a"><title>Income ${label}: ${a[i].toFixed(0)}</title></rect>
        <rect x="${(cx + 2).toFixed(1)}" y="${(base - hb).toFixed(1)}" width="${bw.toFixed(1)}" height="${Math.max(2, hb).toFixed(1)}" rx="3" class="chart-b"><title>Spending ${label}: ${b[i].toFixed(0)}</title></rect>
        <text x="${cx.toFixed(1)}" y="${height - 10}" class="chart-x">${esc(label)}</text>
      </g>`;
    })
    .join('');
  return `<svg viewBox="0 0 ${w} ${height}" class="chart" role="img" aria-label="Income versus spending">${rows}
    <g class="legend"><rect x="${pad}" y="4" width="10" height="10" rx="2" class="sw-a"></rect><text x="${pad + 15}" y="13">Income</text>
    <rect x="${pad + 80}" y="4" width="10" height="10" rx="2" class="sw-b"></rect><text x="${pad + 95}" y="13">Spending</text></g>
  </svg>`;
}

// Donut of spending by category, with a legend row built beside it.
export function donut(parts, total, centerLabel) {
  const r = 60, c = 2 * Math.PI * r;
  let acc = 0;
  const segs = parts
    .map((p) => {
      const frac = total > 0 ? p.value / total : 0;
      const dash = `${(frac * c).toFixed(1)} ${(c - frac * c).toFixed(1)}`;
      const off = (-acc * c).toFixed(1);
      acc += frac;
      return `<circle cx="80" cy="80" r="${r}" fill="none" stroke="${p.color}" stroke-width="26"
        stroke-dasharray="${dash}" stroke-dashoffset="${off}" transform="rotate(-90 80 80)"><title>${esc(p.name)}: ${p.value.toFixed(0)}</title></circle>`;
    })
    .join('');
  const legend = parts
    .map((p) => `<li><span class="dot" style="background:${p.color}"></span>${esc(p.name)} <strong>${Math.round(total > 0 ? (p.value / total) * 100 : 0)}%</strong></li>`)
    .join('');
  return `<div class="donut-wrap">
    <svg viewBox="0 0 160 160" class="donut" role="img" aria-label="Spending by category">
      ${segs}
      <text x="80" y="76" text-anchor="middle" class="donut-big">${centerLabel}</text>
      <text x="80" y="94" text-anchor="middle" class="donut-small">this month</text>
    </svg>
    <ul class="legend-list">${legend}</ul>
  </div>`;
}

// Sparkline-style trend of the savings balance across months.
export function trend(values, labels) {
  const w = 560, h = 120, pad = 30;
  const min = Math.min(...values), max = Math.max(...values);
  const span = max - min || 1;
  const pts = values.map((v, i) => [
    pad + (i * (w - pad * 2)) / Math.max(1, values.length - 1),
    h - 24 - ((v - min) / span) * (h - 48),
  ]);
  const path = pts.map((p, i) => `${i === 0 ? 'M' : 'L'}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' ');
  const dots = pts.map((p, i) => `<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="3" class="chart-a"><title>${esc(labels[i])}: ${values[i].toFixed(0)}</title></circle>`).join('');
  const base = h - 12;
  const axis = labels.map((l, i) => `<text x="${(pad + (i * (w - pad * 2)) / Math.max(1, labels.length - 1)).toFixed(1)}" y="${base}" class="chart-x">${esc(l)}</text>`).join('');
  return `<svg viewBox="0 0 ${w} ${h}" class="chart" role="img" aria-label="Balance trend"><path d="${path}" class="chart-line"></path>${dots}${axis}</svg>`;
}
