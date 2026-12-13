import React from 'react';
import { TOPICS, TOTAL_CONCEPTS } from '../data/curriculum.js';

export default function Progress({ done, setDone, bookmarks, setBookmarks }) {
  const count = Object.values(done).reduce((s, a) => s + a.length, 0);
  const pct = Math.round((count / TOTAL_CONCEPTS) * 100);
  return (
    <div className="page">
      <div className="page-head"><div><span className="eyebrow">Your progress</span><h1>Learning dashboard</h1></div></div>
      <div className="grid-2">
        <div className="card ring-card">
          <div className="ring" style={{ '--p': pct }}><strong>{pct}%</strong></div>
          <div><h3>{count} of {TOTAL_CONCEPTS} concepts</h3><p className="muted">Progress is saved in this browser only.</p>
            <button className="btn btn-ghost" onClick={() => { if (window.confirm('Reset all progress and bookmarks?')) { setDone({}); setBookmarks([]); } }}>Reset progress</button></div>
        </div>
        <div className="card"><h3>Bookmarks</h3>
          {bookmarks.length ? bookmarks.map((b) => { const t = TOPICS.find((x) => x.id === b); return t && <a key={b} className="list-link" href={`#/theory/${b}`}>★ {t.title}</a>; }) : <p className="muted">No bookmarks yet. Open a topic and press “Bookmark”.</p>}
        </div>
      </div>
      <div className="card"><h3>By topic</h3>
        {TOPICS.map((t) => { const d = (done[t.id] || []).length; return (
          <a key={t.id} className="prog-row" href={`#/theory/${t.id}`}><span>{t.title}</span><div className="bar-mini"><i style={{ width: `${(d / t.concepts.length) * 100}%` }} /></div><small>{d}/{t.concepts.length}</small></a>
        ); })}
      </div>
    </div>
  );
}
