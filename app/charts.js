// Small canvas charts, drawn with the browser's own 2D canvas — no library.
// A donut shows where the money went; grouped bars compare income and
// spending month by month. Colours come from the category list in data.js.

import { categoryById } from './data.js';

function fitCanvas(canvas) {
  const ratio = window.devicePixelRatio || 1;
  const box = canvas.getBoundingClientRect();
  const width = Math.max(1, Math.round(box.width * ratio));
  const height = Math.max(1, Math.round(box.height * ratio));
  if (canvas.width !== width || canvas.height !== height) {
    canvas.width = width;
    canvas.height = height;
  }
  const ctx = canvas.getContext('2d');
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  return { ctx, width: box.width, height: box.height };
}

function moneyShort(amount) {
  if (amount >= 1000) return '$' + (amount / 1000).toFixed(1) + 'k';
  return '$' + Math.round(amount);
}

export function drawDonut(canvas, slices) {
  const { ctx, width, height } = fitCanvas(canvas);
  ctx.clearRect(0, 0, width, height);
  const total = slices.reduce((sum, s) => sum + s.value, 0);
  if (total <= 0) {
    ctx.fillStyle = '#6b7280';
    ctx.font = '14px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('No spending yet', width / 2, height / 2);
    return;
  }
  const cx = width / 2;
  const cy = height / 2;
  const outer = Math.min(width, height) / 2 - 8;
  const inner = outer * 0.62;
  let angle = -Math.PI / 2;
  for (const slice of slices) {
    const sweep = (slice.value / total) * Math.PI * 2;
    ctx.beginPath();
    ctx.arc(cx, cy, outer, angle, angle + sweep);
    ctx.arc(cx, cy, inner, angle + sweep, angle, true);
    ctx.closePath();
    ctx.fillStyle = categoryById(slice.category).color;
    ctx.fill();
    angle += sweep;
  }
  ctx.fillStyle = '#1f2937';
  ctx.font = '700 20px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(moneyShort(total), cx, cy - 2);
  ctx.fillStyle = '#6b7280';
  ctx.font = '12px system-ui, sans-serif';
  ctx.fillText('spent in November', cx, cy + 16);
}

export function drawTrendBars(canvas, months) {
  const { ctx, width, height } = fitCanvas(canvas);
  ctx.clearRect(0, 0, width, height);
  const padLeft = 44;
  const padBottom = 26;
  const padTop = 12;
  const plotW = width - padLeft - 8;
  const plotH = height - padTop - padBottom;
  const max = Math.max(...months.flatMap((m) => [m.income, m.spending]), 1);
  const groupW = plotW / months.length;
  const barW = Math.min(26, (groupW - 18) / 2);

  ctx.strokeStyle = '#d1d5db';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(padLeft, padTop);
  ctx.lineTo(padLeft, padTop + plotH);
  ctx.lineTo(width - 8, padTop + plotH);
  ctx.stroke();

  ctx.fillStyle = '#6b7280';
  ctx.font = '11px system-ui, sans-serif';
  ctx.textAlign = 'right';
  for (let i = 0; i <= 4; i++) {
    const value = (max / 4) * i;
    const y = padTop + plotH - (value / max) * plotH;
    ctx.fillText(moneyShort(value), padLeft - 6, y + 4);
    ctx.strokeStyle = '#eef2f0';
    ctx.beginPath();
    ctx.moveTo(padLeft, y);
    ctx.lineTo(width - 8, y);
    ctx.stroke();
  }

  months.forEach((m, i) => {
    const gx = padLeft + i * groupW + (groupW - barW * 2 - 6) / 2;
    const incomeH = (m.income / max) * plotH;
    const spendH = (m.spending / max) * plotH;
    ctx.fillStyle = '#2f6b4f';
    ctx.fillRect(gx, padTop + plotH - incomeH, barW, incomeH);
    ctx.fillStyle = '#c65b4e';
    ctx.fillRect(gx + barW + 6, padTop + plotH - spendH, barW, spendH);
    ctx.fillStyle = '#374151';
    ctx.font = '12px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(m.month, gx + barW + 3, height - 8);
  });

  // Legend, drawn at the top right of the plot.
  ctx.textAlign = 'left';
  ctx.font = '12px system-ui, sans-serif';
  ctx.fillStyle = '#2f6b4f';
  ctx.fillRect(width - 150, 2, 10, 10);
  ctx.fillStyle = '#374151';
  ctx.fillText('Income', width - 136, 11);
  ctx.fillStyle = '#c65b4e';
  ctx.fillRect(width - 78, 2, 10, 10);
  ctx.fillStyle = '#374151';
  ctx.fillText('Spending', width - 64, 11);
}
