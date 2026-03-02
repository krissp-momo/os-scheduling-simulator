/* ============================================================
   main.js  –  Event wiring & input management
============================================================ */

'use strict';

// ─── State ────────────────────────────────────────────────────
let selectedAlgo = 'fcfs';
let processCount = 0;

const ALGO_LABELS = {
    'fcfs': 'FCFS – First Come First Serve',
    'sjf': 'SJF – Shortest Job First',
    'srtn': 'SRTN – Shortest Remaining Time Next',
    'rr': 'RR – Round Robin',
    'priority-np': 'Priority (Non-Preemptive)',
    'priority-p': 'Priority (Preemptive)',
};

const NEEDS_PRIORITY = new Set(['priority-np', 'priority-p']);
const NEEDS_QUANTUM = new Set(['rr']);

// ─── DOM refs ────────────────────────────────────────────────
const inputBody = document.getElementById('inputBody');
const btnAddProcess = document.getElementById('btnAddProcess');
const btnClear = document.getElementById('btnClear');
const btnSample = document.getElementById('btnSample');
const btnRun = document.getElementById('btnRun');
const quantumBox = document.getElementById('quantumBox');
const quantumInput = document.getElementById('quantum');
const priorityHeader = document.getElementById('priorityHeader');
const resultSection = document.getElementById('resultSection');
const algoGrid = document.getElementById('algoGrid');

// ─── Process row factory ─────────────────────────────────────
function createProcessRow(arrival = 0, burst = 1, priority = 1) {
    processCount++;
    const id = processCount;
    const name = `P${id}`;

    // Pick a color for the label
    const PROC_COLORS = [
        '#6c63ff', '#00d4ff', '#ff6b9d', '#00e5a0',
        '#ff9f43', '#a78bfa', '#f59e0b', '#ec4899',
        '#14b8a6', '#f97316'
    ];
    const color = PROC_COLORS[(id - 1) % PROC_COLORS.length];

    function hexToRgba(hex, alpha) {
        const r = parseInt(hex.slice(1, 3), 16);
        const g = parseInt(hex.slice(3, 5), 16);
        const b = parseInt(hex.slice(5, 7), 16);
        return `rgba(${r},${g},${b},${alpha})`;
    }

    const tr = document.createElement('tr');
    tr.dataset.id = id;

    tr.innerHTML = `
    <td>
      <span class="proc-label" style="background:${hexToRgba(color, 0.18)};color:${color};">${name}</span>
    </td>
    <td><input type="number" class="cell-input at-input" value="${arrival}" min="0" step="1" aria-label="Arrival time for ${name}" /></td>
    <td><input type="number" class="cell-input bt-input" value="${burst}"  min="1" step="1" aria-label="Burst time for ${name}" /></td>
    <td class="priority-col" style="display:${NEEDS_PRIORITY.has(selectedAlgo) ? 'table-cell' : 'none'};">
      <input type="number" class="cell-input pri-input" value="${priority}" min="1" step="1" aria-label="Priority for ${name}" />
    </td>
    <td>
      <button class="btn-remove" title="Remove ${name}" aria-label="Remove ${name}">✕</button>
    </td>
  `;

    tr.querySelector('.btn-remove').addEventListener('click', () => {
        tr.remove();
        updateRemoveButtons();
    });

    return { tr, id, name };
}

function updateRemoveButtons() {
    const rows = inputBody.querySelectorAll('tr');
    rows.forEach(r => {
        r.querySelector('.btn-remove').disabled = rows.length <= 1;
    });
}

function addRow(arrival = 0, burst = 1, priority = 1) {
    const { tr } = createProcessRow(arrival, burst, priority);
    inputBody.appendChild(tr);
    updateRemoveButtons();
}

// ─── Priority column visibility toggle ───────────────────────
function togglePriorityCols(show) {
    priorityHeader.style.display = show ? 'table-cell' : 'none';
    inputBody.querySelectorAll('.priority-col').forEach(td => {
        td.style.display = show ? 'table-cell' : 'none';
    });
}

// ─── Algorithm button selection ──────────────────────────────
algoGrid.querySelectorAll('.algo-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        algoGrid.querySelectorAll('.algo-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        selectedAlgo = btn.dataset.algo;

        quantumBox.style.display = NEEDS_QUANTUM.has(selectedAlgo) ? 'flex' : 'none';
        togglePriorityCols(NEEDS_PRIORITY.has(selectedAlgo));

        // Hide results when algorithm changes
        resultSection.style.display = 'none';
    });
});

// ─── Add / Clear / Sample ────────────────────────────────────
btnAddProcess.addEventListener('click', () => addRow());

btnClear.addEventListener('click', () => {
    inputBody.innerHTML = '';
    processCount = 0;
    addRow();
    resultSection.style.display = 'none';
});

btnSample.addEventListener('click', () => {
    inputBody.innerHTML = '';
    processCount = 0;
    resultSection.style.display = 'none';

    const samples = [
        { arrival: 0, burst: 6, priority: 2 },
        { arrival: 1, burst: 4, priority: 1 },
        { arrival: 2, burst: 2, priority: 3 },
        { arrival: 3, burst: 8, priority: 2 },
        { arrival: 4, burst: 3, priority: 4 },
    ];
    samples.forEach(s => addRow(s.arrival, s.burst, s.priority));
});

// ─── Run Simulation ──────────────────────────────────────────
btnRun.addEventListener('click', () => {
    const rows = [...inputBody.querySelectorAll('tr')];

    if (rows.length === 0) {
        alert('Please add at least one process.');
        return;
    }

    const processes = rows.map((tr, idx) => {
        const id = parseInt(tr.dataset.id);
        const name = `P${id}`;
        const arrival = parseInt(tr.querySelector('.at-input').value) || 0;
        const burst = parseInt(tr.querySelector('.bt-input').value) || 1;
        const pEl = tr.querySelector('.pri-input');
        const priority = pEl ? (parseInt(pEl.value) || 1) : 1;

        if (burst < 1) {
            throw new Error(`${name}: Burst time must be ≥ 1`);
        }
        return { id, name, arrival, burst, priority };
    });

    const quantum = parseInt(quantumInput.value) || 2;

    try {
        const result = runScheduler(selectedAlgo, processes, quantum);
        renderResults(
            selectedAlgo,
            ALGO_LABELS[selectedAlgo],
            result,
            NEEDS_PRIORITY.has(selectedAlgo)
        );
    } catch (e) {
        alert('Simulation error: ' + e.message);
        console.error(e);
    }
});

// ─── Init ────────────────────────────────────────────────────
(function init() {
    // Load 4 default processes
    addRow(0, 6, 2);
    addRow(1, 4, 1);
    addRow(2, 2, 3);
    addRow(3, 8, 2);
})();
