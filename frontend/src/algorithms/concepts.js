// Conceptual demonstrations: bounded-buffer IPC, dining philosophers, file allocation.

export function boundedBuffer(size, ops) {
  if (!Number.isInteger(size) || size < 1 || size > 10) throw new Error('Buffer size must be a whole number from 1 to 10.');
  const seq = ops.toUpperCase().replace(/[^PC]/g, '');
  if (!seq) throw new Error('Enter a sequence using P (produce) and C (consume).');
  let buffer = [], item = 1, mutex = 1;
  const steps = [];
  for (const op of seq) {
    let note, blocked = false;
    if (op === 'P') {
      if (buffer.length === size) { blocked = true; note = 'Producer blocks: wait(empty) fails because the buffer is full.'; }
      else { buffer = [...buffer, item]; note = `Producer: wait(empty) → wait(mutex) → insert item ${item} → signal(mutex) → signal(full).`; item++; }
    } else if (buffer.length === 0) { blocked = true; note = 'Consumer blocks: wait(full) fails because the buffer is empty.'; }
    else { const [x, ...rest] = buffer; buffer = rest; note = `Consumer: wait(full) → wait(mutex) → remove item ${x} → signal(mutex) → signal(empty).`; }
    steps.push({ op, blocked, note, buffer: [...buffer], empty: size - buffer.length, full: buffer.length, mutex });
  }
  return steps;
}

export function diningPhilosophers(n, strategy, maxRounds = 12) {
  if (!Number.isInteger(n) || n < 2 || n > 8) throw new Error('Philosophers must be a whole number from 2 to 8.');
  const forks = Array(n).fill(null);
  const stage = Array(n).fill(0); // 0 take first, 1 take second, 2 eating, 3 done
  const order = (i) => (strategy === 'ordered' && i === n - 1 ? [(i + 1) % n, i] : [i, (i + 1) % n]);
  const rounds = [];
  let deadlock = false;
  for (let r = 1; r <= maxRounds; r++) {
    const events = [];
    let changed = false;
    for (let i = 0; i < n; i++) {
      const [a, b] = order(i);
      if (stage[i] === 0) {
        if (forks[a] === null) { forks[a] = i; stage[i] = 1; changed = true; events.push(`P${i} picks up fork ${a}`); }
        else events.push(`P${i} waits for fork ${a}`);
      } else if (stage[i] === 1) {
        if (forks[b] === null) { forks[b] = i; stage[i] = 2; changed = true; events.push(`P${i} picks up fork ${b} and starts eating`); }
        else events.push(`P${i} holds fork ${a}, waits for fork ${b}`);
      } else if (stage[i] === 2) {
        forks[a] = null; forks[b] = null; stage[i] = 3; changed = true; events.push(`P${i} finishes eating and releases both forks`);
      }
    }
    rounds.push({ round: r, events, stage: [...stage], forks: [...forks] });
    if (stage.every((s) => s === 3)) break;
    if (!changed) { deadlock = true; break; }
  }
  return { rounds, deadlock, finished: stage.every((s) => s === 3) };
}

export function fileAllocation(method, totalBlocks, occupied, files) {
  if (!Number.isInteger(totalBlocks) || totalBlocks < 8 || totalBlocks > 64) throw new Error('Disk size must be from 8 to 64 blocks.');
  if (!files.length) throw new Error('Enter at least one file size.');
  if (files.some((f) => !Number.isInteger(f) || f < 1)) throw new Error('File sizes must be positive whole numbers.');
  if (occupied.some((b) => b < 0 || b >= totalBlocks)) throw new Error(`Occupied blocks must be between 0 and ${totalBlocks - 1}.`);
  const disk = Array(totalBlocks).fill(null);
  occupied.forEach((b) => { disk[b] = { kind: 'used' }; });
  const report = [];
  files.forEach((size, fi) => {
    const name = `F${fi + 1}`;
    const freeIdx = disk.map((d, i) => (d === null ? i : -1)).filter((i) => i >= 0);
    if (method === 'contiguous') {
      let start = -1;
      for (let i = 0; i + size <= totalBlocks; i++) {
        if (disk.slice(i, i + size).every((d) => d === null)) { start = i; break; }
      }
      if (start === -1) { report.push({ name, size, ok: false, detail: `No contiguous run of ${size} free blocks${freeIdx.length >= size ? ' (external fragmentation)' : ''}.` }); return; }
      for (let i = start; i < start + size; i++) disk[i] = { kind: 'file', file: fi };
      report.push({ name, size, ok: true, detail: `Blocks ${start}–${start + size - 1} (start=${start}, length=${size}).` });
    } else if (method === 'linked') {
      if (freeIdx.length < size) { report.push({ name, size, ok: false, detail: 'Not enough free blocks.' }); return; }
      const picked = freeIdx.slice(0, size);
      picked.forEach((b) => { disk[b] = { kind: 'file', file: fi }; });
      report.push({ name, size, ok: true, detail: `Chain: ${picked.join(' → ')} → NULL.` });
    } else {
      if (freeIdx.length < size + 1) { report.push({ name, size, ok: false, detail: 'Not enough free blocks (needs one extra index block).' }); return; }
      const [idx, ...data] = freeIdx.slice(0, size + 1);
      disk[idx] = { kind: 'index', file: fi };
      data.forEach((b) => { disk[b] = { kind: 'file', file: fi }; });
      report.push({ name, size, ok: true, detail: `Index block ${idx} → [${data.join(', ')}].` });
    }
  });
  return { disk, report };
}
