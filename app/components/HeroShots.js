'use client';
import { useEffect, useState } from 'react';

const DELAY = 4000;
/* Arrondis organiques : la forme du cadre change en douceur à chaque photo. */
const SHAPES = [
  '46% 34% 42% 38% / 44% 38% 34% 46%',
  '36% 46% 38% 42% / 40% 46% 42% 34%',
  '42% 38% 46% 36% / 36% 40% 46% 42%',
  '38% 42% 36% 46% / 46% 34% 38% 40%',
];

/** Aperçu photo dans le hero : jusqu’à 4 photos, changement automatique toutes les 4 s. */
export default function HeroShots({ photos = [] }) {
  const [i, setI] = useState(0);
  const [cycle, setCycle] = useState(0);

  useEffect(() => {
    if (photos.length < 2) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const id = setInterval(() => setI(v => (v + 1) % photos.length), DELAY);
    return () => clearInterval(id);
  }, [photos.length, cycle]);

  if (!photos.length) return null;
  const cur = i % photos.length;
  const shape = SHAPES[cur % SHAPES.length];

  return (
    <div className="hero-shots" role="group" aria-label="Aperçu des profils">
      <div className="hero-shots-stage">
        <span className="hero-shots-glow" aria-hidden="true" />
        <div className="hero-shots-deck" style={{ borderRadius: shape }}>
          <span className="hero-shots-halo" aria-hidden="true" />
          <span className="hero-shots-card c1" aria-hidden="true" />
          <span className="hero-shots-card c2" aria-hidden="true" />
          <div className="hero-shots-frame">
            {photos.map((ph, k) => (
              <img
                key={ph.src + k}
                src={ph.src}
                alt={k === cur ? `Aperçu du profil ${ph.name}` : ''}
                aria-hidden={k !== cur}
                className={k === cur ? 'on' : ''}
                draggable="false"
                decoding="async"
              />
            ))}
            {photos.length > 1 && (
              <span className="hero-shots-count" aria-hidden="true">{cur + 1} / {photos.length}</span>
            )}
          </div>
        </div>
      </div>
      {photos.length > 1 && (
        <div className="hero-shots-dots">
          {photos.map((ph, k) => (
            <button
              key={k}
              type="button"
              className={k === cur ? 'on' : ''}
              onClick={() => { setI(k); setCycle(c => c + 1); }}
              aria-label={`Voir la photo ${k + 1} : ${ph.name}`}
              aria-current={k === cur}
            >
              {k === cur && <i key={`${cur}-${cycle}`} className="hero-shots-fill" aria-hidden="true" />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
