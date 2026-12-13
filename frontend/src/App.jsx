import React, { useEffect } from 'react';
import { APP } from './config.js';
import { useHash, useLocal } from './lib/storage.js';
import Home from './pages/Home.jsx';
import { TheoryList, TheoryReader } from './pages/Theory.jsx';
import Lab from './pages/Lab.jsx';
import Progress from './pages/Progress.jsx';

const NAV = [['/', 'Home'], ['/theory', 'Theory'], ['/lab', 'Lab'], ['/progress', 'Progress']];

export default function App() {
  const hash = useHash();
  const [theme, setTheme] = useLocal('theme', 'dark');
  const [done, setDone] = useLocal('done', {});
  const [bookmarks, setBookmarks] = useLocal('bookmarks', []);
  useEffect(() => { document.documentElement.dataset.theme = theme; }, [theme]);

  const [, section, arg] = hash.split('/');
  let page;
  if (section === 'theory') page = arg ? <TheoryReader id={arg} done={done} setDone={setDone} bookmarks={bookmarks} setBookmarks={setBookmarks} /> : <TheoryList done={done} bookmarks={bookmarks} />;
  else if (section === 'lab') page = <Lab sim={arg} />;
  else if (section === 'progress') page = <Progress done={done} setDone={setDone} bookmarks={bookmarks} setBookmarks={setBookmarks} />;
  else page = <Home done={done} bookmarks={bookmarks} />;
  const active = '/' + (section || '');

  return (
    <>
      <header className="topbar">
        <a className="logo" href="#/"><span className="logo-mark">Æ</span><span><b>{APP.name}</b><small>{APP.tagline}</small></span></a>
        <nav className="nav" aria-label="Main">
          {NAV.map(([to, label]) => <a key={to} href={`#${to}`} className={active === to ? 'active' : ''}>{label}</a>)}
        </nav>
        <button className="theme-btn" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')} aria-label="Toggle theme">{theme === 'dark' ? '☀' : '☾'}</button>
      </header>
      <main>{page}</main>
      <footer className="footer">{APP.name} · {APP.course} · Educational simulator</footer>
    </>
  );
}
