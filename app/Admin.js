'use client';
import { useEffect, useState } from 'react';
import emailjs from '@emailjs/browser';
import { db, money, ok } from '../lib/db';
import Form from './Form';

const shrink = file => new Promise(res => {
  const img = new Image();
  img.onload = () => {
    const k = Math.min(1, 1400 / Math.max(img.width, img.height)), c = document.createElement('canvas');
    c.width = img.width * k; c.height = img.height * k; c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    URL.revokeObjectURL(img.src); c.toBlob(b => res(b ? new File([b], 'p.jpg', { type: 'image/jpeg' }) : file), 'image/jpeg', 0.82);
  };
  img.onerror = () => res(file); img.src = URL.createObjectURL(file);
});
const up = async file => {
  file = await shrink(file);
  const { data: { session } } = await db.auth.getSession();
  const s = await (await fetch('/api/sign', { method: 'POST', headers: { Authorization: 'Bearer ' + session.access_token } })).json();
  if (s.error) throw Error(s.error);
  const f = new FormData();
  f.append('file', file); f.append('api_key', s.apiKey); f.append('timestamp', s.timestamp); f.append('signature', s.signature); f.append('folder', s.folder);
  const r = await (await fetch(`https://api.cloudinary.com/v1_1/${s.cloud}/image/upload`, { method: 'POST', body: f })).json();
  if (!r.secure_url) throw Error(r.error?.message || 'Envoi Cloudinary échoué');
  return r.secure_url;
};

export default function Admin({ D, reload }) {
  const [logged, setLogged] = useState(false), [edit, setEdit] = useState(null);
  const [B, setB] = useState([]);
  const loadB = async () => { const r = await db.from('bookings').select('*').order('created_at', { ascending: false }); setB(r.data || []); };
  useEffect(() => { if (logged) loadB(); }, [logged]);
  useEffect(() => { db.auth.getSession().then(r => { setLogged(!!r.data.session); if (r.data.session) reload(); }); }, []);
  if (!logged) return <Form className="card" label="Entrer" onSend={async v => { ok(await db.auth.signInWithPassword(v)); await reload(); setLogged(true); }}>
    <h2>Admin</h2><input name="email" type="email" placeholder="Email" required /><input name="password" type="password" placeholder="Mot de passe" required /></Form>;

  const save = (t, x) => async (v, f) => {
    let row = { name: v.name, price: v.price };
    if (t === 'profiles') {
      const main = f.main.files[0], added = await Promise.all([...f.extra.files].map(up));
      row = { name: v.name, info: v.info, category: v.category, city: v.city, whatsapp: v.whatsapp?.replace(/\D/g, ''), featured: !!v.featured, photo: main ? await up(main) : x.photo, photos: [...(x?.photos || []).filter((u, i) => !v['del' + i]), ...added] };
    }
    const q = db.from(t);
    const res = ok(await (x ? q.update(row).eq('id', x.id) : q.insert(row)).select());
    if (!res.length) throw Error('Refusé (compte non admin ?)');
    f.reset(); setEdit(null); await reload();
  };
  const fields = (t, x) => <><input name="name" placeholder="Nom" defaultValue={x?.name} required />
    {t === 'profiles' ? <><textarea name="info" rows={4} placeholder="Informations" defaultValue={x?.info} /><input name="category" placeholder="Catégorie" defaultValue={x?.category} /><input name="city" placeholder="Ville" defaultValue={x?.city} /><input name="whatsapp" placeholder="WhatsApp (ex : 22997000000)" defaultValue={x?.whatsapp} /><label className="row">Vedette<input type="checkbox" name="featured" defaultChecked={x?.featured} style={{ width: 'auto' }} /></label>
      <label>Photo du catalogue<input type="file" name="main" accept="image/*" required={!x} /></label>
      {x?.photos?.map((u, i) => <label key={u} className="row"><img src={u} alt="" height={60} />Retirer<input type="checkbox" name={'del' + i} style={{ width: 'auto' }} /></label>)}
      <label>Photos supplémentaires<input type="file" name="extra" accept="image/*" multiple /></label></>
      : <input name="price" type="number" min="0" placeholder="Montant FCFA" defaultValue={x?.price} required />}</>;
  const remove = async (t, id) => {
    if (!confirm('Supprimer ?')) return;
    const { error } = await db.from(t).delete().eq('id', id);
    if (error) alert(error.message);
    await reload();
  };
  const same = c => B.filter(b => b.code?.trim().toLowerCase() === c?.trim().toLowerCase()).length > 1;
  const setStatus = async (id, status) => { try { const b = B.find(z => z.id === id);
      ok(await db.from('bookings').update({ status }).eq('id', id).select()); loadB();
      const tpl = process.env.NEXT_PUBLIC_EMAILJS_TEMPLATE_CLIENT;
      if (tpl) await emailjs.send(process.env.NEXT_PUBLIC_EMAILJS_SERVICE, tpl, { to_email: b.email, nom: b.nom, profil: b.profile_name, date: b.slot_date, heure: b.slot_time, montant: money(b.amount), statut: status === 'ok' ? 'confirmée' : 'refusée' }, { publicKey: process.env.NEXT_PUBLIC_EMAILJS_KEY }); } catch (x) { alert(x.message); } };
  const okB = B.filter(b => b.status === 'ok'), total = okB.reduce((a, b) => a + (b.amount || 0), 0);
  const top = Object.entries(okB.reduce((a, b) => ({ ...a, [b.profile_name]: (a[b.profile_name] || 0) + 1 }), {})).sort((a, b) => b[1] - a[1]).slice(0, 3);
  const csv = () => {
    const rows = [['Réservé le', 'Profil', 'Durée', 'Montant', 'Jour', 'Heure', 'Nom', 'Email', 'Téléphone', 'Ticket', 'Code', 'Statut'], ...B.map(b => [b.created_at?.slice(0, 10), b.profile_name, b.duration, b.amount, b.slot_date, b.slot_time, b.nom, b.email, b.tel, b.ticket, b.code, b.status])];
    const cell = c => '"' + String(c ?? '').replace(/^[=+\-@]/, "'$&").replace(/"/g, '""') + '"';
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob(['\ufeff' + rows.map(r => r.map(cell).join(';')).join('\n')], { type: 'text/csv' }));
    a.download = 'reservations.csv'; a.click();
  };
  const bookings = <div className="card"><h3>Réservations ({B.filter(b => b.status === 'pending').length} en attente)</h3><p>✓ {okB.length} confirmée(s) · {money(total)}{top.length > 0 && ' · Top : ' + top.map(([n, c]) => `${n} (${c})`).join(', ')}</p><button className="btn mini" style={{ background: 'var(--soft)' }} onClick={csv}>Exporter CSV</button>
    {B.map(b => <div key={b.id} className="row"><span style={{ flex: 1 }}><b>{b.profile_name}</b> · {b.duration} · {money(b.amount)} · {b.slot_date} {b.slot_time}<br />{b.nom} · {b.tel} · {b.email}<br />{b.ticket} ({money(b.ticket_price)}) · code <b>{b.code}</b>
      {same(b.code) && <b className="warn"> ⚠ code déjà utilisé</b>}{b.ticket_price < b.amount && <b className="warn"> ⚠ ticket inférieur au montant</b>}</span>
      <span className={'st ' + b.status}>{{ pending: 'En attente', ok: 'Confirmée', no: 'Refusée' }[b.status]}</span>
      <button className="btn mini" style={{ background: '#16a34a' }} onClick={() => setStatus(b.id, 'ok')}>✓</button><button className="btn mini" onClick={() => setStatus(b.id, 'no')}>✗</button>
      <button className="btn mini" style={{ background: 'var(--soft)' }} onClick={() => remove('bookings', b.id).then(loadB)}>🗑</button></div>)}{!B.length && <p>Aucune réservation.</p>}</div>;
  return <>{bookings}{[['profiles', 'Profils'], ['durations', 'Durées'], ['tickets', 'Tickets'], ['reviews', 'Avis']].map(([t, title]) =>
    <div key={t} className="card"><h3>{title}</h3>
      {t !== 'reviews' && <Form label="Ajouter" onSend={save(t)}>{fields(t)}</Form>}
      {D[t].map(x => <div key={x.id}><div className="row"><span style={{ flex: 1 }}>{t === 'reviews' ? `${x.author} : ${x.body}${x.approved ? '' : ' (à valider)'}` : x.name}{x.price != null && ' — ' + money(x.price)}</span>
        {t !== 'reviews' && <button className="btn mini" style={{ background: 'var(--c)' }} onClick={() => setEdit(edit === x.id ? null : x.id)}>Modif.</button>}
        {t === 'profiles' && <button className="btn mini" style={{ background: 'var(--soft)' }} onClick={async () => { ok(await db.from('profiles').update({ available: x.available === false }).eq('id', x.id).select()); reload(); }}>{x.available === false ? 'Rendre dispo' : 'Indisponible'}</button>}
        {t === 'reviews' && !x.approved && <button className="btn mini" style={{ background: '#16a34a' }} onClick={async () => { ok(await db.from('reviews').update({ approved: true }).eq('id', x.id).select()); reload(); }}>Valider</button>}
        <button className="btn mini" onClick={() => remove(t, x.id)}>Suppr.</button></div>
        {edit === x.id && <Form label="Enregistrer" onSend={save(t, x)}>{fields(t, x)}</Form>}</div>)}
    </div>)}</>;
}
