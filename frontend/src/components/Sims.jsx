import React, { useMemo, useState } from 'react';
import { schedule, SCHEDULERS } from '../algorithms/scheduling.js';
import { replacePages, PAGERS } from '../algorithms/paging.js';
import { bankers, bankersRequest } from '../algorithms/banker.js';
import { allocateMemory, FITS } from '../algorithms/memory.js';
import { boundedBuffer, diningPhilosophers, fileAllocation } from '../algorithms/concepts.js';
import { diskSchedule, DISK_ALGOS } from '../algorithms/disk.js';
import { translatePages, translateSegments } from '../algorithms/translation.js';
import { parseFrames, parseInts, parseMatrix, parsePairs } from '../lib/parse.js';
import { Banner, DataTable, ErrorBox, Field, Gantt, Metric, colorFor, fmt } from './ui.jsx';

const safe = (fn) => { try { return { data: fn() }; } catch (e) { return { error: e.message }; } };

/* ---------------- CPU scheduling ---------------- */
const DEFAULT_PROCS = [
  { arrival: 0, burst: 5, priority: 2 }, { arrival: 1, burst: 3, priority: 1 },
  { arrival: 2, burst: 8, priority: 3 }, { arrival: 3, burst: 6, priority: 2 },
];

export function SchedulingSim() {
  const [algo, setAlgo] = useState('fcfs');
  const [quantum, setQuantum] = useState(2);
  const [rows, setRows] = useState(DEFAULT_PROCS);
  const procs = rows.map((r, i) => ({ pid: `P${i + 1}`, arrival: Number(r.arrival), burst: Number(r.burst), priority: Number(r.priority) }));
  const out = useMemo(() => safe(() => schedule(algo, procs, Number(quantum))), [algo, quantum, rows]); // eslint-disable-line
  const compare = useMemo(() => safe(() => Object.keys(SCHEDULERS).map((a) => [a, schedule(a, procs, Number(quantum))])), [quantum, rows]); // eslint-disable-line
  const set = (i, k, v) => setRows(rows.map((r, j) => (j === i ? { ...r, [k]: v } : r)));
  const pids = procs.map((p) => p.pid);

  return (
    <div className="sim-grid">
      <section className="card sim-inputs">
        <h3>Configuration</h3>
        <Field label="Algorithm"><select value={algo} onChange={(e) => setAlgo(e.target.value)}>{Object.entries(SCHEDULERS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></Field>
        {algo === 'rr' && <Field label="Time quantum"><input type="number" min="1" value={quantum} onChange={(e) => setQuantum(e.target.value)} /></Field>}
        <div className="proc-head"><span>PID</span><span>Arrival</span><span>Burst</span><span>Priority</span><span /></div>
        {rows.map((r, i) => (
          <div className="proc-row" key={i}>
            <span className="pid-chip" style={{ background: colorFor(i) }}>P{i + 1}</span>
            {['arrival', 'burst', 'priority'].map((k) => <input key={k} type="number" min="0" aria-label={`P${i + 1} ${k}`} value={r[k]} onChange={(e) => set(i, k, e.target.value)} />)}
            <button className="icon-btn" aria-label={`Remove P${i + 1}`} disabled={rows.length < 2} onClick={() => setRows(rows.filter((_, j) => j !== i))}>×</button>
          </div>
        ))}
        <div className="btn-row">
          <button className="btn btn-ghost" disabled={rows.length >= 10} onClick={() => setRows([...rows, { arrival: 0, burst: 4, priority: 1 }])}>+ Add process</button>
          <button className="btn btn-ghost" onClick={() => setRows(DEFAULT_PROCS)}>Reset example</button>
        </div>
        <p className="muted small">Results update live. Lower priority number = higher priority.</p>
      </section>

      <section className="sim-output">
        {out.error ? <ErrorBox>{out.error}</ErrorBox> : (
          <>
            <div className="card">
              <h3>Gantt chart <span className="tag">{SCHEDULERS[algo]}</span></h3>
              <Gantt timeline={out.data.timeline} pids={pids} />
            </div>
            <div className="metrics">
              <Metric label="Avg waiting" value={fmt(out.data.avgWaiting)} />
              <Metric label="Avg turnaround" value={fmt(out.data.avgTurnaround)} />
              <Metric label="Avg response" value={fmt(out.data.avgResponse)} />
              <Metric label="CPU utilization" value={fmt(out.data.utilization, 1)} unit="%" />
              <Metric label="Throughput" value={fmt(out.data.throughput, 3)} unit="/unit" />
            </div>
            <div className="card">
              <h3>Process metrics</h3>
              <DataTable head={['PID', 'Arrival', 'Burst', 'Priority', 'Completion', 'Turnaround', 'Waiting', 'Response']}
                rows={out.data.rows.map((r) => [r.pid, r.arrival, r.burst, r.priority, r.completion, r.turnaround, r.waiting, r.response])} />
            </div>
            {compare.data && (
              <div className="card">
                <h3>Compare all algorithms</h3>
                <DataTable head={['Algorithm', 'Avg waiting', 'Avg turnaround', 'Avg response']}
                  rows={compare.data.map(([a, r]) => [SCHEDULERS[a], fmt(r.avgWaiting), fmt(r.avgTurnaround), fmt(r.avgResponse)])} />
              </div>
            )}
          </>
        )}
      </section>
    </div>
  );
}

/* ---------------- Page replacement ---------------- */
export function PagingSim() {
  const [algo, setAlgo] = useState('lru');
  const [refText, setRefText] = useState('7 0 1 2 0 3 0 4 2 3 0 3 2 1 2 0 1 7 0 1');
  const [frames, setFrames] = useState(3);
  const out = useMemo(() => safe(() => {
    const refs = parseInts(refText, 'the reference string');
    return { main: replacePages(algo, refs, Number(frames)), all: Object.keys(PAGERS).map((a) => [a, replacePages(a, refs, Number(frames))]), refs };
  }), [algo, refText, frames]);

  return (
    <div className="sim-grid">
      <section className="card sim-inputs">
        <h3>Configuration</h3>
        <Field label="Algorithm"><select value={algo} onChange={(e) => setAlgo(e.target.value)}>{Object.entries(PAGERS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></Field>
        <Field label="Number of frames" hint="1 to 12"><input type="number" min="1" max="12" value={frames} onChange={(e) => setFrames(e.target.value)} /></Field>
        <Field label="Reference string" hint="Whitespace or comma separated page numbers"><textarea rows="3" value={refText} onChange={(e) => setRefText(e.target.value)} /></Field>
      </section>
      <section className="sim-output">
        {out.error ? <ErrorBox>{out.error}</ErrorBox> : (
          <>
            <div className="metrics">
              <Metric label="Page faults" value={out.data.main.faults} />
              <Metric label="Page hits" value={out.data.main.hits} />
              <Metric label="Fault rate" value={fmt(out.data.main.faultRate, 1)} unit="%" />
              <Metric label="Hit rate" value={fmt(out.data.main.hitRate, 1)} unit="%" />
            </div>
            <div className="card">
              <h3>Frame trace <span className="tag">{PAGERS[algo]}</span></h3>
              <div className="trace">
                {out.data.main.steps.map((s, i) => (
                  <div key={i} className={`trace-col ${s.fault ? 'fault' : 'hit'}`}>
                    <b className="trace-ref">{s.page}</b>
                    {Array.from({ length: Number(frames) }).map((_, k) => (
                      <span key={k} className={`trace-cell ${s.frames[k] === s.page ? 'cur' : ''}`}>{s.frames[k] ?? ''}</span>
                    ))}
                    <em>{s.fault ? 'F' : 'H'}</em>
                  </div>
                ))}
              </div>
              <p className="muted small"><span className="dot dot-f" /> F = page fault &nbsp; <span className="dot dot-h" /> H = hit &nbsp; Highlighted cell = page just referenced.</p>
            </div>
            <div className="card">
              <h3>Algorithm comparison</h3>
              <DataTable head={['Algorithm', 'Faults', 'Hits', 'Fault rate']} rows={out.data.all.map(([a, r]) => [PAGERS[a], r.faults, r.hits, `${fmt(r.faultRate, 1)}%`])} />
            </div>
          </>
        )}
      </section>
    </div>
  );
}

/* ---------------- Banker's algorithm ---------------- */
export function BankerSim() {
  const [avail, setAvail] = useState('3 3 2');
  const [alloc, setAlloc] = useState('0 1 0; 2 0 0; 3 0 2; 2 1 1; 0 0 2');
  const [max, setMax] = useState('7 5 3; 3 2 2; 9 0 2; 2 2 2; 4 3 3');
  const [reqOn, setReqOn] = useState(false);
  const [reqPid, setReqPid] = useState(1);
  const [req, setReq] = useState('1 0 2');
  const out = useMemo(() => safe(() => {
    const a = parseInts(avail, 'Available'), al = parseMatrix(alloc, 'Allocation'), mx = parseMatrix(max, 'Max');
    return { r: bankers(a, al, mx), request: reqOn ? bankersRequest(a, al, mx, Number(reqPid), parseInts(req, 'Request')) : null, m: a.length };
  }), [avail, alloc, max, reqOn, reqPid, req]);
  const res = (j) => String.fromCharCode(65 + j);

  return (
    <div className="sim-grid">
      <section className="card sim-inputs">
        <h3>Configuration</h3>
        <Field label="Available vector" hint="e.g. 3 3 2"><input value={avail} onChange={(e) => setAvail(e.target.value)} /></Field>
        <Field label="Allocation matrix" hint="Rows separated by semicolons"><textarea rows="5" value={alloc} onChange={(e) => setAlloc(e.target.value)} /></Field>
        <Field label="Max matrix" hint="Same shape as Allocation"><textarea rows="5" value={max} onChange={(e) => setMax(e.target.value)} /></Field>
        <label className="check"><input type="checkbox" checked={reqOn} onChange={(e) => setReqOn(e.target.checked)} /> Test a resource request</label>
        {reqOn && <div className="two-col"><Field label="Process index"><input type="number" min="0" value={reqPid} onChange={(e) => setReqPid(e.target.value)} /></Field><Field label="Request vector"><input value={req} onChange={(e) => setReq(e.target.value)} /></Field></div>}
      </section>
      <section className="sim-output">
        {out.error ? <ErrorBox>{out.error}</ErrorBox> : (
          <>
            <Banner tone={out.data.r.safe ? 'ok' : 'bad'} title={out.data.r.safe ? 'System is in a SAFE state' : 'System is in an UNSAFE state'}>
              {out.data.r.safe ? `Safe sequence: ${out.data.r.sequence.join(' → ')}` : `Processes that cannot finish: ${out.data.r.stuck.join(', ')}`}
            </Banner>
            {out.data.request && <Banner tone={out.data.request.granted ? 'ok' : 'bad'} title={out.data.request.granted ? `Request by P${reqPid} can be GRANTED` : `Request by P${reqPid} is DENIED`}>{out.data.request.reason}</Banner>}
            <div className="card">
              <h3>Need matrix (Max − Allocation)</h3>
              <DataTable head={['Process', ...Array.from({ length: out.data.m }, (_, j) => res(j))]} rows={out.data.r.need.map((row, i) => [`P${i}`, ...row])} />
            </div>
            <div className="card">
              <h3>Safety algorithm steps</h3>
              <DataTable head={['Step', 'Process', 'Need ≤ Work?', 'Work before', 'Work after']}
                rows={out.data.r.steps.map((s, i) => [i + 1, s.pid, `[${s.need.join(', ')}] ≤ [${s.workBefore.join(', ')}]`, `[${s.workBefore.join(', ')}]`, `[${s.workAfter.join(', ')}]`])} />
            </div>
          </>
        )}
      </section>
    </div>
  );
}

/* ---------------- Memory allocation ---------------- */
export function MemorySim() {
  const [algo, setAlgo] = useState('best');
  const [parts, setParts] = useState('100, 500, 200, 300, 600');
  const [procs, setProcs] = useState('212, 417, 112, 426');
  const out = useMemo(() => safe(() => {
    const p = parseInts(parts, 'partitions');
    return { r: allocateMemory(algo, p, parseInts(procs, 'processes')), p, all: Object.keys(FITS).map((a) => [a, allocateMemory(a, p, parseInts(procs, 'processes'))]) };
  }), [algo, parts, procs]);

  return (
    <div className="sim-grid">
      <section className="card sim-inputs">
        <h3>Configuration</h3>
        <Field label="Strategy"><select value={algo} onChange={(e) => setAlgo(e.target.value)}>{Object.entries(FITS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></Field>
        <Field label="Partition sizes (KB)" hint="Comma separated"><input value={parts} onChange={(e) => setParts(e.target.value)} /></Field>
        <Field label="Process sizes (KB)" hint="Allocated in the order given"><input value={procs} onChange={(e) => setProcs(e.target.value)} /></Field>
      </section>
      <section className="sim-output">
        {out.error ? <ErrorBox>{out.error}</ErrorBox> : (
          <>
            <div className="metrics">
              <Metric label="Placed" value={`${out.data.r.result.length - out.data.r.unplaced.length}/${out.data.r.result.length}`} />
              <Metric label="Internal fragmentation" value={out.data.r.internalFrag} unit=" KB" />
              <Metric label="Free memory" value={out.data.r.totalFree} unit=" KB" />
              <Metric label="External fragmentation" value={out.data.r.externalFrag} unit=" KB" />
            </div>
            <div className="card">
              <h3>Memory partitions <span className="tag">{FITS[algo]}</span></h3>
              <div className="bars">
                {out.data.p.map((size, k) => (
                  <div className="bar-row" key={k}>
                    <span className="bar-label">#{k + 1} · {size} KB</span>
                    <div className="bar-track">
                      {out.data.r.holds[k].map((h) => <div key={h.pid} className="bar-fill" style={{ width: `${(h.size / size) * 100}%`, background: colorFor(Number(h.pid.slice(1)) - 1) }}>{h.pid}</div>)}
                      <div className="bar-free" style={{ flex: 1 }}>{out.data.r.free[k] ? `${out.data.r.free[k]} free` : ''}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="card">
              <h3>Allocation table</h3>
              <DataTable head={['Process', 'Size (KB)', 'Partition', 'Leftover (KB)']} rows={out.data.r.result.map((r) => [r.pid, r.size, r.partition === null ? 'Not allocated' : `#${r.partition + 1} (${out.data.p[r.partition]} KB)`, r.leftover ?? '—'])} />
            </div>
            <div className="card">
              <h3>Strategy comparison</h3>
              <DataTable head={['Strategy', 'Placed', 'Internal frag. (KB)']} rows={out.data.all.map(([a, r]) => [FITS[a], `${r.result.length - r.unplaced.length}/${r.result.length}`, r.internalFrag])} />
            </div>
          </>
        )}
      </section>
    </div>
  );
}

/* ---------------- IPC / Dining philosophers / File allocation ---------------- */
export function IpcSim() {
  const [size, setSize] = useState(3);
  const [ops, setOps] = useState('PPPPCCCCC');
  const out = useMemo(() => safe(() => boundedBuffer(Number(size), ops)), [size, ops]);
  return (
    <div className="sim-grid">
      <section className="card sim-inputs">
        <h3>Producer–consumer (bounded buffer)</h3>
        <Field label="Buffer size" hint="1 to 10"><input type="number" min="1" max="10" value={size} onChange={(e) => setSize(e.target.value)} /></Field>
        <Field label="Operation sequence" hint="P = produce, C = consume"><input value={ops} onChange={(e) => setOps(e.target.value)} /></Field>
        <p className="muted small">Semaphores: empty = N, full = 0, mutex = 1. A blocked operation means the process would sleep on that semaphore.</p>
      </section>
      <section className="sim-output">
        {out.error ? <ErrorBox>{out.error}</ErrorBox> : (
          <div className="card">
            <h3>Execution trace</h3>
            <DataTable head={['#', 'Op', 'Buffer', 'empty', 'full', 'Explanation']}
              rows={out.data.map((s, i) => [i + 1, <b key="o" className={s.blocked ? 'text-bad' : 'text-ok'}>{s.op === 'P' ? 'Produce' : 'Consume'}</b>, `[${s.buffer.join(', ')}]`, s.empty, s.full, s.note])} />
          </div>
        )}
      </section>
    </div>
  );
}

export function DiningSim() {
  const [n, setN] = useState(5);
  const [strategy, setStrategy] = useState('naive');
  const out = useMemo(() => safe(() => diningPhilosophers(Number(n), strategy)), [n, strategy]);
  return (
    <div className="sim-grid">
      <section className="card sim-inputs">
        <h3>Dining philosophers</h3>
        <Field label="Philosophers"><input type="number" min="2" max="8" value={n} onChange={(e) => setN(e.target.value)} /></Field>
        <Field label="Strategy"><select value={strategy} onChange={(e) => setStrategy(e.target.value)}>
          <option value="naive">Naive: everyone takes left fork first</option>
          <option value="ordered">Ordered: last philosopher takes right fork first</option>
        </select></Field>
        <p className="muted small">Each round, philosophers act in order P0, P1, …. Eating takes one round.</p>
      </section>
      <section className="sim-output">
        {out.error ? <ErrorBox>{out.error}</ErrorBox> : (
          <>
            <Banner tone={out.data.deadlock ? 'bad' : 'ok'} title={out.data.deadlock ? 'DEADLOCK detected' : out.data.finished ? 'All philosophers finished eating' : 'Round limit reached'}>
              {out.data.deadlock ? 'No philosopher can make progress: every one holds a fork and waits for another (circular wait).' : 'Breaking the symmetry removes the circular wait.'}
            </Banner>
            {out.data.rounds.map((r) => (
              <div className="card" key={r.round}>
                <h3>Round {r.round}</h3>
                <ul className="log">{r.events.map((e, i) => <li key={i}>{e}</li>)}</ul>
              </div>
            ))}
          </>
        )}
      </section>
    </div>
  );
}

export function FileSim() {
  const [method, setMethod] = useState('contiguous');
  const [total, setTotal] = useState(24);
  const [occupied, setOccupied] = useState('2, 3, 9, 14, 15');
  const [files, setFiles] = useState('3, 4, 6');
  const out = useMemo(() => safe(() => fileAllocation(method, Number(total), parseInts(occupied, 'occupied blocks'), parseInts(files, 'file sizes'))), [method, total, occupied, files]);
  return (
    <div className="sim-grid">
      <section className="card sim-inputs">
        <h3>File allocation</h3>
        <Field label="Method"><select value={method} onChange={(e) => setMethod(e.target.value)}>
          <option value="contiguous">Contiguous</option><option value="linked">Linked</option><option value="indexed">Indexed</option>
        </select></Field>
        <Field label="Disk blocks" hint="8 to 64"><input type="number" min="8" max="64" value={total} onChange={(e) => setTotal(e.target.value)} /></Field>
        <Field label="Already occupied blocks" hint="Comma separated block numbers"><input value={occupied} onChange={(e) => setOccupied(e.target.value)} /></Field>
        <Field label="File sizes (blocks)" hint="Files F1, F2, … in order"><input value={files} onChange={(e) => setFiles(e.target.value)} /></Field>
      </section>
      <section className="sim-output">
        {out.error ? <ErrorBox>{out.error}</ErrorBox> : (
          <>
            <div className="card">
              <h3>Disk map</h3>
              <div className="disk">
                {out.data.disk.map((b, i) => (
                  <div key={i} className={`block ${b ? b.kind : 'free'}`} style={b && b.file !== undefined ? { background: colorFor(b.file) } : undefined} title={`Block ${i}`}>
                    <small>{i}</small>{b ? (b.kind === 'used' ? '■' : b.kind === 'index' ? `I${b.file + 1}` : `F${b.file + 1}`) : ''}
                  </div>
                ))}
              </div>
              <p className="muted small">I = index block. Dark ■ = pre-occupied. Empty = free.</p>
            </div>
            <div className="card">
              <h3>Allocation result</h3>
              <DataTable head={['File', 'Size', 'Status', 'Details']} rows={out.data.report.map((r) => [r.name, r.size, <b key="s" className={r.ok ? 'text-ok' : 'text-bad'}>{r.ok ? 'Allocated' : 'Failed'}</b>, r.detail])} />
            </div>
          </>
        )}
      </section>
    </div>
  );
}

/* ---------------- Disk scheduling ---------------- */
function HeadChart({ path, size }) {
  const W = 640, rowH = 34, H = rowH * (path.length - 1) + 50, pad = 24;
  const x = (v) => pad + (v / (size - 1)) * (W - pad * 2);
  const y = (i) => 30 + i * rowH;
  const pts = path.map((p, i) => `${x(p.pos)},${y(i)}`).join(' ');
  return (
    <div className="table-wrap">
      <svg viewBox={`0 0 ${W} ${H}`} className="head-chart" role="img" aria-label="Disk head movement chart">
        <line x1={pad} x2={W - pad} y1="14" y2="14" stroke="var(--line)" />
        <text x={pad} y="10" className="svg-t">0</text>
        <text x={W - pad} y="10" textAnchor="end" className="svg-t">{size - 1}</text>
        <polyline points={pts} fill="none" stroke="var(--a)" strokeWidth="2" />
        {path.map((p, i) => (
          <g key={i}>
            <circle cx={x(p.pos)} cy={y(i)} r="5" fill={p.kind === 'start' ? 'var(--ok)' : p.kind === 'req' ? 'var(--b)' : 'var(--warn)'} />
            <text x={x(p.pos)} y={y(i) - 9} textAnchor="middle" className="svg-t">{p.pos}</text>
          </g>
        ))}
      </svg>
    </div>
  );
}

export function DiskSim() {
  const [algo, setAlgo] = useState('scan');
  const [reqText, setReqText] = useState('98, 183, 37, 122, 14, 124, 65, 67');
  const [head, setHead] = useState(53);
  const [size, setSize] = useState(200);
  const [dir, setDir] = useState('up');
  const [jump, setJump] = useState(true);
  const out = useMemo(() => safe(() => {
    const reqs = parseInts(reqText, 'requests');
    return { r: diskSchedule(algo, reqs, Number(head), Number(size), dir, jump), all: Object.keys(DISK_ALGOS).map((a) => [a, diskSchedule(a, reqs, Number(head), Number(size), dir, jump)]) };
  }), [algo, reqText, head, size, dir, jump]);
  const directional = ['scan', 'cscan', 'look', 'clook'].includes(algo);

  return (
    <div className="sim-grid">
      <section className="card sim-inputs">
        <h3>Configuration</h3>
        <Field label="Algorithm"><select value={algo} onChange={(e) => setAlgo(e.target.value)}>{Object.entries(DISK_ALGOS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></Field>
        <Field label="Cylinder requests" hint="Comma or space separated"><textarea rows="3" value={reqText} onChange={(e) => setReqText(e.target.value)} /></Field>
        <div className="two-col">
          <Field label="Head start"><input type="number" min="0" value={head} onChange={(e) => setHead(e.target.value)} /></Field>
          <Field label="Cylinders"><input type="number" min="2" value={size} onChange={(e) => setSize(e.target.value)} /></Field>
        </div>
        {directional && <Field label="Initial direction"><select value={dir} onChange={(e) => setDir(e.target.value)}><option value="up">Towards higher cylinders</option><option value="down">Towards lower cylinders</option></select></Field>}
        {(algo === 'cscan' || algo === 'clook') && <label className="check"><input type="checkbox" checked={jump} onChange={(e) => setJump(e.target.checked)} /> Count the return jump in total head movement</label>}
        <p className="muted small">SCAN and C-SCAN travel to the disk edge; LOOK and C-LOOK stop at the last request.</p>
      </section>
      <section className="sim-output">
        {out.error ? <ErrorBox>{out.error}</ErrorBox> : (
          <>
            <div className="metrics">
              <Metric label="Total head movement" value={out.data.r.total} unit=" cyl" />
              <Metric label="Average per request" value={fmt(out.data.r.average)} unit=" cyl" />
              <Metric label="Requests served" value={out.data.r.order.length} />
            </div>
            <div className="card">
              <h3>Head movement <span className="tag">{DISK_ALGOS[algo]}</span></h3>
              <HeadChart path={out.data.r.path} size={Number(size)} />
              <p className="muted small"><span className="dot dot-h" /> start &nbsp;<span className="dot" style={{ background: 'var(--b)' }} /> request served &nbsp;<span className="dot" style={{ background: 'var(--warn)' }} /> disk edge or return jump</p>
              <p className="small"><b>Service order:</b> {out.data.r.order.join(' → ')}</p>
            </div>
            <div className="card">
              <h3>Movement steps</h3>
              <DataTable head={['Step', 'From', 'To', 'Distance']} rows={out.data.r.moves.map((m, i) => [i + 1, m.from, m.to + (m.kind === 'jump' ? ' (jump)' : m.kind === 'edge' ? ' (edge)' : ''), m.distance])} />
            </div>
            <div className="card">
              <h3>Algorithm comparison</h3>
              <DataTable head={['Algorithm', 'Total movement', 'Average']} rows={out.data.all.map(([a, r]) => [DISK_ALGOS[a], r.total, fmt(r.average)])} />
            </div>
          </>
        )}
      </section>
    </div>
  );
}

/* ---------------- Segmentation ---------------- */
export function SegmentationSim() {
  const [table, setTable] = useState('1400, 1000; 6300, 400; 4300, 400; 3200, 1100; 4700, 1000');
  const [addrs, setAddrs] = useState('0:430, 1:10, 2:500, 3:400, 4:112');
  const out = useMemo(() => safe(() => translateSegments(parseMatrix(table, 'the segment table'), parsePairs(addrs))), [table, addrs]);
  return (
    <div className="sim-grid">
      <section className="card sim-inputs">
        <h3>Segmentation</h3>
        <Field label="Segment table" hint="One 'base, limit' pair per segment (segment 0 first). Separate rows with semicolons."><textarea rows="5" value={table} onChange={(e) => setTable(e.target.value)} /></Field>
        <Field label="Logical addresses" hint="Format segment:offset, for example 2:53"><textarea rows="3" value={addrs} onChange={(e) => setAddrs(e.target.value)} /></Field>
        <p className="muted small">Physical address = base + offset, valid only if offset &lt; limit.</p>
      </section>
      <section className="sim-output">
        {out.error ? <ErrorBox>{out.error}</ErrorBox> : (
          <>
            {out.data.overlaps.length > 0 && <Banner tone="bad" title="Overlapping segments">Segments {out.data.overlaps.join('; ')} overlap in physical memory.</Banner>}
            <div className="card">
              <h3>Segment table</h3>
              <DataTable head={['Segment', 'Base', 'Limit', 'Physical range']} rows={out.data.segs.map((g) => [g.seg, g.base, g.limit, `${g.base} – ${g.end}`])} />
            </div>
            <div className="card">
              <h3>Address translation</h3>
              <DataTable head={['Logical (s:d)', 'Result', 'Physical', 'Working']} rows={out.data.rows.map((r) => [`${r.s}:${r.d}`, <b key="r" className={r.ok ? 'text-ok' : 'text-bad'}>{r.ok ? 'Valid' : 'Trap'}</b>, r.ok ? r.phys : '—', r.note])} />
            </div>
          </>
        )}
      </section>
    </div>
  );
}

/* ---------------- Paged address translation ---------------- */
export function TranslationSim() {
  const [size, setSize] = useState(1024);
  const [table, setTable] = useState('5, 2, -, 7');
  const [addrs, setAddrs] = useState('100, 1500, 2100, 3500, 5000');
  const out = useMemo(() => safe(() => translatePages(Number(size), parseFrames(table), parseInts(addrs, 'logical addresses'))), [size, table, addrs]);
  return (
    <div className="sim-grid">
      <section className="card sim-inputs">
        <h3>Paged address translation</h3>
        <Field label="Page size (bytes)"><input type="number" min="1" value={size} onChange={(e) => setSize(e.target.value)} /></Field>
        <Field label="Page table" hint="Frame number for page 0, 1, 2 …; use - if the page is not in memory"><input value={table} onChange={(e) => setTable(e.target.value)} /></Field>
        <Field label="Logical addresses" hint="Comma or space separated"><textarea rows="3" value={addrs} onChange={(e) => setAddrs(e.target.value)} /></Field>
        <p className="muted small">page = address ÷ page size, offset = address mod page size, physical = frame × page size + offset.</p>
      </section>
      <section className="sim-output">
        {out.error ? <ErrorBox>{out.error}</ErrorBox> : (
          <div className="card">
            <h3>Translation results</h3>
            <DataTable head={['Logical', 'Page', 'Offset', 'Frame', 'Physical', 'Working']} rows={out.data.rows.map((r) => [r.a, r.page, r.offset, r.ok ? r.frame : '—', r.ok ? <b key="p" className="text-ok">{r.phys}</b> : <b key="p" className="text-bad">—</b>, r.note])} />
          </div>
        )}
      </section>
    </div>
  );
}
