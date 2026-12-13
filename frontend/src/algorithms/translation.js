// Address translation: segmentation and paging.
export function translateSegments(table, addrs) {
  if (!table.length) throw new Error('Enter at least one segment (base, limit).');
  table.forEach((r, i) => { if (r.length !== 2) throw new Error(`Segment ${i} must have exactly two values: base, limit.`); if (r[1] < 1) throw new Error(`Segment ${i}: limit must be greater than 0.`); });
  const segs = table.map(([base, limit], i) => ({ seg: i, base, limit, end: base + limit - 1 }));
  const overlaps = [];
  for (let i = 0; i < segs.length; i++) for (let j = i + 1; j < segs.length; j++) {
    if (segs[i].base <= segs[j].end && segs[j].base <= segs[i].end) overlaps.push(`${i} and ${j}`);
  }
  const rows = addrs.map(([s, d]) => {
    if (s >= segs.length) return { s, d, ok: false, note: `Trap: segment ${s} does not exist (valid: 0–${segs.length - 1}).` };
    const g = segs[s];
    if (d >= g.limit) return { s, d, ok: false, note: `Trap: offset ${d} ≥ limit ${g.limit} (addressing error).` };
    return { s, d, ok: true, phys: g.base + d, note: `${g.base} + ${d} = ${g.base + d}` };
  });
  return { segs, rows, overlaps };
}

export function translatePages(pageSize, frames, addrs) {
  if (!Number.isInteger(pageSize) || pageSize < 1) throw new Error('Page size must be a positive whole number.');
  if (!frames.length) throw new Error('Enter the page table (frame number for each page, or - if not in memory).');
  const rows = addrs.map((a) => {
    const page = Math.floor(a / pageSize), offset = a % pageSize;
    if (page >= frames.length) return { a, page, offset, ok: false, note: `Invalid: page ${page} is outside the page table (0–${frames.length - 1}).` };
    if (frames[page] === null) return { a, page, offset, ok: false, note: `Page fault: page ${page} is not in memory.` };
    const phys = frames[page] * pageSize + offset;
    return { a, page, offset, frame: frames[page], ok: true, phys, note: `${frames[page]} × ${pageSize} + ${offset} = ${phys}` };
  });
  return { rows };
}
