import React from 'react';
import { APP } from '../config.js';
import { TOPICS, TOTAL_CONCEPTS } from '../data/curriculum.js';
import { SIMS } from './Lab.jsx';

export default function Home({ done, bookmarks }) {
  const count = Object.values(done).reduce((s, a) => s + a.length, 0);
  const pct = Math.round((count / TOTAL_CONCEPTS) * 100);
  return (
    <div className="page">
      <section className="hero">
        <div className="hero-copy">
          <span className="eyebrow">{APP.course}</span>
          <h1>Operating systems, <em>made visible.</em></h1>
          <p>Read the theory, then run the algorithms yourself. {APP.name} turns schedulers, page tables, deadlocks and file systems into interactive simulations you can tweak and compare.</p>
          <div className="btn-row">
            <a className="btn btn-primary" href="#/theory">Start learning</a>
            <a className="btn btn-ghost" href="#/lab/scheduling">Open the lab</a>
          </div>
        </div>
        <div className="hero-art" aria-hidden="true">
          <div className="chip-grid">{Array.from({ length: 16 }).map((_, i) => <span key={i} style={{ animationDelay: `${i * 0.18}s` }} />)}</div>
          <div className="term"><b>$</b> run --algo rr --quantum 2<br /><span>▮▮ P1 ▮▮ P2 ▮▮ P3 ▮▮ P1 …</span><br /><b>avg wait</b> 9.75</div>
        </div>
      </section>

      <section className="stat-row">
        <div className="card stat"><strong>{TOPICS.length}</strong><span>Theory topics</span></div>
        <div className="card stat"><strong>{SIMS.length}</strong><span>Simulators</span></div>
        <div className="card stat"><strong>{count}/{TOTAL_CONCEPTS}</strong><span>Concepts mastered</span></div>
        <div className="card stat"><strong>{bookmarks.length}</strong><span>Bookmarks</span></div>
      </section>

      <div className="section-head"><h2>Curriculum</h2><a href="#/theory" className="link">See all →</a></div>
      <div className="topic-grid">
        {TOPICS.slice(0, 6).map((t) => {
          const d = (done[t.id] || []).length;
          return (
            <a key={t.id} className="card topic-card" href={`#/theory/${t.id}`}>
              <span className="topic-icon">{t.icon}</span>
              <h3>{t.title}</h3>
              <p>{t.summary}</p>
              <div className="bar-mini"><i style={{ width: `${(d / t.concepts.length) * 100}%` }} /></div>
              <small>{d}/{t.concepts.length} concepts · {t.minutes} min</small>
            </a>
          );
        })}
      </div>
      <p className="muted small center">Overall progress: {pct}%</p>
    </div>
  );
}
