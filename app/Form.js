'use client';
import { useState } from 'react';
export default function Form({ onSend, label, children, ...p }) {
  const [busy, set] = useState(false);
  return <form {...p} onSubmit={async e => {
    e.preventDefault(); const f = e.currentTarget; set(true);
    try { const { website, ...v } = Object.fromEntries(new FormData(f)); if (!website) await onSend(v, f); } catch (x) { alert('Erreur : ' + (x.message || x.text)); }
    set(false);
  }}>{children}<input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" style={{ position: 'absolute', left: '-9999px' }} /><button className="btn" disabled={busy}>{label}</button></form>;
}
