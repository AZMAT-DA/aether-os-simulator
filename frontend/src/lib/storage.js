import { useEffect, useState } from 'react';
import { APP } from '../config.js';

export function useLocal(key, initial) {
  const k = APP.storagePrefix + key;
  const [value, setValue] = useState(() => {
    try { const s = localStorage.getItem(k); return s ? JSON.parse(s) : initial; } catch { return initial; }
  });
  useEffect(() => { try { localStorage.setItem(k, JSON.stringify(value)); } catch { /* storage unavailable */ } }, [k, value]);
  return [value, setValue];
}

export function useHash() {
  const read = () => window.location.hash.replace(/^#/, '') || '/';
  const [hash, setHash] = useState(read);
  useEffect(() => {
    const on = () => { setHash(read()); window.scrollTo(0, 0); };
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);
  return hash;
}
