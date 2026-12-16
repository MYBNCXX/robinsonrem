import { cache } from 'react';
import { db, ok, slug } from './db';

/** Catalogue complet (profils, avis, durées, tickets) — mémoïsé par requête. */
export const getCatalog = cache(async () => {
  try {
    if (process.env.NEXT_PUBLIC_DEMO === '1') {
      const { demo } = await import('./demo');
      return demo();
    }
    const tables = ['profiles', 'reviews', 'durations', 'tickets'];
    const rows = await Promise.all(tables.map(async t => ok(await db.from(t).select('*'))));
    return Object.fromEntries(tables.map((t, i) => [t, rows[i] || []]));
  } catch {
    return { profiles: [], reviews: [], durations: [], tickets: [] };
  }
});

const num = v => (Number.isFinite(Number(v)) ? Number(v) : 0);

/** Profil public + ses avis approuvés, ses statistiques et des profils à découvrir. */
export const getProfile = cache(async s => {
  const cat = await getCatalog();
  const p = cat.profiles.find(x => slug(x.name) === s);
  if (!p) return null;

  const stats = {};
  for (const r of cat.reviews) {
    if (!r.approved) continue;
    const o = (stats[r.profile_id] ||= { sum: 0, n: 0 });
    o.sum += num(r.rating); o.n += 1;
  }

  const reviews = cat.reviews
    .filter(r => r.profile_id === p.id && r.approved)
    .sort((a, b) => new Date(b.created_at || 0) - new Date(a.created_at || 0));
  const st = stats[p.id] || { sum: 0, n: 0 };
  const available = p.available !== false;
  const others = cat.profiles
    .filter(x => x.id !== p.id)
    .sort((a, b) =>
      (Number(b.available !== false) - Number(a.available !== false)) ||
      (Number(b.category === p.category) - Number(a.category === p.category)) ||
      (Number(!!b.featured) - Number(!!a.featured)) ||
      ((stats[b.id]?.sum || 0) / (stats[b.id]?.n || 1)) - ((stats[a.id]?.sum || 0) / (stats[a.id]?.n || 1)))
    .slice(0, 4);

  return {
    p, slug: slug(p.name), reviews, stats, avg: st.sum, count: st.n, available, others,
    images: [...new Set([p.photo, ...(p.photos || [])].filter(Boolean))],
    wa: ((p.whatsapp || process.env.NEXT_PUBLIC_WHATSAPP || '')).replace(/\D/g, ''),
  };
});
