'use client';
import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ChevronLeft, ChevronRight, X, ZoomIn } from 'lucide-react';
import { cdn } from '../../../lib/db';

const EASE = [0.16, 1, 0.3, 1];

/** Galerie du profil : image principale, miniatures et visionneuse plein écran (clavier + tactile). */
export default function Gallery({ images, name, vtName }) {
  const [i, setI] = useState(0);
  const [zoom, setZoom] = useState(-1);
  const [drag, setDrag] = useState(null);
  const closeRef = useRef(null);
  const max = images.length;
  const idx = Math.min(i, Math.max(0, max - 1));
  const active = images[idx];
  const open = zoom >= 0 && !!images[zoom];

  const step = d => setZoom(z => (max ? (z + d + max) % max : z));

  useEffect(() => {
    if (!open) return;
    const prev = document.activeElement;
    document.documentElement.classList.add('locked');
    window.__lenis?.stop();
    const t = setTimeout(() => closeRef.current?.focus({ preventScroll: true }), 60);
    const onKey = e => {
      if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); setZoom(-1); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); step(1); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); step(-1); }
    };
    addEventListener('keydown', onKey, true);
    return () => {
      clearTimeout(t);
      removeEventListener('keydown', onKey, true);
      document.documentElement.classList.remove('locked');
      window.__lenis?.start();
      if (prev && typeof prev.focus === 'function') prev.focus({ preventScroll: true });
    };
  }, [open, max]);

  if (!active) return null;
  const zoomed = open ? images[zoom] : null;

  return (
    <>
      <div className="gallery pf-gallery">
        <button
          type="button"
          className="gmain"
          style={vtName && idx === 0 ? { viewTransitionName: vtName } : undefined}
          onClick={() => setZoom(idx)}
          aria-label={`Agrandir la photo de ${name}`}
        >
          <img
            key={active}
            src={cdn(active, 1100)}
            alt={name}
            fetchPriority="high"
            ref={el => { if (el && el.complete && el.naturalWidth) el.classList.add('ld'); }}
            onLoad={e => e.currentTarget.classList.add('ld')}
          />
          <span className="zhint"><ZoomIn size={14} /> Agrandir</span>
        </button>
        {max > 1 && (
          <div className="gthumbs">
            {images.map((u, k) => (
              <button type="button" key={u + k} className={`gthumb${k === idx ? ' on' : ''}`} onClick={() => setI(k)} aria-label={`Photo ${k + 1} sur ${max}`} aria-current={k === idx}>
                <img src={cdn(u, 200)} alt="" loading="lazy" decoding="async" />
              </button>
            ))}
          </div>
        )}
      </div>

      <AnimatePresence>
        {zoomed && (
          <motion.div
            key="zoom"
            className="zoom"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}
            onClick={() => setZoom(-1)}
            onTouchStart={e => setDrag(e.touches[0]?.clientX ?? null)}
            onTouchEnd={e => {
              if (drag == null || max < 2) return;
              const dx = (e.changedTouches[0]?.clientX ?? drag) - drag;
              if (Math.abs(dx) > 48) step(dx < 0 ? 1 : -1);
              setDrag(null);
            }}
            role="dialog" aria-modal="true" aria-label={`Photo de ${name}`}
          >
            <motion.img
              key={zoom}
              src={cdn(zoomed, 1600)}
              alt={`${name} — photo ${zoom + 1}`}
              initial={{ scale: 0.94, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.96, opacity: 0 }}
              transition={{ duration: 0.35, ease: EASE }}
            />
            {max > 1 && <span className="zoom-count">{zoom + 1} / {max}</span>}
            {max > 1 && (
              <>
                <button type="button" className="zoom-nav zoom-prev" onClick={e => { e.stopPropagation(); step(-1); }} aria-label="Photo précédente">
                  <ChevronLeft size={22} />
                </button>
                <button type="button" className="zoom-nav zoom-next" onClick={e => { e.stopPropagation(); step(1); }} aria-label="Photo suivante">
                  <ChevronRight size={22} />
                </button>
              </>
            )}
            <button ref={closeRef} type="button" className="icon-btn zoom-x" onClick={e => { e.stopPropagation(); setZoom(-1); }} aria-label="Fermer l’agrandissement">
              <X size={22} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
