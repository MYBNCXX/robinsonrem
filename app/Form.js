'use client';
import { useState } from 'react';
import { useToast } from './components/Toast';

export default function Form({ onSend, label, className = '', children, ...p }) {
  const [busy, set] = useState(false);
  const { toast } = useToast();
  return (
    <form
      className={`form ${className}`}
      {...p}
      onSubmit={async e => {
        e.preventDefault();
        if (busy) return;
        const f = e.currentTarget;
        set(true);
        try {
          const { website, ...v } = Object.fromEntries(new FormData(f));
          if (!website) await onSend(v, f);
        } catch (x) {
          toast('Erreur : ' + (x?.message || x?.text || 'une erreur est survenue'), 'err');
        } finally {
          set(false);
        }
      }}
    >
      {children}
      <input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" style={{ position: 'absolute', left: '-9999px', width: 1, height: 1, opacity: 0 }} />
      <button className="btn" type="submit" disabled={busy}>
        {busy && <span className="spinner" aria-hidden="true" />}{label}
      </button>
    </form>
  );
}
