'use client';
import { useCallback, useEffect, useState } from 'react';
import {
  AlertTriangle, Check, Clock, Download, Eye, EyeOff, LogOut, MessageSquareQuote, Pencil, ShieldCheck, Star, Ticket, Trash2, Users, Wallet, X,
} from 'lucide-react';
import emailjs from '@emailjs/browser';
import { cdn, db, money, ok } from '../lib/db';
import Form from './Form';
import { useToast } from './components/Toast';

const shrink = file => new Promise(res => {
  const img = new Image();
  img.onload = () => {
    const k = Math.min(1, 1400 / Math.max(img.width, img.height)), c = document.createElement('canvas');
    c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    URL.revokeObjectURL(img.src);
    c.toBlob(b => res(b ? new File([b], 'p.jpg', { type: 'image/jpeg' }) : file), 'image/jpeg', 0.82);
  };
  img.onerror = () => res(file);
  img.src = URL.createObjectURL(file);
});

const up = async file => {
  file = await shrink(file);
  const { data: { session } } = await db.auth.getSession();
  if (!session) throw Error('Session expirée, reconnecte-toi.');
  const s = await (await fetch('/api/sign', { method: 'POST', headers: { Authorization: 'Bearer ' + session.access_token } })).json();
  if (s.error) throw Error(s.error);
  const f = new FormData();
  f.append('file', file); f.append('api_key', s.apiKey); f.append('timestamp', s.timestamp); f.append('signature', s.signature); f.append('folder', s.folder);
  const r = await (await fetch(`https://api.cloudinary.com/v1_1/${s.cloud}/image/upload`, { method: 'POST', body: f })).json();
  if (!r.secure_url) throw Error(r.error?.message || 'Envoi Cloudinary échoué');
  return r.secure_url;
};

const STATUS = { pending: 'En attente', ok: 'Confirmée', no: 'Refusée' };

export default function Admin({ D, reload }) {
  const { toast, confirm } = useToast();
  const [logged, setLogged] = useState(false), [checking, setChecking] = useState(true), [edit, setEdit] = useState(null);
  const [B, setB] = useState([]);

  const loadB = useCallback(async () => {
    const r = await db.from('bookings').select('*').order('created_at', { ascending: false });
    if (r.error) { toast('Réservations : ' + r.error.message, 'err'); return; }
    setB(r.data || []);
  }, [toast]);

  useEffect(() => { if (logged) loadB(); }, [logged, loadB]);
  useEffect(() => {
    db.auth.getSession().then(r => {
      setLogged(!!r.data.session);
      setChecking(false);
      if (r.data.session) reload();
    });
  }, [reload]);

  const run = async (fn, okMsg) => {
    try { await fn(); if (okMsg) toast(okMsg, 'ok'); }
    catch (x) { toast(x?.message || 'Une erreur est survenue', 'err'); }
  };

  if (checking) return <div className="panel login-card"><p className="muted">Vérification de la session…</p></div>;

  if (!logged) return (
    <div className="login-wrap">
      <div className="panel login-card">
        <div className="login-ico"><ShieldCheck size={24} /></div>
        <h2>Espace administration</h2>
        <p className="muted">Connecte-toi pour gérer les profils, les réservations et les avis.</p>
        <Form label="Se connecter" onSend={async v => { ok(await db.auth.signInWithPassword({ email: v.email, password: v.password })); await reload(); setLogged(true); }}>
          <label className="flabel">Email<input name="email" type="email" placeholder="admin@exemple.com" autoComplete="username" required /></label>
          <label className="flabel">Mot de passe<input name="password" type="password" placeholder="••••••••" autoComplete="current-password" required /></label>
        </Form>
      </div>
    </div>
  );

  const logout = async () => {
    await db.auth.signOut();
    setLogged(false); setB([]); setEdit(null);
    history.replaceState(null, '', location.pathname + location.search);
    dispatchEvent(new HashChangeEvent('hashchange'));
  };

  const save = (t, x) => async (v, f) => {
    let row = { name: v.name, price: v.price };
    if (t === 'profiles') {
      const main = f.main?.files[0];
      const extra = [...(f.extra?.files || [])];
      const added = await Promise.all(extra.map(up));
      row = {
        name: v.name, info: v.info, category: v.category, city: v.city,
        whatsapp: v.whatsapp?.replace(/\D/g, '') || null,
        featured: !!v.featured,
        photo: main ? await up(main) : x?.photo,
        photos: [...(x?.photos || []).filter((u, i) => !v['del' + i]), ...added],
      };
    }
    const q = db.from(t);
    const res = ok(await (x ? q.update(row).eq('id', x.id) : q.insert(row)).select());
    if (!res.length) throw Error('Refusé (compte non admin ?)');
    f.reset(); setEdit(null);
    toast(x ? 'Modifications enregistrées' : 'Élément ajouté', 'ok');
    await reload();
  };

  const fields = (t, x) => (
    <>
      <label className="flabel">{t === 'profiles' ? 'Nom du profil' : t === 'durations' ? 'Durée' : 'Type de ticket'}
        <input name="name" placeholder={t === 'profiles' ? 'Prénom ou nom d’artiste' : t === 'durations' ? 'Ex. 1 heure' : 'Ex. Ticket 5 000'} defaultValue={x?.name} required />
      </label>
      {t === 'profiles' ? (
        <>
          <label className="flabel">Informations<textarea name="info" rows={3} placeholder="Présentation du profil…" defaultValue={x?.info} /></label>
          <div className="form-grid three">
            <label className="flabel">Catégorie<input name="category" placeholder="Ex. Massage" defaultValue={x?.category} /></label>
            <label className="flabel">Ville<input name="city" placeholder="Ex. Cotonou" defaultValue={x?.city} /></label>
            <label className="flabel">WhatsApp<input name="whatsapp" placeholder="22997000000" inputMode="tel" defaultValue={x?.whatsapp} /></label>
          </div>
          <label className="check"><input type="checkbox" name="featured" defaultChecked={x?.featured} /><span>Mettre en avant <i>(badge Vedette)</i></span></label>
          <label className="flabel">Photo du catalogue
            <input type="file" name="main" accept="image/*" required={!x} />
            {x?.photo && <img src={cdn(x.photo, 200)} className="cur-photo" alt="Photo actuelle" />}
          </label>
          {x?.photos?.map((u, i) => (
            <label key={u + i} className="check del">
              <img src={cdn(u, 140)} alt="" />
              <span>Retirer cette photo</span>
              <input type="checkbox" name={'del' + i} />
            </label>
          ))}
          <label className="flabel">Photos supplémentaires<input type="file" name="extra" accept="image/*" multiple /></label>
        </>
      ) : (
        <label className="flabel">Montant (FCFA)<input name="price" type="number" min="0" placeholder="0" defaultValue={x?.price} required /></label>
      )}
    </>
  );

  const remove = async (t, id) => {
    const yes = await confirm('Cette action est définitive et irréversible.', { title: 'Supprimer cet élément ?', ok: 'Supprimer', danger: true });
    if (!yes) return;
    await run(async () => {
      ok(await db.from(t).delete().eq('id', id).select());
      if (edit === id) setEdit(null);
      await reload();
      if (t === 'bookings') await loadB();
    }, 'Élément supprimé');
  };

  const same = c => B.filter(b => b.code?.trim().toLowerCase() === c?.trim().toLowerCase()).length > 1;

  const setStatus = async (id, status) => {
    const b = B.find(z => z.id === id);
    try {
      ok(await db.from('bookings').update({ status }).eq('id', id).select());
      await loadB();
      toast(status === 'ok' ? 'Réservation confirmée' : 'Réservation refusée', 'ok');
    } catch (x) { toast(x?.message || 'Erreur', 'err'); return; }
    const tpl = process.env.NEXT_PUBLIC_EMAILJS_TEMPLATE_CLIENT;
    const service = process.env.NEXT_PUBLIC_EMAILJS_SERVICE, key = process.env.NEXT_PUBLIC_EMAILJS_KEY;
    if (tpl && service && key && b) {
      try {
        await emailjs.send(service, tpl, {
          to_email: b.email, nom: b.nom, profil: b.profile_name, date: b.slot_date, heure: b.slot_time,
          montant: money(b.amount), statut: status === 'ok' ? 'confirmée' : 'refusée',
        }, { publicKey: key });
      } catch (x) { toast('Statut mis à jour, mais l’e-mail client n’a pas pu être envoyé : ' + (x?.message || x?.text || 'erreur'), 'err'); }
    }
  };

  const okB = B.filter(b => b.status === 'ok');
  const pending = B.filter(b => b.status === 'pending').length;
  const total = okB.reduce((a, b) => a + (b.amount || 0), 0);
  const top = Object.entries(okB.reduce((a, b) => ({ ...a, [b.profile_name]: (a[b.profile_name] || 0) + 1 }), {})).sort((a, b) => b[1] - a[1]).slice(0, 3);
  const pendingReviews = D.reviews.filter(r => !r.approved).length;

  const csv = () => {
    const rows = [['Réservé le', 'Profil', 'Durée', 'Montant', 'Jour', 'Heure', 'Nom', 'Email', 'Téléphone', 'Ticket', 'Code', 'Statut'], ...B.map(b => [b.created_at?.slice(0, 10), b.profile_name, b.duration, b.amount, b.slot_date, b.slot_time, b.nom, b.email, b.tel, b.ticket, b.code, STATUS[b.status] || b.status])];
    const cell = c => '"' + String(c ?? '').replace(/^[=+\-@]/, "'$&").replace(/"/g, '""') + '"';
    const url = URL.createObjectURL(new Blob(['\ufeff' + rows.map(r => r.map(cell).join(';')).join('\n')], { type: 'text/csv' }));
    const a = document.createElement('a');
    a.href = url; a.download = 'reservations.csv'; a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
    toast('Export CSV téléchargé', 'ok');
  };

  const kpis = [
    { label: 'En attente', value: pending, Icon: Clock },
    { label: 'Confirmées', value: okB.length, Icon: Check },
    { label: 'Montant confirmé', value: money(total), Icon: Wallet, wide: true },
    { label: 'Avis à valider', value: pendingReviews, Icon: MessageSquareQuote },
  ];

  return (
    <div className="admin">
      <div className="admin-top">
        <div>
          <span className="eyebrow sm">Tableau de bord</span>
          <h2>Administration</h2>
        </div>
        <div className="admin-top-actions">
          <a className="btn btn-ghost sm" href="#">Voir le site</a>
          <button type="button" className="btn btn-ghost sm" onClick={logout}><LogOut size={15} /> Déconnexion</button>
        </div>
      </div>

      <div className="kpis">
        {kpis.map(k => (
          <div key={k.label} className="kpi">
            <span className="kpi-ico"><k.Icon size={16} /></span>
            <span className="kpi-label">{k.label}</span>
            <b className={k.wide ? 'kpi-wide' : ''}>{k.value}</b>
          </div>
        ))}
      </div>

      {/* ---- Réservations ---- */}
      <section className="panel">
        <div className="panel-head">
          <div className="panel-title">
            <span className="panel-ico"><Clock size={17} /></span>
            <div><h3>Réservations</h3><p>{pending} en attente · {okB.length} confirmée{okB.length > 1 ? 's' : ''} · {money(total)}{top.length > 0 && ' · Top : ' + top.map(([n, c]) => `${n} (${c})`).join(', ')}</p></div>
          </div>
          <button type="button" className="btn btn-ghost sm" onClick={csv}><Download size={15} /> Exporter CSV</button>
        </div>
        {B.length ? (
          <div className="blist">
            {B.map(b => (
              <div key={b.id} className={`brow ${b.status}`}>
                <div className="b-main">
                  <div className="b-line1"><b>{b.profile_name}</b><span className="sep">·</span><span>{b.duration}</span><span className="sep">·</span><b>{money(b.amount)}</b></div>
                  <div className="b-meta"><span>{b.slot_date ? `${b.slot_date} ${b.slot_time || ''}` : 'Créneau non précisé'}</span><span>{b.nom}</span><span>{b.tel}</span><span>{b.email}</span></div>
                  <div className="b-meta"><span>{b.ticket} ({money(b.ticket_price)})</span><span>Code <b className="mono">{b.code}</b></span></div>
                  {same(b.code) && <div className="warn"><AlertTriangle size={13} /> Code déjà utilisé par une autre réservation</div>}
                  {b.ticket_price < b.amount && <div className="warn"><AlertTriangle size={13} /> Ticket inférieur au montant de la réservation</div>}
                </div>
                <div className="b-side">
                  <span className={`pill ${b.status}`}>{STATUS[b.status] || b.status}</span>
                  <div className="b-actions">
                    {b.status !== 'ok' && <button type="button" className="ibtn ok" onClick={() => setStatus(b.id, 'ok')} title="Confirmer" aria-label={`Confirmer la réservation de ${b.nom}`}><Check size={16} /></button>}
                    {b.status !== 'no' && <button type="button" className="ibtn" onClick={() => setStatus(b.id, 'no')} title="Refuser" aria-label={`Refuser la réservation de ${b.nom}`}><X size={16} /></button>}
                    <button type="button" className="ibtn danger" onClick={() => remove('bookings', b.id)} title="Supprimer" aria-label={`Supprimer la réservation de ${b.nom}`}><Trash2 size={15} /></button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : <p className="muted empty-line">Aucune réservation pour le moment.</p>}
      </section>

      {/* ---- Catalogues ---- */}
      {[['profiles', 'Profils', Users], ['durations', 'Durées', Clock], ['tickets', 'Tickets', Ticket], ['reviews', 'Avis', Star]].map(([t, title, Icon]) => (
        <section key={t} className="panel">
          <div className="panel-head">
            <div className="panel-title">
              <span className="panel-ico"><Icon size={17} /></span>
              <div><h3>{title}</h3><p>{D[t].length} élément{D[t].length > 1 ? 's' : ''}{t === 'reviews' && pendingReviews > 0 ? ` · ${pendingReviews} à valider` : ''}</p></div>
            </div>
          </div>

          {t !== 'reviews' && (
            <details className="add-box" open={!D[t].length}>
              <summary><span className="plus">+</span> Ajouter {t === 'profiles' ? 'un profil' : t === 'durations' ? 'une durée' : 'un ticket'}</summary>
              <div className="add-body"><Form label="Ajouter" onSend={save(t)}>{fields(t)}</Form></div>
            </details>
          )}

          <div className="alist">
            {D[t].map(x => (
              <div key={x.id} className="aitem">
                <div className="arow">
                  {t === 'profiles' && x.photo && <img className="athumb" src={cdn(x.photo, 120)} alt="" />}
                  <div className="ainfo">
                    <b>{t === 'reviews' ? `${x.author} — ${'★'.repeat(x.rating)}` : x.name}{t === 'reviews' && !x.approved && <span className="pill pending">À valider</span>}{t === 'profiles' && x.featured && <span className="pill gold"><Star size={11} fill="currentColor" strokeWidth={0} /> Vedette</span>}{t === 'profiles' && x.available === false && <span className="pill no">Indisponible</span>}</b>
                    <span className="asub">{t === 'reviews' ? x.body : x.info ? x.info.slice(0, 110) + (x.info.length > 110 ? '…' : '') : [x.category, x.city].filter(Boolean).join(' · ')}{t !== 'reviews' && x.price != null && <> · {money(x.price)}</>}</span>
                  </div>
                  <div className="aactions">
                    {t !== 'reviews' && <button type="button" className="btn btn-ghost sm" onClick={() => setEdit(edit === x.id ? null : x.id)}><Pencil size={14} /> {edit === x.id ? 'Fermer' : 'Modifier'}</button>}
                    {t === 'profiles' && (
                      <button type="button" className="btn btn-ghost sm" onClick={() => run(async () => { ok(await db.from('profiles').update({ available: x.available === false }).eq('id', x.id).select()); await reload(); }, x.available === false ? 'Profil rendu disponible' : 'Profil marqué indisponible')}>
                        {x.available === false ? <><Eye size={14} /> Rendre dispo</> : <><EyeOff size={14} /> Indisponible</>}
                      </button>
                    )}
                    {t === 'reviews' && !x.approved && (
                      <button type="button" className="btn btn-soft sm" onClick={() => run(async () => { ok(await db.from('reviews').update({ approved: true }).eq('id', x.id).select()); await reload(); }, 'Avis publié')}><Check size={14} /> Valider</button>
                    )}
                    <button type="button" className="ibtn danger" onClick={() => remove(t, x.id)} title="Supprimer" aria-label={`Supprimer ${x.name || x.author}`}><Trash2 size={15} /></button>
                  </div>
                </div>
                {edit === x.id && (
                  <div className="edit-box"><Form label="Enregistrer" onSend={save(t, x)}>{fields(t, x)}</Form></div>
                )}
              </div>
            ))}
            {!D[t].length && <p className="muted empty-line">Aucun élément pour le moment.</p>}
          </div>
        </section>
      ))}
    </div>
  );
}
