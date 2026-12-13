/**
 * MarketAuto CRM - Lightweight Canvas Data Visualizations
 * Zero external dependencies; adapts automatically to Light and Dark mode.
 */

function getChartTheme() {
  const styles = getComputedStyle(document.documentElement);
  return {
    text: styles.getPropertyValue("--text").trim() || "#18181b",
    muted: styles.getPropertyValue("--text-muted").trim() || "#64748b",
    border: styles.getPropertyValue("--border").trim() || "#ece2e2",
    primary: styles.getPropertyValue("--primary").trim() || "#dc2626",
    surface: styles.getPropertyValue("--surface").trim() || "#ffffff"
  };
}

function setupCanvas(canvas, height = 240) {
  if (!canvas) return null;
  const parentWidth = canvas.parentElement ? canvas.parentElement.clientWidth : 500;
  const width = Math.max(parentWidth || 500, 280);
  const dpr = window.devicePixelRatio || 1;
  canvas.width = width * dpr;
  canvas.height = height * dpr;
  canvas.style.width = `${width}px`;
  canvas.style.height = `${height}px`;
  const ctx = canvas.getContext("2d");
  ctx.scale(dpr, dpr);
  ctx.clearRect(0, 0, width, height);
  return { ctx, width, height };
}

function drawEmptyState(ctx, width, height, message) {
  const theme = getChartTheme();
  ctx.fillStyle = theme.muted;
  ctx.font = "500 13px Inter, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(message, width / 2, height / 2);
}

/**
 * Dual Line Chart (e.g., Open Rate vs Click Rate)
 */
function drawDualLineChart(canvas, labels, seriesA, seriesB, labelA = "Open Rate %", labelB = "Click Rate %") {
  const setup = setupCanvas(canvas, 240);
  if (!setup) return;
  const { ctx, width, height } = setup;
  const theme = getChartTheme();

  if (!labels.length) {
    drawEmptyState(ctx, width, height, "No campaign metrics yet");
    return;
  }

  const pad = { top: 30, right: 20, bottom: 38, left: 42 };
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;
  const maxVal = Math.max(60, ...seriesA, ...seriesB, 10);

  // Legend
  ctx.font = "600 11px Inter, sans-serif";
  ctx.textAlign = "left";
  ctx.fillStyle = theme.primary;
  ctx.fillRect(pad.left, 8, 12, 4);
  ctx.fillStyle = theme.text;
  ctx.fillText(labelA, pad.left + 18, 14);

  ctx.fillStyle = "#2563eb";
  ctx.fillRect(pad.left + 120, 8, 12, 4);
  ctx.fillStyle = theme.text;
  ctx.fillText(labelB, pad.left + 138, 14);

  // Gridlines
  ctx.strokeStyle = theme.border;
  ctx.lineWidth = 1;
  ctx.fillStyle = theme.muted;
  ctx.font = "500 11px Inter, sans-serif";
  ctx.textAlign = "right";
  for (let i = 0; i <= 4; i++) {
    const val = Math.round((maxVal / 4) * i);
    const y = pad.top + plotH - (plotH * i) / 4;
    ctx.beginPath();
    ctx.moveTo(pad.left, y);
    ctx.lineTo(width - pad.right, y);
    ctx.stroke();
    ctx.fillText(`${val}%`, pad.left - 8, y + 4);
  }

  const xStep = labels.length > 1 ? plotW / (labels.length - 1) : plotW / 2;
  const getX = (idx) => (labels.length > 1 ? pad.left + idx * xStep : pad.left + plotW / 2);
  const getY = (val) => pad.top + plotH - (val / maxVal) * plotH;

  // X Labels
  ctx.textAlign = "center";
  ctx.fillStyle = theme.muted;
  labels.forEach((lbl, i) => {
    const shortLbl = lbl.length > 11 ? lbl.slice(0, 10) + "…" : lbl;
    ctx.fillText(shortLbl, getX(i), height - 12);
  });

  function plotSeries(values, color, fillAlpha) {
    if (values.length > 1) {
      ctx.beginPath();
      values.forEach((v, i) => {
        const x = getX(i);
        const y = getY(v);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.lineTo(getX(values.length - 1), pad.top + plotH);
      ctx.lineTo(getX(0), pad.top + plotH);
      ctx.closePath();
      ctx.fillStyle = fillAlpha;
      ctx.fill();
    }

    ctx.beginPath();
    ctx.strokeStyle = color;
    ctx.lineWidth = 2.5;
    values.forEach((v, i) => {
      const x = getX(i);
      const y = getY(v);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.stroke();

    values.forEach((v, i) => {
      const x = getX(i);
      const y = getY(v);
      ctx.beginPath();
      ctx.arc(x, y, 4, 0, Math.PI * 2);
      ctx.fillStyle = theme.surface;
      ctx.fill();
      ctx.lineWidth = 2.2;
      ctx.strokeStyle = color;
      ctx.stroke();
    });
  }

  plotSeries(seriesA, theme.primary, "rgba(220, 38, 38, 0.12)");
  plotSeries(seriesB, "#2563eb", "rgba(37, 99, 235, 0.08)");
}

/**
 * Single Bar Chart (e.g., Subscriber Growth)
 */
function drawBarChart(canvas, labels, values, barColor = "#dc2626", suffix = "") {
  const setup = setupCanvas(canvas, 240);
  if (!setup) return;
  const { ctx, width, height } = setup;
  const theme = getChartTheme();

  if (!labels.length) {
    drawEmptyState(ctx, width, height, "No data available");
    return;
  }

  const pad = { top: 22, right: 16, bottom: 36, left: 42 };
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;
  const maxVal = Math.max(...values, 5);

  ctx.strokeStyle = theme.border;
  ctx.lineWidth = 1;
  ctx.fillStyle = theme.muted;
  ctx.font = "500 11px Inter, sans-serif";
  ctx.textAlign = "right";

  for (let i = 0; i <= 4; i++) {
    const val = Math.round((maxVal / 4) * i);
    const y = pad.top + plotH - (plotH * i) / 4;
    ctx.beginPath();
    ctx.moveTo(pad.left, y);
    ctx.lineTo(width - pad.right, y);
    ctx.stroke();
    ctx.fillText(`${val}${suffix}`, pad.left - 8, y + 4);
  }

  const slotW = plotW / labels.length;
  const barW = Math.min(38, slotW * 0.56);

  labels.forEach((lbl, i) => {
    const val = values[i] || 0;
    const barH = (val / maxVal) * plotH;
    const x = pad.left + i * slotW + (slotW - barW) / 2;
    const y = pad.top + plotH - barH;

    ctx.fillStyle = barColor;
    ctx.beginPath();
    if (ctx.roundRect) {
      ctx.roundRect(x, y, barW, Math.max(barH, 2), [6, 6, 0, 0]);
    } else {
      ctx.rect(x, y, barW, Math.max(barH, 2));
    }
    ctx.fill();

    ctx.fillStyle = theme.text;
    ctx.font = "600 11px Inter, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(`${val}${suffix}`, x + barW / 2, y - 6);

    ctx.fillStyle = theme.muted;
    ctx.font = "500 11px Inter, sans-serif";
    const shortLbl = lbl.length > 10 ? lbl.slice(0, 9) + "…" : lbl;
    ctx.fillText(shortLbl, x + barW / 2, height - 12);
  });
}

/**
 * Grouped Bar Chart (e.g., Spend vs Revenue or Open vs Click)
 */
function drawGroupedBarChart(canvas, labels, seriesA, seriesB, labelA, labelB, prefix = "") {
  const setup = setupCanvas(canvas, 245);
  if (!setup) return;
  const { ctx, width, height } = setup;
  const theme = getChartTheme();

  if (!labels.length) {
    drawEmptyState(ctx, width, height, "No campaign data to compare");
    return;
  }

  const pad = { top: 32, right: 18, bottom: 38, left: 52 };
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;
  const maxVal = Math.max(...seriesA, ...seriesB, 10);

  // Legend
  ctx.font = "600 11px Inter, sans-serif";
  ctx.textAlign = "left";
  ctx.fillStyle = theme.primary;
  ctx.fillRect(pad.left, 8, 10, 10);
  ctx.fillStyle = theme.text;
  ctx.fillText(labelA, pad.left + 16, 17);

  ctx.fillStyle = "#16a34a";
  ctx.fillRect(pad.left + 125, 8, 10, 10);
  ctx.fillStyle = theme.text;
  ctx.fillText(labelB, pad.left + 141, 17);

  ctx.strokeStyle = theme.border;
  ctx.fillStyle = theme.muted;
  ctx.font = "500 11px Inter, sans-serif";
  ctx.textAlign = "right";
  for (let i = 0; i <= 4; i++) {
    const val = Math.round((maxVal / 4) * i);
    const y = pad.top + plotH - (plotH * i) / 4;
    ctx.beginPath();
    ctx.moveTo(pad.left, y);
    ctx.lineTo(width - pad.right, y);
    ctx.stroke();
    ctx.fillText(`${prefix}${val}`, pad.left - 8, y + 4);
  }

  const slotW = plotW / labels.length;
  const barW = Math.min(22, slotW * 0.28);

  labels.forEach((lbl, i) => {
    const center = pad.left + i * slotW + slotW / 2;
    const hA = ((seriesA[i] || 0) / maxVal) * plotH;
    const hB = ((seriesB[i] || 0) / maxVal) * plotH;

    ctx.fillStyle = theme.primary;
    ctx.fillRect(center - barW - 2, pad.top + plotH - hA, barW, Math.max(hA, 2));

    ctx.fillStyle = "#16a34a";
    ctx.fillRect(center + 2, pad.top + plotH - hB, barW, Math.max(hB, 2));

    ctx.fillStyle = theme.muted;
    ctx.textAlign = "center";
    const shortLbl = lbl.length > 10 ? lbl.slice(0, 9) + "…" : lbl;
    ctx.fillText(shortLbl, center, height - 12);
  });
}

/**
 * Donut Chart (Delivery & Engagement Breakdown)
 */
function drawDonutChart(canvas, segments) {
  const setup = setupCanvas(canvas, 250);
  if (!setup) return;
  const { ctx, width, height } = setup;
  const theme = getChartTheme();

  const total = segments.reduce((acc, s) => acc + s.value, 0);
  if (!total) {
    drawEmptyState(ctx, width, height, "Send or launch a campaign to see delivery stats");
    return;
  }

  const radius = Math.min(width * 0.28, height * 0.36);
  const cx = width * 0.32;
  const cy = height * 0.52;
  let startAngle = -Math.PI / 2;

  segments.forEach((seg) => {
    const slice = (seg.value / total) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, radius, startAngle, startAngle + slice);
    ctx.closePath();
    ctx.fillStyle = seg.color;
    ctx.fill();
    startAngle += slice;
  });

  // Inner cutout
  ctx.beginPath();
  ctx.arc(cx, cy, radius * 0.58, 0, Math.PI * 2);
  ctx.fillStyle = theme.surface;
  ctx.fill();

  ctx.fillStyle = theme.text;
  ctx.font = "800 15px Plus Jakarta Sans, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(`${total.toLocaleString()}`, cx, cy + 2);
  ctx.fillStyle = theme.muted;
  ctx.font = "500 11px Inter, sans-serif";
  ctx.fillText("Total Sent", cx, cy + 17);

  // Legend on right
  const legendX = cx + radius + 28;
  let legendY = cy - (segments.length * 24) / 2 + 8;
  ctx.textAlign = "left";
  segments.forEach((seg) => {
    ctx.fillStyle = seg.color;
    ctx.fillRect(legendX, legendY - 9, 10, 10);
    ctx.fillStyle = theme.text;
    ctx.font = "600 12px Inter, sans-serif";
    const pct = Math.round((seg.value / total) * 100);
    ctx.fillText(`${seg.label} (${pct}%)`, legendX + 18, legendY);
    legendY += 26;
  });
}
