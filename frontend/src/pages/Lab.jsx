import React from 'react';
import { BankerSim, DiningSim, DiskSim, FileSim, IpcSim, MemorySim, PagingSim, SchedulingSim, SegmentationSim, TranslationSim } from '../components/Sims.jsx';

export const SIMS = [
  { id: 'scheduling', label: 'CPU Scheduling', blurb: 'FCFS, SJF, SRTF, Priority (both modes) and Round Robin with Gantt chart and metrics.', C: SchedulingSim },
  { id: 'paging', label: 'Page Replacement', blurb: 'FIFO, LRU and Optimal with a frame-by-frame trace.', C: PagingSim },
  { id: 'banker', label: "Banker's Algorithm", blurb: 'Safety check, Need matrix and resource-request testing.', C: BankerSim },
  { id: 'memory', label: 'Memory Allocation', blurb: 'First, Best and Worst Fit with fragmentation analysis.', C: MemorySim },
  { id: 'translation', label: 'Paged Address Translation', blurb: 'Split logical addresses into page and offset and find the physical address.', C: TranslationSim },
  { id: 'segmentation', label: 'Segmentation', blurb: 'Segment table lookup with limit checking and traps.', C: SegmentationSim },
  { id: 'ipc', label: 'IPC: Producer–Consumer', blurb: 'Bounded buffer controlled by semaphores.', C: IpcSim },
  { id: 'dining', label: 'Dining Philosophers', blurb: 'See deadlock happen, then break it.', C: DiningSim },
  { id: 'disk', label: 'Disk Scheduling', blurb: 'FCFS, SSTF, SCAN, C-SCAN, LOOK and C-LOOK with a head-movement chart.', C: DiskSim },
  { id: 'files', label: 'File Allocation', blurb: 'Contiguous, linked and indexed allocation on a disk map.', C: FileSim },
];

export default function Lab({ sim }) {
  const cur = SIMS.find((s) => s.id === sim);
  return (
    <div className="page">
      <div className="page-head"><div><span className="eyebrow">Practical laboratory</span><h1>{cur ? cur.label : 'Choose a simulator'}</h1>{cur && <p className="muted">{cur.blurb}</p>}</div></div>
      <nav className="subtabs" aria-label="Simulators">
        {SIMS.map((s) => <a key={s.id} href={`#/lab/${s.id}`} className={s.id === sim ? 'active' : ''}>{s.label}</a>)}
      </nav>
      {cur ? <cur.C /> : (
        <div className="topic-grid">{SIMS.map((s) => <a key={s.id} href={`#/lab/${s.id}`} className="card topic-card"><h3>{s.label}</h3><p>{s.blurb}</p></a>)}</div>
      )}
      <p className="muted small note">Educational models implemented in JavaScript. They do not run real kernel code. Check the assumptions against your instructor's conventions.</p>
    </div>
  );
}
