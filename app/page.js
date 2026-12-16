'use client';
import { useEffect, useState } from 'react';
import emailjs from '@emailjs/browser';
import { db, money, ok, slug } from '../lib/db';
import Form from './Form';
import Admin from './Admin';

const Options = ({ list }) => <><option value="">Choisir…</option>{list.map(x => <option key={x.id} value={x.id}>{x.name} — {money(x.price)}</option>)}</>;

const HOURS = Array.from({ length: 13 }, (_, i) => String(i + 9).padStart(2, '0') + ':00');

export default function Page() {
  const [D, setD] = useState(null), [error, setError] = useState(false), [admin, setAdmin] = useState(false);
  const [m, open] = useState(null), [q, setQ] = useState(''), [cat, setCat] = useState(''), [city, setCity] = useState(''), [taken, setTaken] = useState([]), [day, setDay] = useState(''), [zoom, setZoom] = useState(null), [leaving, setLeaving] = useState(false), [ticket, setTicket] = useState('');
  const load = async () => {
    try {
      const t = ['profiles', 'durations', 'tickets', 'reviews'];
      const r = await Promise.all(t.map(async n => ok(await db.from(n).select('*'))));
      setD(Object.fromEntries(t.map((n, i) => [n, r[i]])));
    } catch { setError(true); }
  };
  useEffect(() => {
    load();
    const hash = () => setAdmin(location.hash === '#admin');
    const navFx = () => document.querySelector('nav').classList.toggle('sc', scrollY > 10);
    const scroll = () => document.getElementById('bar').style.transform = `scaleX(${scrollY / (document.body.scrollHeight - innerHeight || 1)})`;
    hash(); addEventListener('hashchange', hash); addEventListener('scroll', scroll); addEventListener('scroll', navFx);
    return () => { removeEventListener('hashchange', hash); removeEventListener('scroll', scroll); removeEventListener('scroll', navFx); };
  }, []);
  useEffect(() => {
    const o = new IntersectionObserver(l => l.forEach(e => e.isIntersecting && e.target.classList.add('in')));
    document.querySelectorAll('.prof').forEach(a => o.observe(a));
    return () => o.disconnect();
  }, [D, admin]);
  useEffect(() => {
    if (!D) return;
    const go = () => { const p = D.profiles.find(x => decodeURIComponent(location.hash) === '#profil-' + slug(x.name)); if (p) open({ id: p.id }); };
    go(); addEventListener('hashchange', go); return () => removeEventListener('hashchange', go);
  }, [D]);
  useEffect(() => { setDay(''); setTaken([]); if (m?.step === 1) db.rpc('taken_slots', { pid: m.id }).then(r => setTaken(r.data || [])); }, [m?.step, m?.id]);
  if (error) return <main>Chargement impossible. Vérifie la configuration.</main>;
  if (!D) return <div id="load"><i /></div>;
  const avg = id => { const r = D.reviews.filter(x => x.profile_id === id && x.approved); return r.length ? (r.reduce((a, b) => a + b.rating, 0) / r.length).toFixed(1) : null; };
  const p = m && D.profiles.find(x => x.id === m.id);
  const close = () => { setLeaving(true); setTimeout(() => { open(null); setLeaving(false); history.replaceState(null, '', location.pathname); }, 220); };
  const wa = p && (p.whatsapp || process.env.NEXT_PUBLIC_WHATSAPP);
  const reviews = p ? D.reviews.filter(r => r.profile_id === p.id && r.approved) : [];
  const d = m?.v && D.durations.find(x => x.id === m.v.d), t = D.tickets.find(x => x.id === ticket);
  const send = async w => {
    const r = await db.from('bookings').insert({ slot_date: m.v.day, slot_time: m.v.time, profile_id: p.id, profile_name: p.name, duration: d.name, amount: d.price, nom: m.v.nom, email: m.v.email, tel: m.v.tel, ticket: t.name, ticket_price: t.price, code: w.code.trim() });
    if (r.error) throw Error(r.error.code === '23505' ? 'Ce créneau vient d’être pris, choisis-en un autre.' : r.error.message);
    await emailjs.send(process.env.NEXT_PUBLIC_EMAILJS_SERVICE, process.env.NEXT_PUBLIC_EMAILJS_TEMPLATE, {
      profil: p.name, duree: d.name, montant: money(d.price), date: m.v.day, heure: m.v.time, nom: m.v.nom, email: m.v.email, telephone: m.v.tel,
      ticket: t.name, prix_ticket: money(t.price), code: w.code,
    }, { publicKey: process.env.NEXT_PUBLIC_EMAILJS_KEY });
    open({ ...m, step: 'done' });
  };
  return <>
    <div id="bar" />
    <nav><h3>Nos profils</h3><button className="btn" aria-label="Thème" onClick={() => { const r = document.documentElement; r.dataset.theme = r.dataset.theme === 'dark' ? '' : 'dark'; }}>◐</button></nav>
    <header><span className="blob" /><span className="blob" /><h1>Découvrez nos profils</h1><p>Touchez un profil pour voir ses informations et réserver.</p></header>
    <div className="mq"><div>{(D.profiles.map(x => x.name).join(' ✦ ') + ' ✦ ').repeat(8)}</div></div>
    <main>{admin ? <Admin D={D} reload={load} /> : <><input className="search" placeholder="Rechercher un profil…" value={q} onChange={e => setQ(e.target.value)} />
      <div className="row">{[['Catégorie', cat, setCat, 'category'], ['Ville', city, setCity, 'city']].map(([l, v, set, k]) => <select key={k} value={v} onChange={e => set(e.target.value)}><option value="">{l} : toutes</option>{[...new Set(D.profiles.map(x => x[k]).filter(Boolean))].map(o => <option key={o}>{o}</option>)}</select>)}</div>
      <div className="grid">{D.profiles.filter(x => (x.name + ' ' + (x.info || '')).toLowerCase().includes(q.toLowerCase()) && (!cat || x.category === cat) && (!city || x.city === city)).sort((a, b) => !!b.featured - !!a.featured).map((x, i) =>
      <article key={x.id} className="card prof" style={{ '--d': `${(i % 8) * 70}ms` }} onClick={() => { location.hash = 'profil-' + slug(x.name); }}><div className="img"><img src={x.photo} alt={x.name} loading="lazy" onLoad={e => e.target.classList.add('ld')} />{x.featured && <span className="badge" style={{ background: '#f59e0b', left: 'auto', right: 8 }}>★ Vedette</span>}{x.available === false && <span className="badge">Indisponible</span>}</div><h3>{x.name}{avg(x.id) && <small>★ {avg(x.id)}</small>}</h3></article>)}
      {!D.profiles.length && 'Aucun profil pour le moment.'}</div></>}</main>
    {p && <div id="modal" className={'on' + (leaving ? ' leave' : '')} onClick={e => e.target === e.currentTarget && close()}><div id="box" key={m.id}><button id="x" onClick={close}>×</button>
      {!m.step && <><h2>{p.name}</h2><div className="gal">{[p.photo, ...(p.photos || [])].map(u => <img key={u} src={u} alt="" style={{ cursor: 'zoom-in' }} onClick={() => setZoom(u)} />)}</div><p>{p.info}</p>
        {p.available === false ? <p><b>Indisponible pour le moment</b></p> : <button className="btn" onClick={() => { setTicket(''); open({ id: p.id, step: 1 }); }}>Réserver</button>}
        <div className="row" style={{ justifyContent: 'flex-start', margin: '10px 0' }}>{wa && <a className="btn" style={{ background: '#16a34a' }} target="_blank" rel="noreferrer" href={`https://wa.me/${wa}?text=${encodeURIComponent('Bonjour, je suis intéressé(e) par le profil ' + p.name)}`}>WhatsApp</a>}<a className="btn" style={{ background: 'var(--s)' }} target="_blank" rel="noreferrer" href={`https://wa.me/?text=${encodeURIComponent(p.name + ' : ' + location.origin + '/p/' + slug(p.name))}`}>Partager</a></div><h3>Avis ({reviews.length})</h3>{reviews.map(r => <p key={r.id}><b>{r.author}</b> {'★'.repeat(r.rating)}<br />{r.body}</p>)}
        <Form label="Publier" onSend={async (v, f) => { ok(await db.from('reviews').insert({ ...v, profile_id: p.id })); f.reset(); alert('Merci ! Ton avis sera publié après validation.'); }}>
          <input name="author" placeholder="Ton nom" maxLength={50} required /><select name="rating">{[5, 4, 3, 2, 1].map(n => <option key={n} value={n}>{n} ★</option>)}</select><textarea name="body" placeholder="Ton avis" maxLength={600} required /></Form></>}
      {m.step === 1 && <><h2>Réserver {p.name}</h2><Form label="Suivant" onSend={v => open({ id: p.id, step: 2, v })}>
        <label>Durée<select name="d" required><Options list={D.durations} /></select></label><label>Jour<input name="day" type="date" min={new Date().toISOString().slice(0, 10)} required onChange={e => setDay(e.target.value)} /></label><label>Heure<select name="time" required><option value="">Choisir…</option>{HOURS.map(h => <option key={h} disabled={taken.some(s => s.d === day && s.t === h)}>{h}</option>)}</select></label><input name="nom" placeholder="Nom" required /><input name="email" type="email" placeholder="Email" required /><input name="tel" type="tel" placeholder="Téléphone" required /></Form></>}
      {m.step === 2 && <><h2>Ton ticket</h2><p>{d.name} : {money(d.price)} · {m.v.day} à {m.v.time}</p><Form label="Envoyer" onSend={send}>
        <label>Type de ticket<select value={ticket} onChange={e => setTicket(e.target.value)} required><Options list={D.tickets} /></select></label><input value={t ? money(t.price) : ''} placeholder="Montant" readOnly /><input name="code" placeholder="Code de votre ticket" required autoComplete="off" /></Form></>}
      {m.step === 'done' && <><h2>Demande envoyée ✔</h2><p>L’administration va vérifier ton ticket et te contacter.</p></>}
    </div></div>}
    {zoom && <div className="zoom" style={{ position: 'fixed', inset: 0, zIndex: 80, background: '#000d', display: 'grid', placeItems: 'center', cursor: 'zoom-out' }} onClick={() => setZoom(null)}><img src={zoom} alt="" style={{ maxWidth: '96vw', maxHeight: '92vh', borderRadius: 12 }} /></div>}
  </>;
}
