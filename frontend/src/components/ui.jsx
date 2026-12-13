import React from 'react';

export const COLORS = ['#22d3ee', '#a78bfa', '#34d399', '#fbbf24', '#fb7185', '#60a5fa', '#f472b6', '#a3e635', '#fb923c', '#2dd4bf'];
export const colorFor = (i) => COLORS[i % COLORS.length];

export function Field({ label, hint, children }) {
  return (
    <label className="field">
      <span className="field-label">{label}</span>
      {children}
      {hint && <span className="field-hint">{hint}</span>}
    </label>
  );
}

export function Metric({ label, value, unit }) {
  return (
    <div className="metric">
      <span className="metric-label">{label}</span>
      <strong>{value}{unit && <small>{unit}</small>}</strong>
    </div>
  );
}

export function ErrorBox({ children }) {
  return <div className="alert alert-error" role="alert"><b>Check your input</b><span>{children}</span></div>;
}

export function DataTable({ head, rows }) {
  return (
    <div className="table-wrap">
      <table>
        <thead><tr>{head.map((h) => <th key={h}>{h}</th>)}</tr></thead>
        <tbody>{rows.map((r, i) => <tr key={i}>{r.map((c, j) => <td key={j}>{c}</td>)}</tr>)}</tbody>
      </table>
    </div>
  );
}

export function Gantt({ timeline, pids }) {
  const total = timeline.length ? timeline[timeline.length - 1].end - timeline[0].start : 1;
  const base = timeline.length ? timeline[0].start : 0;
  return (
    <div className="gantt" aria-label="Gantt chart">
      <div className="gantt-track">
        {timeline.map((b, i) => (
          <div key={i} className={`gantt-block ${b.pid === 'Idle' ? 'idle' : ''}`}
            style={{ flexGrow: b.end - b.start, flexBasis: 0, minWidth: 34, background: b.pid === 'Idle' ? undefined : colorFor(pids.indexOf(b.pid)) }}
            title={`${b.pid}: ${b.start} → ${b.end}`}>
            <span>{b.pid}</span>
            <i>{b.start}</i>
            {i === timeline.length - 1 && <i className="gantt-end">{b.end}</i>}
          </div>
        ))}
      </div>
      <p className="muted small">Total span: {total} time units (t={base} to t={base + total}).</p>
    </div>
  );
}

export function Banner({ tone = 'ok', title, children }) {
  return <div className={`alert alert-${tone}`}><b>{title}</b>{children && <span>{children}</span>}</div>;
}

export function fmt(n, d = 2) { return Number.isInteger(n) ? String(n) : n.toFixed(d); }
