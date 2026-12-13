// Disk scheduling: FCFS, SSTF, SCAN, C-SCAN, LOOK, C-LOOK.
export const DISK_ALGOS = {
  fcfs: 'FCFS', sstf: 'SSTF (Shortest Seek Time First)', scan: 'SCAN (Elevator)', cscan: 'C-SCAN',
  look: 'LOOK', clook: 'C-LOOK',
};

export function diskSchedule(algo, reqs, head, size, dir = 'up', countJump = true) {
  if (!Number.isInteger(size) || size < 2 || size > 1000) throw new Error('Disk size (number of cylinders) must be from 2 to 1000.');
  if (!Number.isInteger(head) || head < 0 || head >= size) throw new Error(`Head position must be between 0 and ${size - 1}.`);
  if (!reqs.length) throw new Error('Enter at least one cylinder request.');
  if (reqs.some((r) => r < 0 || r >= size)) throw new Error(`Requests must be between 0 and ${size - 1}.`);

  const path = [{ pos: head, kind: 'start' }];
  const req = (pos) => path.push({ pos, kind: 'req' });
  const edge = (pos) => { if (path[path.length - 1].pos !== pos) path.push({ pos, kind: 'edge' }); };
  const asc = (a, b) => a - b, desc = (a, b) => b - a;

  if (algo === 'fcfs') reqs.forEach(req);
  else if (algo === 'sstf') {
    const left = [...reqs];
    let cur = head;
    while (left.length) {
      let bi = 0;
      left.forEach((r, i) => { if (Math.abs(r - cur) < Math.abs(left[bi] - cur)) bi = i; });
      cur = left.splice(bi, 1)[0];
      req(cur);
    }
  } else if (['scan', 'cscan', 'look', 'clook'].includes(algo)) {
    const up = dir === 'up';
    const first = up ? reqs.filter((r) => r >= head).sort(asc) : reqs.filter((r) => r <= head).sort(desc);
    const rest = up ? reqs.filter((r) => r < head) : reqs.filter((r) => r > head);
    first.forEach(req);
    const farEdge = up ? size - 1 : 0, nearEdge = up ? 0 : size - 1;
    if (algo === 'scan') {
      edge(farEdge);
      (up ? rest.sort(desc) : rest.sort(asc)).forEach(req);
    } else if (algo === 'look') {
      (up ? rest.sort(desc) : rest.sort(asc)).forEach(req);
    } else if (algo === 'cscan') {
      edge(farEdge);
      if (rest.length) {
        path.push({ pos: nearEdge, kind: 'jump' });
        (up ? rest.sort(asc) : rest.sort(desc)).forEach(req);
      }
    } else if (rest.length) { // clook
      const ordered = up ? rest.sort(asc) : rest.sort(desc);
      path.push({ pos: ordered[0], kind: 'jump' });
      ordered.slice(1).forEach(req);
    }
  } else throw new Error('Unknown disk scheduling algorithm.');

  const moves = path.slice(1).map((n, i) => {
    const from = path[i].pos;
    const distance = n.kind === 'jump' && !countJump ? 0 : Math.abs(n.pos - from);
    return { from, to: n.pos, distance, kind: n.kind };
  });
  const total = moves.reduce((s, m) => s + m.distance, 0);
  return { path, moves, total, average: total / reqs.length, order: path.filter((p) => p.kind === 'req').map((p) => p.pos) };
}
