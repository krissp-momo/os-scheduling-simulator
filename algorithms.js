/* ============================================================
   algorithms.js  –  CPU Scheduling Algorithm Implementations
   Algorithms: FCFS, SJF (non-preemptive), SRTN, Round Robin,
               Priority (non-preemptive), Priority (preemptive)
   Each function receives an array of process objects:
     { id, name, arrival, burst, priority? }
   Each function returns:
     { results: [...], gantt: [...] }
   results item: { id, name, arrival, burst, priority?, completion, tat, wt }
   gantt   item: { name, start, end }
============================================================ */

'use strict';

// ─── Deep clone helper ────────────────────────────────────────────────────────
function cloneProcesses(procs) {
    return procs.map(p => ({ ...p }));
}

// ─── Sort utility ─────────────────────────────────────────────────────────────
function sortBy(arr, key) {
    return [...arr].sort((a, b) => a[key] - b[key] || a.id - b.id);
}

// ─── Build results from completion map ───────────────────────────────────────
function buildResults(original, completionMap) {
    return original.map(p => {
        const ct = completionMap[p.id];
        const tat = ct - p.arrival;
        const wt = tat - p.burst;
        return { ...p, completion: ct, tat, wt };
    });
}

/* ============================================================
   1. FCFS – First Come First Serve (Non-Preemptive)
============================================================ */
function scheduleFCFS(processes) {
    const procs = sortBy(cloneProcesses(processes), 'arrival');
    const gantt = [];
    const completionMap = {};
    let time = 0;

    for (const p of procs) {
        if (time < p.arrival) {
            gantt.push({ name: 'Idle', start: time, end: p.arrival });
            time = p.arrival;
        }
        gantt.push({ name: p.name, start: time, end: time + p.burst, id: p.id });
        time += p.burst;
        completionMap[p.id] = time;
    }

    return { results: buildResults(processes, completionMap), gantt };
}

/* ============================================================
   2. SJF – Shortest Job First (Non-Preemptive)
============================================================ */
function scheduleSJF(processes) {
    const procs = cloneProcesses(processes);
    const gantt = [];
    const completionMap = {};
    const done = new Set();
    let time = 0;

    while (done.size < procs.length) {
        // Available: arrived and not done
        const ready = procs.filter(p => p.arrival <= time && !done.has(p.id));

        if (ready.length === 0) {
            // All remaining haven't arrived yet
            const nextArrival = Math.min(...procs.filter(p => !done.has(p.id)).map(p => p.arrival));
            gantt.push({ name: 'Idle', start: time, end: nextArrival });
            time = nextArrival;
            continue;
        }

        // Pick shortest burst; tie-break by arrival, then id
        ready.sort((a, b) => a.burst - b.burst || a.arrival - b.arrival || a.id - b.id);
        const p = ready[0];
        gantt.push({ name: p.name, start: time, end: time + p.burst, id: p.id });
        time += p.burst;
        completionMap[p.id] = time;
        done.add(p.id);
    }

    return { results: buildResults(processes, completionMap), gantt };
}

/* ============================================================
   3. SRTN – Shortest Remaining Time Next (Preemptive SJF)
============================================================ */
function scheduleSRTN(processes) {
    const procs = cloneProcesses(processes);
    const remaining = {};
    procs.forEach(p => { remaining[p.id] = p.burst; });

    const gantt = [];
    const completionMap = {};
    const done = new Set();
    let time = 0;
    const maxTime = procs.reduce((s, p) => s + p.burst, 0) + Math.max(...procs.map(p => p.arrival)) + 1;
    let prevId = null;

    while (done.size < procs.length && time <= maxTime) {
        const ready = procs.filter(p => p.arrival <= time && !done.has(p.id));

        if (ready.length === 0) {
            if (prevId !== 'Idle') {
                gantt.push({ name: 'Idle', start: time, end: time + 1 });
                prevId = 'Idle';
            } else {
                gantt[gantt.length - 1].end++;
            }
            time++;
            continue;
        }

        ready.sort((a, b) => remaining[a.id] - remaining[b.id] || a.arrival - b.arrival || a.id - b.id);
        const p = ready[0];

        if (p.id !== prevId) {
            gantt.push({ name: p.name, start: time, end: time + 1, id: p.id });
            prevId = p.id;
        } else {
            gantt[gantt.length - 1].end++;
        }

        remaining[p.id]--;
        time++;

        if (remaining[p.id] === 0) {
            done.add(p.id);
            completionMap[p.id] = time;
        }
    }

    return { results: buildResults(processes, completionMap), gantt };
}

/* ============================================================
   4. Round Robin
============================================================ */
function scheduleRR(processes, quantum) {
    const procs = cloneProcesses(processes);
    const remaining = {};
    procs.forEach(p => { remaining[p.id] = p.burst; });

    const gantt = [];
    const completionMap = {};
    let time = 0;
    // Sort by arrival initially
    const sorted = sortBy(procs, 'arrival');
    const queue = [];
    const inQueue = new Set();
    const arrived = new Set();

    // Enqueue processes that arrive at time 0
    sorted.forEach(p => {
        if (p.arrival <= time && !inQueue.has(p.id)) {
            queue.push(p);
            inQueue.add(p.id);
            arrived.add(p.id);
        }
    });

    while (queue.length > 0 || arrived.size < procs.length) {
        if (queue.length === 0) {
            // Fast-forward to next arrival
            const unArrived = sorted.filter(p => !arrived.has(p.id));
            const nextTime = Math.min(...unArrived.map(p => p.arrival));
            gantt.push({ name: 'Idle', start: time, end: nextTime });
            time = nextTime;
            // Enqueue newly arrived
            sorted.forEach(p => {
                if (p.arrival <= time && !inQueue.has(p.id)) {
                    queue.push(p);
                    inQueue.add(p.id);
                    arrived.add(p.id);
                }
            });
            continue;
        }

        const p = queue.shift();
        const execTime = Math.min(quantum, remaining[p.id]);
        const start = time;
        const end = time + execTime;

        // Merge with previous block if same process
        if (gantt.length > 0 && gantt[gantt.length - 1].id === p.id) {
            gantt[gantt.length - 1].end = end;
        } else {
            gantt.push({ name: p.name, start, end, id: p.id });
        }

        time = end;
        remaining[p.id] -= execTime;

        // Enqueue newly arrived processes during this slice
        sorted.forEach(proc => {
            if (proc.arrival > start && proc.arrival <= time && !inQueue.has(proc.id)) {
                queue.push(proc);
                inQueue.add(proc.id);
                arrived.add(proc.id);
            }
        });

        if (remaining[p.id] === 0) {
            completionMap[p.id] = time;
        } else {
            queue.push(p); // re-enqueue
        }
    }

    return { results: buildResults(processes, completionMap), gantt };
}

/* ============================================================
   5. Priority – Non-Preemptive  (lower number = higher priority)
============================================================ */
function schedulePriorityNP(processes) {
    const procs = cloneProcesses(processes);
    const gantt = [];
    const completionMap = {};
    const done = new Set();
    let time = 0;

    while (done.size < procs.length) {
        const ready = procs.filter(p => p.arrival <= time && !done.has(p.id));

        if (ready.length === 0) {
            const next = Math.min(...procs.filter(p => !done.has(p.id)).map(p => p.arrival));
            gantt.push({ name: 'Idle', start: time, end: next });
            time = next;
            continue;
        }

        ready.sort((a, b) => a.priority - b.priority || a.arrival - b.arrival || a.id - b.id);
        const p = ready[0];
        gantt.push({ name: p.name, start: time, end: time + p.burst, id: p.id });
        time += p.burst;
        completionMap[p.id] = time;
        done.add(p.id);
    }

    return { results: buildResults(processes, completionMap), gantt };
}

/* ============================================================
   6. Priority – Preemptive
============================================================ */
function schedulePriorityP(processes) {
    const procs = cloneProcesses(processes);
    const remaining = {};
    procs.forEach(p => { remaining[p.id] = p.burst; });

    const gantt = [];
    const completionMap = {};
    const done = new Set();
    let time = 0;
    let prevId = null;
    const totalBurst = procs.reduce((s, p) => s + p.burst, 0);
    const maxTime = totalBurst + Math.max(...procs.map(p => p.arrival)) + 1;

    while (done.size < procs.length && time <= maxTime) {
        const ready = procs.filter(p => p.arrival <= time && !done.has(p.id));

        if (ready.length === 0) {
            if (prevId !== 'Idle') {
                gantt.push({ name: 'Idle', start: time, end: time + 1 });
                prevId = 'Idle';
            } else {
                gantt[gantt.length - 1].end++;
            }
            time++;
            continue;
        }

        ready.sort((a, b) => a.priority - b.priority || a.arrival - b.arrival || a.id - b.id);
        const p = ready[0];

        if (p.id !== prevId) {
            gantt.push({ name: p.name, start: time, end: time + 1, id: p.id });
            prevId = p.id;
        } else {
            gantt[gantt.length - 1].end++;
        }

        remaining[p.id]--;
        time++;

        if (remaining[p.id] === 0) {
            done.add(p.id);
            completionMap[p.id] = time;
        }
    }

    return { results: buildResults(processes, completionMap), gantt };
}

/* ============================================================
   Dispatcher
============================================================ */
function runScheduler(algo, processes, quantum) {
    switch (algo) {
        case 'fcfs': return scheduleFCFS(processes);
        case 'sjf': return scheduleSJF(processes);
        case 'srtn': return scheduleSRTN(processes);
        case 'rr': return scheduleRR(processes, quantum);
        case 'priority-np': return schedulePriorityNP(processes);
        case 'priority-p': return schedulePriorityP(processes);
        default: throw new Error('Unknown algorithm: ' + algo);
    }
}
