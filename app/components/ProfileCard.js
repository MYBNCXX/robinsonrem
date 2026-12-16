'use client';
import { useRef } from 'react';
import { motion, useMotionTemplate, useMotionValue, useReducedMotion, useSpring } from 'motion/react';
import { Heart, Star } from 'lucide-react';
import { cdn, slug } from '../../lib/db';

export default function ProfileCard({ p, i, rating, count, fav, onFav, onOpen }) {
  const reduce = useReducedMotion();
  const ref = useRef(null);
  const rx = useSpring(0, { stiffness: 220, damping: 24, mass: 0.5 });
  const ry = useSpring(0, { stiffness: 220, damping: 24, mass: 0.5 });
  const mx = useMotionValue(-400);
  const my = useMotionValue(-400);
  const spotlight = useMotionTemplate`radial-gradient(380px circle at ${mx}px ${my}px, var(--spot), transparent 62%)`;

  const onMove = e => {
    if (reduce || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width;
    const py = (e.clientY - r.top) / r.height;
    mx.set(e.clientX - r.left);
    my.set(e.clientY - r.top);
    ry.set((px - 0.5) * 6);
    rx.set(-(py - 0.5) * 6);
  };
  const onLeave = () => { rx.set(0); ry.set(0); mx.set(-400); my.set(-400); };

  const meta = [p.category, p.city].filter(Boolean).join(' · ');
  const unavailable = p.available === false;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 26 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.94 }}
      transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1], delay: reduce ? 0 : Math.min(i, 7) * 0.05 }}
    >
      <motion.article
        ref={ref}
        className={`pcard${unavailable ? ' off' : ''}`}
        style={{ rotateX: rx, rotateY: ry, transformPerspective: 1000 }}
        onMouseMove={onMove}
        onMouseLeave={onLeave}
        onClick={() => onOpen(p)}
        onKeyDown={e => { if ((e.key === 'Enter' || e.key === ' ') && e.target === e.currentTarget) { e.preventDefault(); onOpen(p); } }}
        role="button"
        tabIndex={0}
        aria-label={`Voir le profil de ${p.name}`}
      >
        <motion.span className="spot" style={{ background: spotlight }} aria-hidden="true" />
        <div className="pimg" style={{ viewTransitionName: `pf-${slug(p.name)}` }}>
          {p.photo && <img src={cdn(p.photo, 560)} alt={p.name} loading="lazy" decoding="async" onLoad={e => e.currentTarget.classList.add('ld')} />}
          <div className="badges">
            {p.featured && <span className="badge gold"><Star size={11} fill="currentColor" strokeWidth={0} /> Vedette</span>}
            {unavailable && <span className="badge dark">Indisponible</span>}
          </div>
          <button
            type="button"
            className={`fav${fav ? ' on' : ''}`}
            onClick={e => { e.stopPropagation(); onFav(p.id); }}
            aria-label={fav ? `Retirer ${p.name} des favoris` : `Ajouter ${p.name} aux favoris`}
            aria-pressed={fav}
          >
            <Heart size={17} fill={fav ? 'currentColor' : 'none'} />
          </button>
          <div className="pmeta">
            <span className="pcat">{meta || 'Profil'}</span>
            <h3>{p.name}</h3>
            <div className="prow">
              {rating ? (
                <span className="prating"><Star size={12} fill="currentColor" strokeWidth={0} /> {rating} <i>({count})</i></span>
              ) : (
                <span className="prating new">Nouveau</span>
              )}
              {!unavailable && <span className="pdot">Disponible</span>}
            </div>
          </div>
        </div>
      </motion.article>
    </motion.div>
  );
}
