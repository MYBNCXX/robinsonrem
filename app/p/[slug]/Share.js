'use client';
import { useEffect, useRef, useState } from 'react';
import { Check, Share2 } from 'lucide-react';
import { copyText } from '../../../lib/copy';

/** Bouton de partage : feuille native si disponible, sinon copie du lien. */
export default function Share({ url, title }) {
  const [state, setState] = useState('idle'); // idle | copied | manual
  const timer = useRef(null);

  useEffect(() => () => clearTimeout(timer.current), []);

  const onClick = async () => {
    if (navigator.share) {
      try { await navigator.share({ title, text: `${title} — Nos profils`, url }); return; }
      catch (e) { if (e?.name === 'AbortError') return; }
    }
    const done = await copyText(url);
    setState(done ? 'copied' : 'manual');
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setState('idle'), done ? 2600 : 9000);
  };

  return (
    <>
      <button type="button" className="btn btn-ghost btn-lg" onClick={onClick} aria-label="Partager ce profil">
        {state === 'copied' ? <Check size={18} /> : <Share2 size={18} />}
        {state === 'copied' ? 'Lien copié' : 'Partager'}
      </button>
      {state === 'manual' && <span className="pf-share-msg" role="status">Copie ce lien : {url}</span>}
      {state === 'copied' && <span className="pf-share-msg" role="status" aria-live="polite">Lien copié dans le presse-papiers.</span>}
    </>
  );
}
