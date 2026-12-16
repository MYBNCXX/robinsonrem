'use client';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, MotionConfig, motion, useScroll, useSpring } from 'motion/react';
import {
  AlertTriangle, ArrowRight, ArrowUpDown, CalendarPlus, Check, ChevronDown, ChevronLeft, Heart, Info,
  MessageCircle, RotateCcw, Search, Share2, Star, X, ZoomIn,
} from 'lucide-react';
import emailjs from '@emailjs/browser';
import { cdn, dayLabel, db, money, ok, rating, slug } from '../lib/db';
import { copyText } from '../lib/copy';
import Form from './Form';
import Admin from './Admin';
import Calendar from './components/Calendar';
import Nav from './components/Nav';
import Hero from './components/Hero';
import { Footer, Marquee, Steps } from './components/Sections';
import ProfileCard from './components/ProfileCard';
import Modal from './components/Modal';
import { ToastProvider, useToast } from './components/Toast';

const EASE = [0.16, 1, 0.3, 1];
const HOURS = Array.from({ length: 13 }, (_, i) => String(i + 9).padStart(2, '0') + ':00');
const norm = s => (s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

export default function Page() {
  return (
    <MotionConfig reducedMotion="user">
      <ToastProvider>
        <App />
      </ToastProvider>
    </MotionConfig>
  );
}

function Progress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 120, damping: 26, restDelta: 0.001 });
  return <motion.div className="progress" style={{ scaleX }} aria-hidden="true" />;
}

function StepDots({ step }) {
  return (
    <div className="step-dots">
      <span className={step >= 1 ? 'on' : ''} /><span className={step >= 2 ? 'on' : ''} /><i>Étape {step} sur 2</i>
    </div>
  );
}

function Gallery({ images, name, onZoom }) {
  const [i, setI] = useState(0);
  const active = images[Math.min(i, images.length - 1)];
  if (!active) return null;
  return (
    <div className="gallery">
      <button type="button" className="gmain" onClick={() => onZoom(active)} aria-label={`Agrandir la photo de ${name}`}>
        <img key={active} src={cdn(active, 900)} alt={name} onLoad={e => e.currentTarget.classList.add('ld')} />
        <span className="zhint"><ZoomIn size={14} /> Agrandir</span>
      </button>
      {images.length > 1 && (
        <div className="gthumbs">
          {images.map((u, k) => (
            <button type="button" key={u + k} className={`gthumb${k === i ? ' on' : ''}`} onClick={() => setI(k)} aria-label={`Photo ${k + 1} sur ${images.length}`} aria-current={k === i}>
              <img src={cdn(u, 180)} alt="" loading="lazy" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function Review({ r }) {
  const initial = (r.author || '?').trim().charAt(0).toUpperCase();
  const date = r.created_at ? new Date(r.created_at).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }) : '';
  return (
    <article className="review">
      <div className="review-top">
        <span className="avatar" aria-hidden="true">{initial}</span>
        <div className="review-who"><b>{r.author}</b><span className="rstars" aria-label={`${r.rating} sur 5`}>{[...Array(5)].map((_, k) => <Star key={k} size={12} fill={k < r.rating ? 'currentColor' : 'none'} strokeWidth={k < r.rating ? 0 : 1.6} />)}</span></div>
        {date && <time>{date}</time>}
      </div>
      <p>{r.body}</p>
    </article>
  );
}

function App() {
  const { toast } = useToast();
  const [D, setD] = useState(null), [error, setError] = useState(false), [admin, setAdmin] = useState(false);
  const [m, setM] = useState(null), [zoom, setZoom] = useState(null);
  const [q, setQ] = useState(''), [cat, setCat] = useState(''), [city, setCity] = useState(''), [sort, setSort] = useState('reco');
  const [favOnly, setFavOnly] = useState(false), [favs, setFavs] = useState([]);
  const [taken, setTaken] = useState([]), [day, setDay] = useState(''), [ticket, setTicket] = useState(''), [showReview, setShowReview] = useState(false);
  const mRef = useRef(null);
  mRef.current = m;

  const load = useCallback(async () => {
    try {
      if (process.env.NEXT_PUBLIC_DEMO === '1') { const { demo } = await import('../lib/demo'); setD(demo()); setError(false); return; }
      const tables = ['profiles', 'durations', 'tickets', 'reviews'];
      const r = await Promise.all(tables.map(async n => ok(await db.from(n).select('*'))));
      setD(Object.fromEntries(tables.map((n, i) => [n, r[i]])));
      setError(false);
    } catch { setError(true); }
  }, []);
  useEffect(() => { load(); }, [load]);

  /* ---- hash : mode admin + liens profonds ---- */
  useEffect(() => {
    const onHash = () => setAdmin(location.hash === '#admin');
    onHash();
    addEventListener('hashchange', onHash);
    return () => removeEventListener('hashchange', onHash);
  }, []);

  useEffect(() => {
    if (!D) return;
    const sync = () => {
      const h = decodeURIComponent(location.hash);
      if (h.startsWith('#profil-')) {
        const p = D.profiles.find(x => slug(x.name) === h.slice(8));
        if (p) { setShowReview(false); setM(prev => (prev && prev.id === p.id && prev.step === undefined ? prev : { id: p.id })); return; }
      }
      if (h.startsWith('#reserver-')) {
        const p = D.profiles.find(x => slug(x.name) === h.slice(10));
        if (p) {
          setShowReview(false);
          if (p.available === false) setM(prev => (prev && prev.id === p.id && prev.step === undefined ? prev : { id: p.id }));
          else { setDay(''); setTicket(''); setM(prev => (prev && prev.id === p.id && prev.step !== undefined ? prev : { id: p.id, step: 1 })); }
          return;
        }
      }
      if (!h.startsWith('#profil-') && !h.startsWith('#admin')) setM(null);
    };
    sync();
    addEventListener('popstate', sync);
    addEventListener('hashchange', sync);
    return () => { removeEventListener('popstate', sync); removeEventListener('hashchange', sync); };
  }, [D]);

  /* ---- favoris (localStorage) ---- */
  useEffect(() => {
    try { const v = JSON.parse(localStorage.getItem('np-favs') || '[]'); if (Array.isArray(v)) setFavs(v); } catch {}
  }, []);
  const toggleFav = id => setFavs(f => {
    const n = f.includes(id) ? f.filter(x => x !== id) : [...f, id];
    try { localStorage.setItem('np-favs', JSON.stringify(n)); } catch {}
    return n;
  });

  /* ---- créneaux pris pour le jour choisi ---- */
  const step = m?.step, mid = m?.id;
  useEffect(() => {
    if (step !== 1 || !day || !mid) { setTaken([]); return; }
    let alive = true;
    db.rpc('taken_slots', { pid: mid }).then(r => { if (alive) setTaken(r.data || []); });
    return () => { alive = false; };
  }, [step, mid, day]);

  /* ---- verrou de défilement quand une modale est ouverte ---- */
  const modalOpen = !!m, zoomOpen = !!zoom;
  useEffect(() => {
    const on = modalOpen || zoomOpen;
    document.documentElement.classList.toggle('locked', on);
    if (on) window.__lenis?.stop(); else window.__lenis?.start();
    return () => document.documentElement.classList.remove('locked');
  }, [modalOpen, zoomOpen]);
  useEffect(() => { if (admin) { setM(null); setZoom(null); } }, [admin]);

  /* ---- Échap ferme la visionneuse avant la modale ---- */
  useEffect(() => {
    if (!zoom) return;
    const prev = document.activeElement;
    const onKey = e => { if (e.key === 'Escape') { e.stopPropagation(); setZoom(null); } };
    const t = setTimeout(() => document.querySelector('.zoom-x')?.focus({ preventScroll: true }), 60);
    addEventListener('keydown', onKey, true);
    return () => {
      clearTimeout(t);
      removeEventListener('keydown', onKey, true);
      if (document.querySelector('.sheet') && prev && typeof prev.focus === 'function') prev.focus({ preventScroll: true });
    };
  }, [zoom]);

  const revStats = useMemo(() => {
    const map = {};
    if (D) for (const r of D.reviews) { if (!r.approved) continue; const o = (map[r.profile_id] ||= { sum: 0, n: 0 }); o.sum += r.rating; o.n += 1; }
    return map;
  }, [D]);

  const heroPhotos = useMemo(() => {
    if (!D) return [];
    const withPhoto = D.profiles.filter(x => x.photo);
    return [...withPhoto.filter(x => x.available !== false), ...withPhoto.filter(x => x.available === false)]
      .slice(0, 4)
      .map(x => ({ src: cdn(x.photo, 420), name: x.name }));
  }, [D]);

  const heroStats = useMemo(() => {
    if (!D) return { profiles: 0, available: 0, rating: 0, reviews: 0 };
    let sum = 0, n = 0;
    for (const r of D.reviews) if (r.approved) { sum += r.rating; n += 1; }
    return { profiles: D.profiles.length, available: D.profiles.filter(x => x.available !== false).length, rating: n ? sum / n : 0, reviews: n };
  }, [D]);

  const filtered = useMemo(() => {
    if (!D) return [];
    const needle = norm(q.trim());
    const list = D.profiles.filter(x => {
      if (favOnly && !favs.includes(x.id)) return false;
      if (cat && x.category !== cat) return false;
      if (city && x.city !== city) return false;
      if (!needle) return true;
      return norm([x.name, x.info, x.category, x.city].join(' ')).includes(needle);
    });
    const score = x => { const s = revStats[x.id]; return s ? s.sum / s.n : 0; };
    const count = x => revStats[x.id]?.n || 0;
    if (sort === 'rating') list.sort((a, b) => score(b) - score(a) || count(b) - count(a));
    else if (sort === 'name') list.sort((a, b) => a.name.localeCompare(b.name, 'fr'));
    else list.sort((a, b) => (!!b.featured - !!a.featured) || score(b) - score(a));
    return list;
  }, [D, q, cat, city, sort, favOnly, favs, revStats]);

  const goTo = useCallback(id => {
    const el = document.getElementById(id);
    if (!el) return;
    if (window.__lenis) window.__lenis.scrollTo(el, { offset: -76, duration: 1.3 });
    else el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, []);

  const openProfile = p => {
    const h = '#profil-' + slug(p.name);
    if (location.hash !== h) history.pushState({ profile: p.id }, '', h);
    setShowReview(false);
    setM(prev => (prev && prev.id === p.id ? prev : { id: p.id }));
  };

  const close = useCallback(() => {
    setZoom(null); setShowReview(false); setM(null);
    const h = location.hash;
    if (history.state?.profile) history.back();
    else if (h.startsWith('#profil-') || h.startsWith('#reserver-')) history.replaceState(history.state, '', location.pathname + location.search);
  }, []);

  if (error) return (
    <div className="state-page">
      <div className="state-card">
        <div className="state-ico"><AlertTriangle size={24} /></div>
        <h2>Chargement impossible</h2>
        <p>Vérifie la configuration et réessaie dans un instant.</p>
        <button type="button" className="btn" onClick={() => { setError(false); load(); }}>Réessayer</button>
      </div>
    </div>
  );
  if (!D) return null;

  const p = m ? D.profiles.find(x => x.id === m.id) : null;
  const st = p ? revStats[p.id] : null;
  const revList = p ? D.reviews.filter(r => r.profile_id === p.id && r.approved).sort((a, b) => new Date(b.created_at || 0) - new Date(a.created_at || 0)) : [];
  const wa = p ? (p.whatsapp || process.env.NEXT_PUBLIC_WHATSAPP || '').replace(/\D/g, '') : '';
  const imgs = p ? [...new Set([p.photo, ...(p.photos || [])].filter(Boolean))] : [];
  const d = m?.v ? D.durations.find(x => x.id === m.v.d) : null;
  const t = D.tickets.find(x => x.id === ticket) || null;
  const today = new Date().toLocaleDateString('sv-SE');
  const maxDay = (() => { const x = new Date(); x.setDate(x.getDate() + 90); return x.toLocaleDateString('sv-SE'); })();
  const filtersActive = !!(q || cat || city || favOnly || sort !== 'reco');
  const resetFilters = () => { setQ(''); setCat(''); setCity(''); setSort('reco'); setFavOnly(false); };

  const share = async () => {
    const url = `${location.origin}/p/${slug(p.name)}`;
    if (navigator.share) {
      try { await navigator.share({ title: p.name, text: `${p.name} — Nos profils`, url }); return; }
      catch (e) { if (e?.name === 'AbortError') return; }
    }
    const done = await copyText(url);
    if (done) toast('Lien copié dans le presse-papiers', 'ok');
    else toast('Copie impossible — voici le lien : ' + url, 'err', 6000);
  };

  const send = async w => {
    if (!d || !t) throw Error('Choisis un ticket.');
    const code = (w.code || '').trim();
    if (!code) throw Error('Renseigne le code de ton ticket.');
    const r = await db.from('bookings').insert({
      slot_date: m.v.day, slot_time: m.v.time, profile_id: p.id, profile_name: p.name, duration: d.name, amount: d.price,
      nom: m.v.nom, email: m.v.email, tel: m.v.tel, ticket: t.name, ticket_price: t.price, code,
    });
    if (r.error) {
      if (r.error.code === '23505') {
        db.rpc('taken_slots', { pid: p.id }).then(x => setTaken(x.data || []));
        throw Error('Ce créneau vient d’être pris, choisis-en un autre.');
      }
      throw Error(r.error.message);
    }
    const service = process.env.NEXT_PUBLIC_EMAILJS_SERVICE, template = process.env.NEXT_PUBLIC_EMAILJS_TEMPLATE, key = process.env.NEXT_PUBLIC_EMAILJS_KEY;
    if (service && template && key) {
      try {
        await emailjs.send(service, template, {
          profil: p.name, duree: d.name, montant: money(d.price), date: m.v.day, heure: m.v.time, nom: m.v.nom, email: m.v.email,
          telephone: m.v.tel, ticket: t.name, prix_ticket: money(t.price), code,
        }, { publicKey: key });
      } catch { toast('Réservation enregistrée, mais l’e-mail de notification n’a pas pu être envoyé.', 'err'); }
    }
    setM({ ...m, step: 'done' });
  };

  return (
    <>
      <Progress />
      <Nav admin={admin} />
      {!admin && (
        <Hero stats={heroStats} photos={heroPhotos} onExplore={() => goTo('profils')} onSteps={() => goTo('etapes')} />
      )}

      {admin ? (
        <main className="admin-main"><Admin D={D} reload={load} /></main>
      ) : (
        <main>
          <section id="profils" className="catalog" aria-label="Catalogue des profils">
            <div className="sec-head">
              <div>
                <span className="eyebrow sm">Le catalogue</span>
                <h2>Des profils, <em>une sélection.</em></h2>
              </div>
              <p className="sec-count"><b>{filtered.length}</b> profil{filtered.length > 1 ? 's' : ''}</p>
            </div>

            <div className="toolbar" role="search">
              <label className="field grow">
                <Search size={17} className="f-ico" />
                <input type="search" placeholder="Rechercher un profil, une ville…" value={q} onChange={e => setQ(e.target.value)} aria-label="Rechercher un profil" />
                {q && <button type="button" className="f-clear" onClick={() => setQ('')} aria-label="Effacer la recherche"><X size={14} /></button>}
              </label>
              <label className="field sel">
                <select value={cat} onChange={e => setCat(e.target.value)} aria-label="Filtrer par catégorie">
                  <option value="">Toutes catégories</option>
                  {[...new Set(D.profiles.map(x => x.category).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'fr')).map(o => <option key={o}>{o}</option>)}
                </select>
                <ChevronDown size={15} className="f-ico end" />
              </label>
              <label className="field sel">
                <select value={city} onChange={e => setCity(e.target.value)} aria-label="Filtrer par ville">
                  <option value="">Toutes les villes</option>
                  {[...new Set(D.profiles.map(x => x.city).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'fr')).map(o => <option key={o}>{o}</option>)}
                </select>
                <ChevronDown size={15} className="f-ico end" />
              </label>
              <label className="field sel">
                <ArrowUpDown size={15} className="f-ico" />
                <select value={sort} onChange={e => setSort(e.target.value)} aria-label="Trier les profils">
                  <option value="reco">Recommandés</option>
                  <option value="rating">Mieux notés</option>
                  <option value="name">Nom (A → Z)</option>
                </select>
                <ChevronDown size={15} className="f-ico end" />
              </label>
              <button type="button" className={`fav-chip${favOnly ? ' on' : ''}`} aria-pressed={favOnly} onClick={() => setFavOnly(v => !v)}>
                <Heart size={15} fill={favOnly ? 'currentColor' : 'none'} /> Favoris{favs.length > 0 && <span>{favs.length}</span>}
              </button>
            </div>

            {filtersActive && (
              <div className="results-bar">
                <span>{filtered.length} résultat{filtered.length > 1 ? 's' : ''}</span>
                <button type="button" className="link-btn" onClick={resetFilters}><RotateCcw size={13} /> Réinitialiser les filtres</button>
              </div>
            )}

            {filtered.length ? (
              <motion.div className="grid" layout>
                <AnimatePresence>
                  {filtered.map((x, i) => {
                    const s = revStats[x.id];
                    return (
                      <ProfileCard key={x.id} p={x} i={i} rating={s ? rating(s.sum, s.n) : null} count={s?.n || 0} fav={favs.includes(x.id)} onFav={toggleFav} onOpen={openProfile} />
                    );
                  })}
                </AnimatePresence>
              </motion.div>
            ) : (
              <div className="empty">
                <div className="empty-ico"><Search size={22} /></div>
                <h3>Aucun profil ne correspond</h3>
                <p>Essaie une autre recherche ou élargis tes filtres.</p>
                <button type="button" className="btn btn-soft sm" onClick={resetFilters}><RotateCcw size={14} /> Réinitialiser</button>
              </div>
            )}
          </section>
          <Steps />
          <Marquee names={D.profiles.filter(x => x.available !== false).map(x => x.name)} />
          <Footer onExplore={() => goTo('profils')} />
        </main>
      )}

      {/* ---------- Fiche profil / réservation ---------- */}
      <AnimatePresence>
        {m && p && (
          <Modal key="sheet" onClose={close} labelledBy="sheet-title">
            <button type="button" className="sheet-x icon-btn" onClick={close} aria-label="Fermer"><X size={19} /></button>
            <AnimatePresence mode="wait" initial={false}>
              {m.step === undefined && (
                <motion.div key="view" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.24, ease: EASE }}>
                  <div className="sheet-head">
                    <span className="eyebrow sm">{[p.category, p.city].filter(Boolean).join(' · ') || 'Profil'}</span>
                    <h2 id="sheet-title">{p.name}</h2>
                    <div className="sheet-meta">
                      {st ? <span className="prating dark"><Star size={13} fill="currentColor" strokeWidth={0} /> {rating(st.sum, st.n)} <i>· {st.n} avis</i></span>
                        : <span className="muted">Aucun avis pour le moment</span>}
                      <span className={`dot${p.available === false ? ' red' : ' green'}`}>{p.available === false ? 'Indisponible' : 'Disponible'}</span>
                    </div>
                  </div>

                  <Gallery key={p.id} images={imgs} name={p.name} onZoom={setZoom} />
                  {p.info && <p className="prose">{p.info}</p>}

                  <div className="actions">
                    {p.available === false ? (
                      <div className="notice"><Info size={16} /> Ce profil n’est pas disponible pour le moment.</div>
                    ) : (
                      <button type="button" className="btn grow" onClick={() => {
                        setTicket(''); setDay('');
                        if (location.hash.startsWith('#profil-')) history.replaceState(history.state, '', '#reserver-' + slug(p.name));
                        setM({ id: p.id, step: 1 });
                      }}><CalendarPlus size={17} /> Réserver</button>
                    )}
                    {wa && (
                      <a className="btn btn-wa" target="_blank" rel="noreferrer" href={`https://wa.me/${wa}?text=${encodeURIComponent('Bonjour, je suis intéressé(e) par le profil ' + p.name)}`}>
                        <MessageCircle size={17} /> WhatsApp
                      </a>
                    )}
                    <button type="button" className="btn btn-ghost icon" onClick={share} aria-label="Partager ce profil" title="Partager"><Share2 size={17} /></button>
                  </div>

                  <div className="rev-head">
                    <h3>Avis <span className="count">{revList.length}</span></h3>
                    <button type="button" className="btn btn-soft sm" onClick={() => setShowReview(v => !v)}>{showReview ? 'Fermer' : 'Laisser un avis'}</button>
                  </div>
                  <AnimatePresence initial={false}>
                    {showReview && (
                      <motion.div key="rf" initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.35, ease: EASE }} style={{ overflow: 'hidden' }}>
                        <div className="form-card">
                          <Form label="Publier mon avis" onSend={async (v, f) => {
                            ok(await db.from('reviews').insert({ author: v.author.trim(), rating: Number(v.rating), body: v.body.trim(), profile_id: p.id }));
                            f.reset(); setShowReview(false);
                            toast('Merci ! Ton avis sera publié après validation.', 'ok');
                          }}>
                            <div className="form-grid">
                              <label className="flabel">Ton nom<input name="author" placeholder="Prénom ou pseudo" maxLength={50} required /></label>
                              <label className="flabel">Note
                                <select name="rating" defaultValue="5">{[5, 4, 3, 2, 1].map(n => <option key={n} value={n}>{'★'.repeat(n)} ({n}/5)</option>)}</select>
                              </label>
                            </div>
                            <label className="flabel">Ton avis<textarea name="body" placeholder="Partage ton expérience…" maxLength={600} rows={3} required /></label>
                          </Form>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                  {revList.length > 0 ? (
                    <div className="reviews">{revList.map(r => <Review key={r.id} r={r} />)}</div>
                  ) : !showReview && <p className="muted small">Sois le premier à partager ton expérience.</p>}
                </motion.div>
              )}

              {m.step === 1 && (
                <motion.div key="step1" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.24, ease: EASE }}>
                  <div className="sheet-head">
                    <button type="button" className="back" onClick={() => {
                      if (location.hash.startsWith('#reserver-')) history.replaceState(history.state, '', '#profil-' + slug(p.name));
                      setM({ id: p.id, v: m.v });
                    }}><ChevronLeft size={15} /> Retour au profil</button>
                    <h2 id="sheet-title">Réserver <em>{p.name}</em></h2>
                    <StepDots step={1} />
                  </div>
                  <Form label="Continuer" onSend={v => {
                    if (!v.d) throw Error('Choisis une durée.');
                    if (!v.day) throw Error('Choisis un jour.');
                    if (!v.time) throw Error('Choisis un créneau horaire.');
                    setM({ id: p.id, step: 2, v });
                  }}>
                    <label className="flabel">Durée
                      <select name="d" defaultValue={m.v?.d || ''} required>
                        <option value="" disabled>Choisir…</option>
                        {D.durations.map(x => <option key={x.id} value={x.id}>{x.name} — {money(x.price)}</option>)}
                      </select>
                    </label>
                    <div className="flabel">Jour
                      <Calendar value={day} onChange={setDay} min={today} max={maxDay} />
                    </div>
                    <div className="flabel">Heure
                      <div className="times" key={day || 'none'} role="radiogroup" aria-label="Créneau horaire">
                        {HOURS.map(h => {
                          const isTaken = taken.some(s => s.d === day && s.t === h);
                          return (
                            <label key={h} className={`time${isTaken || !day ? ' off' : ''}`}>
                              <input type="radio" name="time" value={h} required disabled={isTaken || !day} defaultChecked={m.v?.time === h} />
                              <span>{h}</span>
                            </label>
                          );
                        })}
                      </div>
                      {!day && <span className="hint">Choisis d’abord un jour pour voir les heures disponibles.</span>}
                    </div>
                    <div className="form-grid three">
                      <label className="flabel">Nom<input name="nom" placeholder="Ton nom" autoComplete="name" defaultValue={m.v?.nom} required /></label>
                      <label className="flabel">Email<input name="email" type="email" placeholder="toi@email.com" autoComplete="email" defaultValue={m.v?.email} required /></label>
                      <label className="flabel">Téléphone<input name="tel" type="tel" placeholder="+229 …" autoComplete="tel" defaultValue={m.v?.tel} required /></label>
                    </div>
                  </Form>
                </motion.div>
              )}

              {m.step === 2 && d && (
                <motion.div key="step2" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.24, ease: EASE }}>
                  <div className="sheet-head">
                    <button type="button" className="back" onClick={() => setM({ id: p.id, step: 1, v: m.v })}><ChevronLeft size={15} /> Modifier</button>
                    <h2 id="sheet-title">Confirmer la réservation</h2>
                    <StepDots step={2} />
                  </div>
                  <div className="summary">
                    <div className="srow"><span>Profil</span><b>{p.name}</b></div>
                    <div className="srow"><span>Prestation</span><b>{d.name}</b></div>
                    <div className="srow"><span>Créneau</span><b>{dayLabel(m.v.day)} · {m.v.time}</b></div>
                    <div className="srow total"><span>Montant à régler</span><b>{money(d.price)}</b></div>
                  </div>
                  <Form label="Envoyer ma demande" onSend={send}>
                    <div className="form-grid">
                      <label className="flabel">Type de ticket
                        <select value={ticket} onChange={e => setTicket(e.target.value)} required>
                          <option value="" disabled>Choisir…</option>
                          {D.tickets.map(x => <option key={x.id} value={x.id}>{x.name} — {money(x.price)}</option>)}
                        </select>
                      </label>
                      <label className="flabel">Montant du ticket<input value={t ? money(t.price) : ''} placeholder="—" readOnly tabIndex={-1} /></label>
                    </div>
                    <label className="flabel">Code du ticket<input name="code" placeholder="Ex. 4821 9034 1177" required autoComplete="off" autoCapitalize="characters" spellCheck={false} /></label>
                    {t && t.price < d.price && <p className="warn"><AlertTriangle size={14} /> Le ticket choisi est inférieur au montant de la réservation.</p>}
                    <p className="fine">En envoyant, tu acceptes d’être contacté(e) par notre équipe pour valider le créneau.</p>
                  </Form>
                </motion.div>
              )}

              {m.step === 'done' && d && (
                <motion.div key="done" className="done-wrap" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3, ease: EASE }}>
                  <motion.div className="done-ico" initial={{ scale: 0, rotate: -25 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: 'spring', stiffness: 260, damping: 15, delay: 0.08 }}>
                    <Check size={30} strokeWidth={2.6} />
                  </motion.div>
                  <h2 id="sheet-title">Demande envoyée</h2>
                  <p className="muted">Merci {m.v?.nom} ! Notre équipe vérifie ton ticket et te contacte rapidement pour confirmer le créneau.</p>
                  <div className="summary">
                    <div className="srow"><span>Profil</span><b>{p.name}</b></div>
                    <div className="srow"><span>Prestation</span><b>{d.name}</b></div>
                    <div className="srow"><span>Créneau</span><b>{dayLabel(m.v.day)} · {m.v.time}</b></div>
                    <div className="srow total"><span>Montant</span><b>{money(d.price)}</b></div>
                  </div>
                  <button type="button" className="btn btn-ghost wide" onClick={close}>Fermer</button>
                </motion.div>
              )}
            </AnimatePresence>
          </Modal>
        )}
      </AnimatePresence>

      {/* ---------- Visionneuse photo ---------- */}
      <AnimatePresence>
        {zoom && (
          <motion.div key="zoom" className="zoom" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }} onClick={() => setZoom(null)} role="dialog" aria-modal="true" aria-label="Photo agrandie">
            <motion.img key={zoom} src={cdn(zoom, 1600)} alt="" initial={{ scale: 0.92, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.96, opacity: 0 }} transition={{ duration: 0.35, ease: EASE }} />
            <button type="button" className="icon-btn zoom-x" onClick={e => { e.stopPropagation(); setZoom(null); }} aria-label="Fermer l’agrandissement"><X size={22} /></button>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
