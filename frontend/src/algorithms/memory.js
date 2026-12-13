// Contiguous memory allocation: first / best / worst fit.
export const FITS = { first: 'First Fit', best: 'Best Fit', worst: 'Worst Fit' };

export function allocateMemory(algo, partitions, processes) {
  if (!partitions.length || !processes.length) throw new Error('Enter at least one partition and one process.');
  if ([...partitions, ...processes].some((v) => !(v > 0))) throw new Error('All sizes must be positive numbers.');
  const free = [...partitions];
  const holds = partitions.map(() => []);
  const result = processes.map((size, i) => {
    let pick = -1;
    free.forEach((f, k) => {
      if (f < size) return;
      if (pick === -1) pick = k;
      else if (algo === 'best' && f < free[pick]) pick = k;
      else if (algo === 'worst' && f > free[pick]) pick = k;
    });
    if (algo === 'first') pick = free.findIndex((f) => f >= size);
    if (pick !== -1) { free[pick] -= size; holds[pick].push({ pid: `P${i + 1}`, size }); }
    return { pid: `P${i + 1}`, size, partition: pick === -1 ? null : pick, leftover: pick === -1 ? null : free[pick] };
  });
  const unplaced = result.filter((r) => r.partition === null);
  const totalFree = free.reduce((a, b) => a + b, 0);
  const usedPartitions = holds.filter((h) => h.length).length;
  return {
    result, free, holds, unplaced,
    internalFrag: partitions.reduce((s, size, k) => s + (holds[k].length ? free[k] : 0), 0),
    externalFrag: unplaced.length && unplaced.some((u) => u.size <= totalFree) ? totalFree : 0,
    totalFree, usedPartitions,
  };
}
