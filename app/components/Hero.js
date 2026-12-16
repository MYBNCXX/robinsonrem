'use client';
import { useEffect, useRef, useState } from 'react';
import { animate, motion, useInView, useReducedMotion } from 'motion/react';
import { ArrowRight, Sparkles } from 'lucide-react';

const EASE = [0.16, 1, 0.3, 1];
const container = { hidden: {}, show: { transition: { staggerChildren: 0.1, delayChildren: 0.05 } } };
const lineV = { hidden: { y: '118%', rotate: 2 }, show: { y: '0%', rotate: 0, transition: { duration: 1.05, ease: EASE } } };

function Counter({ to, decimals = 0 }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-40px' });
  const reduce = useReducedMotion();
  const [v, setV] = useState(0);
  useEffect(() => {
    if (!inView) return;
    if (reduce) { setV(to); return; }
    const c = animate(0, to, { duration: 1.6, ease: EASE, onUpdate: x => setV(x) });
    return () => c.stop();
  }, [inView, to, reduce]);
  return <span ref={ref}>{v.toLocaleString('fr-FR', { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}</span>;
}

export default function Hero({ stats, onExplore, onSteps }) {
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

      <motion.span className="eyebrow" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease: EASE }}>
        <Sparkles size={13} /> Sélection soignée · Disponibilités en temps réel
      </motion.span>

      <motion.h1 className="hero-title" variants={container} initial="hidden" animate="show">
        <span className="line"><motion.span className="line-in" variants={lineV}>Découvrez nos profils</motion.span></span>
        <span className="line"><motion.span className="line-in em" variants={lineV}>d’exception.</motion.span></span>
      </motion.h1>

      <motion.p className="hero-sub" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.45, ease: EASE }}>
        Une sélection soignée, des profils présentés avec soin et une réservation simple, discrète, confirmée par notre équipe.
      </motion.p>

      <motion.div className="hero-cta" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.58, ease: EASE }}>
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
      </motion.div>

      <motion.div className="stats" initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, delay: 0.72, ease: EASE }}>
        <div className="stat"><b><Counter to={stats.profiles} /></b><span>Profils</span></div>
        <div className="stat"><b><Counter to={stats.available} /></b><span>Disponibles</span></div>
        <div className="stat"><b>{stats.reviews ? <><Counter to={stats.rating} decimals={1} /><small>/5</small></> : '—'}</b><span>Note moyenne</span></div>
        <div className="stat"><b><Counter to={stats.reviews} /></b><span>Avis clients</span></div>
      </motion.div>
    </header>
  );
}
