import { createClient } from '@supabase/supabase-js';
export const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://x.supabase.co', process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'x');
export const money = n => {
  const v = Number(n) || 0;
  const frac = Number.isInteger(v) ? 0 : 2;
  return v.toLocaleString('fr-FR', { style: 'currency', currency: 'EUR', minimumFractionDigits: frac, maximumFractionDigits: 2 });
};
export const ok = r => { if (r.error) throw r.error; return r.data; };
export const slug = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
export const rating = (sum, n) => (sum / n).toFixed(1).replace('.', ',');
export const dayLabel = d => {
  if (!d) return '';
  const s = new Date(d + 'T00:00:00').toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });
  return s.charAt(0).toUpperCase() + s.slice(1);
};
/** Ajoute des transformations Cloudinary (format auto, qualité auto, largeur) aux URLs d'upload brutes. */
export const cdn = (u, w = 600) =>
  typeof u === 'string' && u.includes('/upload/') && !/\/upload\/[^v]/.test(u)
    ? u.replace('/upload/', `/upload/f_auto,q_auto,c_fill,g_auto,w_${w}/`)
    : u;
