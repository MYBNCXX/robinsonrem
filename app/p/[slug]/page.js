import { notFound } from 'next/navigation';
import {
  ArrowLeft, CalendarPlus, ChevronRight, Clock3, Info, MessageCircle, ShieldCheck, Sparkles, Star,
} from 'lucide-react';
import { cdn, rating as fmtRating, slug as toSlug } from '../../../lib/db';
import { getProfile, getCatalog } from '../../../lib/server';
import { SITE } from '../../../lib/site';
import Brand from '../../components/Brand';
import ThemeToggle from '../../components/ThemeToggle';
import { Footer } from '../../components/Sections';
import Gallery from './Gallery';
import Share from './Share';

export const revalidate = 120;

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const data = await getProfile(slug);
  if (!data) return { title: 'Profil introuvable', robots: { index: false, follow: true } };
  const { p, slug: s, count, avg, images } = data;
  const place = [p.category, p.city].filter(Boolean).join(' à ');
  const title = `${p.name}${place ? ` — ${place}` : ''}`;
  const desc = (p.info || `Découvrez le profil de ${p.name} sur Nos profils : photos, avis et réservation en ligne.`)
    .replace(/\s+/g, ' ').trim().slice(0, 158);
  const img = images[0] ? cdn(images[0], 1200) : undefined;
  return {
    title,
    description: desc,
    alternates: { canonical: `/p/${s}` },
    openGraph: {
      type: 'profile', locale: 'fr_FR', siteName: 'Nos profils', url: `/p/${s}`,
      title: `${title} · Nos profils`, description: desc,
      images: img ? [{ url: img, alt: p.name }] : undefined,
    },
    twitter: { card: 'summary_large_image', title: `${title} · Nos profils`, description: desc, images: img ? [img] : undefined },
  };
}

function Stars({ n, size = 13 }) {
  const full = Math.max(0, Math.min(5, Math.round(Number(n) || 0)));
  return (
    <span className="pf-stars" aria-label={`${full} sur 5`}>
      {[...Array(5)].map((_, k) => <Star key={k} size={size} fill={k < full ? 'currentColor' : 'none'} strokeWidth={k < full ? 0 : 1.6} />)}
    </span>
  );
}

function ReviewItem({ r }) {
  const initial = (r.author || '?').trim().charAt(0).toUpperCase();
  const full = Math.max(0, Math.min(5, Math.round(Number(r.rating) || 0)));
  const date = r.created_at ? new Date(r.created_at).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }) : '';
  return (
    <article className="review">
      <div className="review-top">
        <span className="avatar" aria-hidden="true">{initial}</span>
        <div className="review-who">
          <b>{r.author}</b>
          <span className="rstars" aria-label={`${full} sur 5`}>
            {[...Array(5)].map((_, k) => <Star key={k} size={12} fill={k < full ? 'currentColor' : 'none'} strokeWidth={k < full ? 0 : 1.6} />)}
          </span>
        </div>
        {date && <time>{date}</time>}
      </div>
      <p>{r.body}</p>
    </article>
  );
}

export default async function Page({ params }) {
  const { slug } = await params;
  const data = await getProfile(slug);
  if (!data) notFound();
  const { p, slug: s, reviews, stats, avg, count, available, others, images, wa } = data;
  const cat = await getCatalog();
  const score = count ? avg / count : 0;
  const meta = [p.category, p.city].filter(Boolean).join(' · ') || 'Profil';
  const profileUrl = `${SITE}/p/${s}`;
  const bookUrl = `/#reserver-${s}`;
  const reviewUrl = `/#profil-${s}`;
  const waText = encodeURIComponent(`Bonjour, je suis intéressé(e) par le profil ${p.name}`);

  const ld = {
    '@context': 'https://schema.org',
    '@type': 'ProfilePage',
    url: profileUrl,
    mainEntity: {
      '@type': 'Person',
      name: p.name,
      description: p.info || undefined,
      image: images[0] ? cdn(images[0], 800) : undefined,
      jobTitle: p.category || undefined,
      address: p.city ? { '@type': 'PostalAddress', addressLocality: p.city } : undefined,
      ...(count ? { aggregateRating: { '@type': 'AggregateRating', ratingValue: score.toFixed(1), reviewCount: count, bestRating: 5, worstRating: 1 } } : {}),
    },
  };

  return (
    <div className="pf">
      <header className="pf-nav">
        <a className="brand" href="/" aria-label="Nos profils — retour au catalogue">
          <span className="brand-mark"><Brand size={18} /></span>
          <span className="brand-name">Nos profils</span>
        </a>
        <div className="pf-nav-right">
          <a className="btn btn-ghost sm pf-back" href="/#profils" aria-label="Retour au catalogue">
            <ArrowLeft size={15} /><span className="pf-back-txt">Tout le catalogue</span>
          </a>
          <ThemeToggle />
        </div>
      </header>

      <main className="pf-main">
        <nav className="pf-crumb" aria-label="Fil d’Ariane">
          <a href="/">Accueil</a>
          <ChevronRight size={13} aria-hidden="true" />
          <a href="/#profils">Profils</a>
          <ChevronRight size={13} aria-hidden="true" />
          <span aria-current="page">{p.name}</span>
        </nav>

        <section className="pf-hero" aria-labelledby="pf-name">
          <div className="pf-media">
            <Gallery images={images} name={p.name} vtName={`pf-${s}`} />
          </div>

          <div className="pf-info">
            <span className="eyebrow sm"><Sparkles size={12} /> {meta}</span>
            <h1 id="pf-name">{p.name}</h1>
            <div className="pf-meta">
              {count ? (
                <span className="prating dark">
                  <Star size={13} fill="currentColor" strokeWidth={0} /> {fmtRating(avg, count)} <i>· {count} avis</i>
                </span>
              ) : (
                <span className="prating dark"><Star size={13} /> Nouveau profil</span>
              )}
              <span className={`dot${available ? ' green' : ' red'}`}>{available ? 'Disponible' : 'Indisponible'}</span>
            </div>

            {p.info && <p className="pf-bio">{p.info}</p>}

            <ul className="pf-points">
              <li><ShieldCheck size={16} /> Réservation confirmée par notre équipe</li>
              <li><Clock3 size={16} /> Disponibilités mises à jour en temps réel</li>
              <li><Star size={16} /> Avis laissés par les clients</li>
            </ul>

            <div className="pf-cta">
              {available ? (
                <a className="btn btn-lg" href={bookUrl}><CalendarPlus size={18} /> Réserver ce profil</a>
              ) : (
                <div className="notice"><Info size={16} /> Ce profil n’est pas disponible pour le moment.</div>
              )}
              {wa && (
                <a className="btn btn-wa btn-lg" target="_blank" rel="noreferrer" href={`https://wa.me/${wa}?text=${waText}`}>
                  <MessageCircle size={18} /> WhatsApp
                </a>
              )}
              <Share url={profileUrl} title={p.name} />
            </div>
          </div>
        </section>

        <section className="pf-section" aria-labelledby="pf-avis">
          <div className="pf-sec-head">
            <div>
              <span className="eyebrow sm">Avis clients</span>
              <h2 id="pf-avis">Ce qu’on dit <em>de {p.name}.</em></h2>
            </div>
            {count > 0 && (
              <div className="pf-score">
                <b>{fmtRating(avg, count)}<small>/5</small></b>
                <div className="pf-score-stars">
                  <Stars n={score} size={14} />
                  <span>{count} avis client{count > 1 ? 's' : ''}</span>
                </div>
              </div>
            )}
          </div>

          {count > 0 ? (
            <div className="reviews pf-reviews">
              {reviews.map(r => <ReviewItem key={r.id} r={r} />)}
            </div>
          ) : (
            <div className="empty">
              <div className="empty-ico"><Star size={22} /></div>
              <h3>Pas encore d’avis</h3>
              <p>Sois le premier à partager ton expérience avec {p.name}.</p>
              <a className="btn btn-soft sm" href={reviewUrl}>Laisser un avis</a>
            </div>
          )}
        </section>

        {others.length > 0 && (
          <section className="pf-section" aria-labelledby="pf-autres">
            <div className="pf-sec-head">
              <div>
                <span className="eyebrow sm">À découvrir</span>
                <h2 id="pf-autres">D’autres profils <em>à découvrir.</em></h2>
              </div>
              <a className="btn btn-ghost sm" href="/#profils">Tout le catalogue</a>
            </div>
            <div className="grid pf-others">
              {others.map(o => {
                const st = stats[o.id];
                const sc = st?.n ? st.sum / st.n : 0;
                const os = toSlug(o.name);
                return (
                  <a key={o.id} className={`pcard pcard-link${o.available === false ? ' off' : ''}`} href={`/p/${os}`} aria-label={`Voir le profil de ${o.name}`}>
                    <div className="pimg" style={{ viewTransitionName: `pf-${os}` }}>
                      {o.photo && <img className="ld" src={cdn(o.photo, 560)} alt={o.name} loading="lazy" decoding="async" />}
                      <div className="badges">
                        {o.featured && <span className="badge gold"><Star size={11} fill="currentColor" strokeWidth={0} /> Vedette</span>}
                        {o.available === false && <span className="badge dark">Indisponible</span>}
                      </div>
                      <div className="pmeta">
                        <span className="pcat">{[o.category, o.city].filter(Boolean).join(' · ') || 'Profil'}</span>
                        <h3>{o.name}</h3>
                        <div className="prow">
                          {st?.n ? (
                            <span className="prating"><Star size={12} fill="currentColor" strokeWidth={0} /> {fmtRating(st.sum, st.n)} <i>({st.n})</i></span>
                          ) : (
                            <span className="prating new">Nouveau</span>
                          )}
                          {o.available !== false && <span className="pdot">Disponible</span>}
                        </div>
                      </div>
                    </div>
                  </a>
                );
              })}
            </div>
          </section>
        )}
      </main>

      <Footer />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, '\\u003c') }} />
    </div>
  );
}
