'use client';
import { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

const WD = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'];
const MONTHS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
const pad = n => String(n).padStart(2, '0');
const ymd = (y, m, d) => `${y}-${pad(m + 1)}-${pad(d)}`;
const parse = s => { const [y, m, d] = String(s).split('-').map(Number); return new Date(y, m - 1, d); };

/** Calendrier mensuel accessible ; la valeur est transmise au formulaire via un champ caché. */
export default function Calendar({ value, onChange, min, max, name = 'day' }) {
  const selected = value || '';
  const base = parse(selected || min);
  const [view, setView] = useState({ y: base.getFullYear(), m: base.getMonth() });

  const minD = parse(min), maxD = parse(max);
  const cur = view.y * 12 + view.m;
  const minMonth = minD.getFullYear() * 12 + minD.getMonth();
  const maxMonth = maxD.getFullYear() * 12 + maxD.getMonth();
  const startIdx = (new Date(view.y, view.m, 1).getDay() + 6) % 7;
  const daysInMonth = new Date(view.y, view.m + 1, 0).getDate();
  const cells = [...Array(startIdx).fill(null), ...Array.from({ length: daysInMonth }, (_, i) => i + 1)];

  const shift = delta => setView(v => {
    const x = v.y * 12 + v.m + delta;
    return { y: Math.floor(x / 12), m: ((x % 12) + 12) % 12 };
  });

  return (
    <div className="cal">
      <div className="cal-top">
        <button type="button" className="cal-nav" onClick={() => shift(-1)} disabled={cur <= minMonth} aria-label="Mois précédent">
          <ChevronLeft size={17} />
        </button>
        <span className="cal-title" aria-live="polite">{MONTHS[view.m]} {view.y}</span>
        <button type="button" className="cal-nav" onClick={() => shift(1)} disabled={cur >= maxMonth} aria-label="Mois suivant">
          <ChevronRight size={17} />
        </button>
      </div>
      <div className="cal-grid" role="group" aria-label={`Calendrier — ${MONTHS[view.m]} ${view.y}`}>
        {WD.map(w => <span key={w} className="cal-wd" aria-hidden="true">{w}</span>)}
        {cells.map((d, i) => {
          if (!d) return <span key={`e${i}`} className="cal-empty" aria-hidden="true" />;
          const date = new Date(view.y, view.m, d);
          const val = ymd(view.y, view.m, d);
          const off = date < minD || date > maxD;
          const on = val === selected;
          const isToday = val === min;
          return (
            <button
              key={val}
              type="button"
              className={`cal-day${on ? ' on' : ''}${isToday ? ' today' : ''}`}
              disabled={off}
              aria-pressed={on}
              aria-current={isToday ? 'date' : undefined}
              aria-label={date.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
              onClick={() => onChange(val)}
            >
              {d}
            </button>
          );
        })}
      </div>
      <input type="hidden" name={name} value={selected} />
    </div>
  );
}
