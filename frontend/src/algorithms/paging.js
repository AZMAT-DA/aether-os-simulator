// Page replacement: FIFO, LRU, Optimal.
export const PAGERS = { fifo: 'FIFO', lru: 'LRU (Least Recently Used)', optimal: 'Optimal (OPT)' };

export function replacePages(algo, refs, frameCount) {
  if (!refs.length) throw new Error('Enter a reference string.');
  if (!Number.isInteger(frameCount) || frameCount < 1 || frameCount > 12) throw new Error('Frames must be a whole number from 1 to 12.');
  let frames = [];
  const lastUsed = new Map();
  let fifoPtr = 0;
  const steps = [];
  let faults = 0;
  refs.forEach((page, i) => {
    let fault = false, replaced = null;
    if (frames.includes(page)) {
      // hit
    } else {
      fault = true; faults++;
      if (frames.length < frameCount) frames = [...frames, page];
      else {
        let victim;
        if (algo === 'fifo') { victim = fifoPtr; fifoPtr = (fifoPtr + 1) % frameCount; }
        else if (algo === 'lru') {
          victim = 0;
          frames.forEach((f, k) => { if (lastUsed.get(f) < lastUsed.get(frames[victim])) victim = k; });
        } else {
          let far = -1; victim = 0;
          frames.forEach((f, k) => {
            const nxt = refs.indexOf(f, i + 1);
            const d = nxt === -1 ? Infinity : nxt;
            if (d > far) { far = d; victim = k; }
          });
        }
        replaced = frames[victim];
        frames = frames.map((f, k) => (k === victim ? page : f));
      }
    }
    lastUsed.set(page, i);
    steps.push({ page, frames: [...frames], fault, replaced });
  });
  return { steps, faults, hits: refs.length - faults, faultRate: (faults / refs.length) * 100, hitRate: ((refs.length - faults) / refs.length) * 100 };
}
