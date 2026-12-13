export function parseInts(text, label = 'values') {
  const parts = String(text).trim().split(/[\s,]+/).filter(Boolean);
  if (!parts.length) return [];
  return parts.map((p) => {
    if (!/^-?\d+$/.test(p)) throw new Error(`"${p}" is not a valid whole number in ${label}.`);
    const v = Number(p);
    if (v < 0) throw new Error(`Negative numbers are not allowed in ${label}.`);
    return v;
  });
}
export function parseMatrix(text, label = 'matrix') {
  return String(text).split(/;|\n/).map((r) => r.trim()).filter(Boolean).map((r) => parseInts(r, label));
}
export function parsePairs(text, label = 'addresses') {
  return String(text).split(/[;,\s]+/).filter(Boolean).map((tok) => {
    const m = /^(\d+):(\d+)$/.exec(tok);
    if (!m) throw new Error(`"${tok}" in ${label} must look like segment:offset, for example 2:53.`);
    return [Number(m[1]), Number(m[2])];
  });
}
export function parseFrames(text) {
  return String(text).trim().split(/[\s,]+/).filter(Boolean).map((p) => {
    if (p === '-' || p.toLowerCase() === 'x') return null;
    if (!/^\d+$/.test(p)) throw new Error(`"${p}" is not valid in the page table. Use a frame number or - for not in memory.`);
    return Number(p);
  });
}
