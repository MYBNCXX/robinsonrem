'use client';
import { useEffect, useState } from 'react';
import { ShieldCheck } from 'lucide-react';
import Brand from './Brand';
import ThemeToggle from './ThemeToggle';

export default function Nav({ admin }) {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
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
      <ThemeToggle />
    </nav>
  );
}
