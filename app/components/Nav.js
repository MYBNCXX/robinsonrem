'use client';
import { useEffect, useState } from 'react';
import { flushSync } from 'react-dom';
import { Moon, ShieldCheck, Sun } from 'lucide-react';
import Brand from './Brand';

export default function Nav({ admin }) {
  const [scrolled, setScrolled] = useState(false);
  const [theme, setTheme] = useState('light');

  useEffect(() => {
    setTheme(document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light');
    const onScroll = () => setScrolled(window.scrollY > 14);
    onScroll();
    addEventListener('scroll', onScroll, { passive: true });
    return () => removeEventListener('scroll', onScroll);
  }, []);

  const go = id => e => {
    e.preventDefault();
    const el = document.getElementById(id);
    if (!el) return;
    if (window.__lenis) window.__lenis.scrollTo(el, { offset: -76, duration: 1.25 });
    else el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const toggleTheme = e => {
    const cur = document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light';
    const next = cur === 'dark' ? 'light' : 'dark';
    const apply = () => {
      flushSync(() => { document.documentElement.dataset.theme = next; setTheme(next); });
      try { localStorage.setItem('np-theme', next); } catch {}
    };
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!document.startViewTransition || reduce) { apply(); return; }
    const x = e.clientX || innerWidth - 40, y = e.clientY || 30;
    const r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    const vt = document.startViewTransition(apply);
    vt.ready.then(() => {
      document.documentElement.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] },
        { duration: 560, easing: 'cubic-bezier(.16,1,.3,1)', pseudoElement: '::view-transition-new(root)' }
      );
    }).catch(() => {});
  };

  return (
    <nav className={`nav${scrolled ? ' sc' : ''}`} aria-label="Navigation principale">
      <a className="brand" href="#" aria-label="Nos profils — retour à l’accueil">
        <span className="brand-mark"><Brand size={18} /></span>
        <span className="brand-name">Nos profils</span>
      </a>
      {admin ? (
        <span className="admin-pill"><ShieldCheck size={14} /> Espace admin</span>
      ) : (
        <div className="nav-links">
          <a href="#profils" onClick={go('profils')}>Profils</a>
          <a href="#etapes" onClick={go('etapes')}>Comment ça marche</a>
        </div>
      )}
      <button type="button" className="icon-btn" onClick={toggleTheme} aria-label={theme === 'dark' ? 'Passer en thème clair' : 'Passer en thème sombre'} title="Changer de thème">
        {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
      </button>
    </nav>
  );
}
