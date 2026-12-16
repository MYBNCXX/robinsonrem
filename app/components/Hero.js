'use client';
import { useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowRight, Sparkles } from 'lucide-react';
import HeroShots from './HeroShots';

const fmt0 = n => Number(n || 0).toLocaleString('fr-FR');
const fmt1 = n => Number(n || 0).toLocaleString('fr-FR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });

export default function Hero({ stats, photos = [], onExplore, onSteps }) {
  const reduce = useReducedMotion();
  const [magnet, setMagnet] = useState({ x: 0, y: 0 });
  const onBtnMove = e => {
    if (reduce) return;
    const r = e.currentTarget.getBoundingClientRect();
    setMagnet({ x: (e.clientX - r.left - r.width / 2) * 0.18, y: (e.clientY - r.top - r.height / 2) * 0.3 });
  };

  return (
    <header className="hero">
      <div className="hero-bg" aria-hidden="true">
        <span className="orb orb-1" /><span className="orb orb-2" /><span className="orb orb-3" />
        <span className="hero-dots" /><span className="hero-grain" />
      </div>

      <div className="hero-head">
        <span className="eyebrow"><Sparkles size={13} /> Sélection soignée · Disponibilités en temps réel</span>

        <h1 className="hero-title">
          <span className="line"><span className="line-in">Découvrez nos profils</span></span>
          <span className="line"><span className="line-in em">d’exception.</span></span>
        </h1>

        <HeroShots photos={photos} />
      </div>

      <p className="hero-sub">
        Une sélection soignée, des profils présentés avec soin et une réservation simple, discrète, confirmée par notre équipe.
      </p>

      <div className="hero-cta">
        <motion.a
          className="btn btn-lg"
          href="#profils"
          onClick={e => { e.preventDefault(); onExplore(); }}
          onMouseMove={onBtnMove}
          onMouseLeave={() => setMagnet({ x: 0, y: 0 })}
          animate={{ x: magnet.x, y: magnet.y }}
          transition={{ type: 'spring', stiffness: 260, damping: 18, mass: 0.4 }}
        >
          Explorer les profils <ArrowRight size={18} />
        </motion.a>
        <a className="btn btn-ghost btn-lg" href="#etapes" onClick={e => { e.preventDefault(); onSteps(); }}>Comment ça marche</a>
      </div>

      <div className="stats">
        <div className="stat"><b>{fmt0(stats.profiles)}</b><span>Profils</span></div>
        <div className="stat"><b>{fmt0(stats.available)}</b><span>Disponibles</span></div>
        <div className="stat"><b>{stats.reviews ? <>{fmt1(stats.rating)}<small>/5</small></> : '—'}</b><span>Note moyenne</span></div>
        <div className="stat"><b>{fmt0(stats.reviews)}</b><span>Avis clients</span></div>
      </div>
    </header>
  );
}
