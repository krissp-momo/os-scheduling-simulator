/* ============================================================
   ui.js  –  Render results table, Gantt chart, and stats
============================================================ */

'use strict';

// Process color palette (matches CSS :root)
const PROC_COLORS = [
    '#6c63ff', '#00d4ff', '#ff6b9d', '#00e5a0',
    '#ff9f43', '#a78bfa', '#f59e0b', '#ec4899',
    '#14b8a6', '#f97316'
];

// Map process id → color index (persist across renders)
let colorMap = {};

function getColor(id) {
    if (colorMap[id] === undefined) {
        const idx = Object.keys(colorMap).length % PROC_COLORS.length;
        colorMap[id] = idx;
    }
    return PROC_COLORS[colorMap[id]];
}

function hexToRgba(hex, alpha) {
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    return `rgba(${r},${g},${b},${alpha})`;
}

/* ─── Process label badge ──────────────────────────────────── */
function procLabel(name, id) {
    const color = getColor(id);
    return `<span class="proc-label" style="background:${hexToRgba(color, 0.18)};color:${color};">${name}</span>`;
}

/* ─── Stats strip ──────────────────────────────────────────── */
function renderStats(results, algoLabel) {
    const n = results.length;
    const avgTAT = (results.reduce((s, r) => s + r.tat, 0) / n).toFixed(2);
    const avgWT = (results.reduce((s, r) => s + r.wt, 0) / n).toFixed(2);
    const totalBurst = results.reduce((s, r) => s + r.burst, 0);
    const span = Math.max(...results.map(r => r.completion)) - Math.min(...results.map(r => r.arrival));
    const cpuUtil = ((totalBurst / span) * 100).toFixed(1);

    document.getElementById('algoTag').textContent = algoLabel;

    document.getElementById('statsStrip').innerHTML = `
    <div class="stat-box">
      <span class="stat-label">Processes</span>
      <span class="stat-value purple">${n}</span>
    </div>
    <div class="stat-box">
      <span class="stat-label">Avg Turnaround</span>
      <span class="stat-value green">${avgTAT}</span>
    </div>
    <div class="stat-box">
      <span class="stat-label">Avg Waiting</span>
      <span class="stat-value blue">${avgWT}</span>
    </div>
    <div class="stat-box">
      <span class="stat-label">CPU Utilization</span>
      <span class="stat-value orange">${cpuUtil}%</span>
    </div>
  `;
}

/* ─── Gantt Chart ──────────────────────────────────────────── */
function renderGantt(gantt) {
    const totalTime = gantt[gantt.length - 1].end;
    const ganttEl = document.getElementById('ganttChart');
    const timelineEl = document.getElementById('ganttTimeline');

    // Merge consecutive idle/same blocks for cleaner view
    const merged = [];
    for (const block of gantt) {
        const prev = merged[merged.length - 1];
        if (prev && prev.id === block.id && prev.id !== undefined) {
            prev.end = block.end;
        } else {
            merged.push({ ...block });
        }
    }

    // Render gantt blocks
    ganttEl.innerHTML = merged.map(block => {
        const duration = block.end - block.start;
        const widthPct = (duration / totalTime) * 100;
        const minPx = Math.max(widthPct, 3); // at least 3% wide for label visibility

        if (block.name === 'Idle') {
            return `<div class="gantt-block idle" style="flex:${duration};" title="Idle [${block.start}–${block.end}]">
                <span>${duration > 1 ? 'Idle' : ''}</span>
              </div>`;
        }
        const color = getColor(block.id);
        return `<div class="gantt-block" 
                 style="flex:${duration}; background:linear-gradient(135deg,${hexToRgba(color, 0.85)},${hexToRgba(color, 0.65)});"
                 title="${block.name} [${block.start}–${block.end}] (${duration} units)">
              <span>${block.name}</span>
            </div>`;
    }).join('');

    // Render timeline ticks
    // Collect unique time marks
    const ticks = new Set();
    merged.forEach(b => { ticks.add(b.start); ticks.add(b.end); });
    const tickArr = [...ticks].sort((a, b) => a - b);

    // Position ticks as % of total
    timelineEl.style.position = 'relative';
    timelineEl.style.height = '20px';
    timelineEl.innerHTML = tickArr.map(t => {
        const pct = (t / totalTime) * 100;
        return `<span class="gantt-tick" style="left:${pct}%;">${t}</span>`;
    }).join('');
}

/* ─── Output Table ─────────────────────────────────────────── */
function renderTable(results, showPriority) {
    const pHeader = document.getElementById('priorityOutHeader');
    pHeader.style.display = showPriority ? 'table-cell' : 'none';

    const sorted = [...results].sort((a, b) => a.id - b.id);
    const n = sorted.length;
    const avgTAT = (sorted.reduce((s, r) => s + r.tat, 0) / n).toFixed(2);
    const avgWT = (sorted.reduce((s, r) => s + r.wt, 0) / n).toFixed(2);

    document.getElementById('outBody').innerHTML = sorted.map(r => {
        const color = getColor(r.id);
        const priorityCell = showPriority ? `<td>${r.priority}</td>` : '';
        return `<tr>
      <td>${procLabel(r.name, r.id)}</td>
      <td>${r.arrival}</td>
      <td>${r.burst}</td>
      ${priorityCell}
      <td style="color:${color};font-weight:700;">${r.completion}</td>
      <td>${r.tat}</td>
      <td>${r.wt}</td>
    </tr>`;
    }).join('');

    const priorityAvgCell = showPriority ? '<td>—</td>' : '';
    document.getElementById('outFoot').innerHTML = `
    <tr>
      <td colspan="${showPriority ? 4 : 3}" class="avg-label" style="text-align:right;padding-right:1rem;">Average</td>
      ${priorityAvgCell}
      <td class="avg-label">—</td>
      <td class="avg-val">${avgTAT}</td>
      <td class="avg-val">${avgWT}</td>
    </tr>
  `;
}

/* ─── Master render ─────────────────────────────────────────── */
function renderResults(algo, algoLabel, simulationResult, showPriority) {
    colorMap = {}; // reset so same process always gets same color
    simulationResult.results.forEach(r => getColor(r.id)); // pre-assign colors in original order

    renderStats(simulationResult.results, algoLabel);
    renderGantt(simulationResult.gantt);
    renderTable(simulationResult.results, showPriority);

    const section = document.getElementById('resultSection');
    section.style.display = 'block';
    section.scrollIntoView({ behavior: 'smooth', block: 'start' });
}
