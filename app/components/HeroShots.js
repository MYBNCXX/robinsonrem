'use client';
import { useEffect, useState } from 'react';

const DELAY = 4000;

/** Petit aperçu photo dans le hero : jusqu’à 4 photos, changement automatique toutes les 4 s. */
export default function HeroShots({ photos = [] }) {
  const [i, setI] = useState(0);

  useEffect(() => {
    if (photos.length < 2) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const id = setInterval(() => setI(v => (v + 1) % photos.length), DELAY);
    return () => clearInterval(id);
  }, [photos.length]);

  if (!photos.length) return null;
  const cur = i % photos.length;

  return (
    <div className="hero-shots" role="group" aria-label="Aperçu des profils">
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
      {photos.length > 1 && (
        <div className="hero-shots-dots">
          {photos.map((ph, k) => (
            <button
              key={k}
              type="button"
              className={k === cur ? 'on' : ''}
              onClick={() => setI(k)}
              aria-label={`Voir la photo ${k + 1} : ${ph.name}`}
              aria-current={k === cur}
            />
          ))}
        </div>
      )}
    </div>
  );
}
