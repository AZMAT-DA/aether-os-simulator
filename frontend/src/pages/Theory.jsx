import React, { useState } from 'react';
import { TOPICS, getTopic } from '../data/curriculum.js';
import { SIMS } from './Lab.jsx';

export function TheoryList({ done, bookmarks }) {
  const [q, setQ] = useState('');
  const list = TOPICS.filter((t) => (t.title + t.summary).toLowerCase().includes(q.toLowerCase()));
  return (
    <div className="page">
      <div className="page-head"><div><span className="eyebrow">Theory library</span><h1>Understand the concepts</h1></div>
        <input className="search" placeholder="Search topics…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search topics" /></div>
      <div className="topic-grid">
        {list.map((t) => {
          const d = (done[t.id] || []).length;
          return (
            <a key={t.id} className="card topic-card" href={`#/theory/${t.id}`}>
              <div className="row-between"><span className="topic-icon">{t.icon}</span>{bookmarks.includes(t.id) && <span className="tag">★ Saved</span>}</div>
              <h3>{t.title}</h3><p>{t.summary}</p>
              <div className="bar-mini"><i style={{ width: `${(d / t.concepts.length) * 100}%` }} /></div>
              <small>{d}/{t.concepts.length} concepts · {t.minutes} min read</small>
            </a>
          );
        })}
        {!list.length && <p className="muted">No topics match “{q}”.</p>}
      </div>
    </div>
  );
}

export function TheoryReader({ id, done, setDone, bookmarks, setBookmarks }) {
  const t = getTopic(id);
  if (!t) return <div className="page"><p>Topic not found. <a href="#/theory">Back to library</a></p></div>;
  const idx = TOPICS.indexOf(t);
  const next = TOPICS[idx + 1], prev = TOPICS[idx - 1];
  const mine = done[t.id] || [];
  const toggle = (c) => setDone({ ...done, [t.id]: mine.includes(c) ? mine.filter((x) => x !== c) : [...mine, c] });
  const saved = bookmarks.includes(t.id);
  return (
    <div className="page reader">
      <article className="card article">
        <a href="#/theory" className="link">← Library</a>
        <div className="row-between">
          <div><span className="eyebrow">Topic {idx + 1} of {TOPICS.length} · {t.minutes} min</span><h1>{t.title}</h1></div>
          <button className={`btn ${saved ? 'btn-primary' : 'btn-ghost'}`} onClick={() => setBookmarks(saved ? bookmarks.filter((b) => b !== t.id) : [...bookmarks, t.id])}>{saved ? '★ Saved' : '☆ Bookmark'}</button>
        </div>
        <p className="lead">{t.summary}</p>
        {t.sections.map((s) => (
          <section key={s.h} id={s.h}>
            <h2>{s.h}</h2>
            {s.p.map((x, i) => <p key={i}>{x}</p>)}
            {s.bullets && <ul>{s.bullets.map((b) => <li key={b}>{b}</li>)}</ul>}
            {s.code && <pre><code>{s.code}</code></pre>}
          </section>
        ))}
        {(t.labs || []).map((id) => { const sim = SIMS.find((x) => x.id === id); return sim && <a key={id} className="callout" href={`#/lab/${id}`}><b>Try it yourself: {sim.label} →</b><span>{sim.blurb}</span></a>; })}
        <div className="row-between pager">
          {prev ? <a className="btn btn-ghost" href={`#/theory/${prev.id}`}>← {prev.title}</a> : <span />}
          {next ? <a className="btn btn-primary" href={`#/theory/${next.id}`}>{next.title} →</a> : <span />}
        </div>
      </article>
      <aside className="side">
        <div className="card">
          <h3>Concept checklist</h3>
          <p className="muted small">{mine.length}/{t.concepts.length} complete</p>
          {t.concepts.map((c) => <label key={c} className="check"><input type="checkbox" checked={mine.includes(c)} onChange={() => toggle(c)} /> {c}</label>)}
        </div>
        <div className="card toc"><h3>On this page</h3>{t.sections.map((s) => <a key={s.h} href={`#/theory/${t.id}`} onClick={(e) => { e.preventDefault(); document.getElementById(s.h)?.scrollIntoView({ behavior: 'smooth' }); }}>{s.h}</a>)}</div>
      </aside>
    </div>
  );
}
