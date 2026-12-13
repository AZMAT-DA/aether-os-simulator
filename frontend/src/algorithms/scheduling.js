// CPU scheduling: FCFS, SJF, Priority (non-preemptive), SRTF, Priority (preemptive), Round Robin. Lower priority number = higher priority.
export const SCHEDULERS = {
  fcfs: 'First Come First Served (FCFS)',
  sjf: 'Shortest Job First (non-preemptive)',
  priority: 'Priority (non-preemptive, lower = higher)',
  srtf: 'Shortest Remaining Time First (preemptive SJF)',
  ppriority: 'Priority (preemptive, lower = higher)',
  rr: 'Round Robin',
};

export function schedule(algo, procs, quantum = 2) {
  if (!procs.length) throw new Error('Add at least one process.');
  procs.forEach((p) => {
    if (!Number.isFinite(p.arrival) || p.arrival < 0) throw new Error(`${p.pid}: arrival time must be 0 or more.`);
    if (!Number.isFinite(p.burst) || p.burst <= 0) throw new Error(`${p.pid}: burst time must be greater than 0.`);
    if (!Number.isFinite(p.priority)) throw new Error(`${p.pid}: priority must be a number.`);
  });
  if (algo === 'rr' && (!Number.isFinite(quantum) || quantum <= 0)) throw new Error('Time quantum must be a positive number.');

  const ps = procs.map((p, i) => ({ ...p, idx: i, remaining: p.burst, start: null, completion: null }));
  const timeline = [];
  const push = (pid, s, e) => {
    if (e <= s) return;
    const last = timeline[timeline.length - 1];
    if (last && last.pid === pid && last.end === s) last.end = e;
    else timeline.push({ pid, start: s, end: e });
  };
  let t = 0;

  if (algo === 'rr') {
    const order = [...ps].sort((a, b) => a.arrival - b.arrival || a.idx - b.idx);
    const queue = [];
    const added = new Set();
    const admit = () => order.forEach((p) => { if (p.arrival <= t && !added.has(p.idx)) { added.add(p.idx); queue.push(p); } });
    let done = 0;
    while (done < ps.length) {
      admit();
      if (!queue.length) {
        const next = order.find((p) => !added.has(p.idx));
        push('Idle', t, next.arrival);
        t = next.arrival;
        continue;
      }
      const p = queue.shift();
      if (p.start === null) p.start = t;
      const run = Math.min(quantum, p.remaining);
      push(p.pid, t, t + run);
      t += run;
      p.remaining -= run;
      admit();
      if (p.remaining > 0) queue.push(p);
      else { p.completion = t; done++; }
    }
  } else if (algo === 'srtf' || algo === 'ppriority') {
    // Preemptive: re-evaluate every time unit. A running process is only preempted by a strictly better one.
    const primary = algo === 'srtf' ? (p) => p.remaining : (p) => p.priority;
    const tie = (a, b) => primary(a) - primary(b) || a.arrival - b.arrival || a.idx - b.idx;
    let left = ps.length, running = null;
    while (left) {
      const ready = ps.filter((p) => p.arrival <= t && p.remaining > 0);
      if (!ready.length) {
        const next = Math.min(...ps.filter((p) => p.remaining > 0).map((p) => p.arrival));
        push('Idle', t, next);
        t = next; running = null;
        continue;
      }
      ready.sort(tie);
      let pick = ready[0];
      if (running && running.remaining > 0 && primary(running) <= primary(pick)) pick = running;
      if (pick.start === null) pick.start = t;
      push(pick.pid, t, t + 1);
      t += 1;
      pick.remaining -= 1;
      running = pick;
      if (pick.remaining === 0) { pick.completion = t; left--; running = null; }
    }
  } else {
    const keyOf = {
      fcfs: (p) => [p.arrival, p.idx],
      sjf: (p) => [p.burst, p.arrival, p.idx],
      priority: (p) => [p.priority, p.arrival, p.idx],
    }[algo];
    if (!keyOf) throw new Error('Unknown scheduling algorithm.');
    const cmp = (a, b) => {
      const ka = keyOf(a), kb = keyOf(b);
      for (let i = 0; i < ka.length; i++) if (ka[i] !== kb[i]) return ka[i] - kb[i];
      return 0;
    };
    let left = [...ps];
    while (left.length) {
      const ready = left.filter((p) => p.arrival <= t);
      if (!ready.length) {
        const next = Math.min(...left.map((p) => p.arrival));
        push('Idle', t, next);
        t = next;
        continue;
      }
      ready.sort(cmp);
      const p = ready[0];
      p.start = t;
      push(p.pid, t, t + p.burst);
      t += p.burst;
      p.remaining = 0;
      p.completion = t;
      left = left.filter((x) => x !== p);
    }
  }

  const rows = ps.map((p) => {
    const turnaround = p.completion - p.arrival;
    return { pid: p.pid, arrival: p.arrival, burst: p.burst, priority: p.priority, completion: p.completion, turnaround, waiting: turnaround - p.burst, response: p.start - p.arrival };
  });
  const avg = (k) => rows.reduce((s, r) => s + r[k], 0) / rows.length;
  const busy = timeline.filter((x) => x.pid !== 'Idle').reduce((s, x) => s + (x.end - x.start), 0);
  const finish = Math.max(...rows.map((r) => r.completion));
  const first = Math.min(...rows.map((r) => r.arrival));
  return {
    timeline, rows,
    avgWaiting: avg('waiting'), avgTurnaround: avg('turnaround'), avgResponse: avg('response'),
    utilization: (busy / (finish - first)) * 100,
    throughput: rows.length / (finish - first),
    finish,
  };
}
