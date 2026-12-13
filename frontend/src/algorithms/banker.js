// Banker's algorithm: safety check and resource-request check.
export function bankers(available, allocation, max) {
  const n = allocation.length, m = available.length;
  if (!n) throw new Error('Provide at least one process row.');
  if (max.length !== n) throw new Error(`Allocation has ${n} rows but Max has ${max.length}.`);
  for (let i = 0; i < n; i++) {
    if (allocation[i].length !== m || max[i].length !== m) throw new Error(`Row P${i} must have ${m} values (one per resource type).`);
    for (let j = 0; j < m; j++) if (allocation[i][j] > max[i][j]) throw new Error(`P${i}: allocation exceeds max for resource ${String.fromCharCode(65 + j)}.`);
  }
  const need = max.map((row, i) => row.map((v, j) => v - allocation[i][j]));
  const work = [...available];
  const finish = Array(n).fill(false);
  const sequence = [];
  const steps = [];
  let progress = true;
  while (progress) {
    progress = false;
    for (let i = 0; i < n; i++) {
      if (finish[i]) continue;
      if (need[i].every((v, j) => v <= work[j])) {
        const before = [...work];
        for (let j = 0; j < m; j++) work[j] += allocation[i][j];
        finish[i] = true; sequence.push(`P${i}`); progress = true;
        steps.push({ pid: `P${i}`, need: need[i], workBefore: before, workAfter: [...work] });
      }
    }
  }
  const safe = finish.every(Boolean);
  return { need, safe, sequence: safe ? sequence : [], steps, stuck: finish.map((f, i) => (f ? null : `P${i}`)).filter(Boolean), finalWork: work };
}

export function bankersRequest(available, allocation, max, pid, request) {
  const base = bankers(available, allocation, max);
  const m = available.length;
  if (!Number.isInteger(pid) || pid < 0 || pid >= allocation.length) throw new Error('Request process index is out of range.');
  if (request.length !== m) throw new Error(`Request vector must have ${m} values.`);
  if (request.some((v, j) => v > base.need[pid][j])) return { granted: false, reason: `P${pid} is requesting more than its declared maximum need.` };
  if (request.some((v, j) => v > available[j])) return { granted: false, reason: `Resources are not currently available; P${pid} must wait.` };
  const av = available.map((v, j) => v - request[j]);
  const al = allocation.map((r, i) => (i === pid ? r.map((v, j) => v + request[j]) : r));
  const res = bankers(av, al, max);
  return res.safe
    ? { granted: true, reason: `Safe after granting. Safe sequence: ${res.sequence.join(' → ')}.` }
    : { granted: false, reason: 'Granting would leave the system in an unsafe state, so the request is denied.' };
}
