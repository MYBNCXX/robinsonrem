'use client';
import { CalendarCheck, CreditCard, UserRoundSearch } from 'lucide-react';
import Brand from './Brand';

const STEPS = [
  { n: '01', Icon: UserRoundSearch, title: 'Choisissez un profil', text: 'Parcourez la sélection, consultez les photos, les informations et les avis.' },
  { n: '02', Icon: CalendarCheck, title: 'Réservez votre créneau', text: 'Choisissez une durée et une heure parmi les disponibilités en temps réel.' },
  { n: '03', Icon: CreditCard, title: 'Confirmez en toute discrétion', text: 'Réglez les frais, envoyez votre ticket : notre équipe valide et vous contacte.' },
];

export function Steps() {
  return (
    <section id="etapes" className="steps-wrap" aria-labelledby="etapes-title">
      <div className="sec-head">
        <div>
          <span className="eyebrow sm">Comment ça marche</span>
          <h2 id="etapes-title">Réserver, <em>en trois temps.</em></h2>
        </div>
      </div>
      <div className="steps">
        {STEPS.map(({ n, Icon, title, text }) => (
          <div key={n} className="step">
            <div className="step-top"><span className="step-n">{n}</span><span className="step-ico"><Icon size={18} /></span></div>
            <h3>{title}</h3>
            <p>{text}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

export function Marquee({ names }) {
  if (!names.length) return null;
  const group = names.map((n, i) => (
    <span key={i} className="mq-item">{n}<i aria-hidden="true">✦</i></span>
  ));
  return (
    <div className="mq" aria-hidden="true">
      <div className="mq-track">
        <div className="mq-group">{group}</div>
        <div className="mq-group">{group}</div>
      </div>
    </div>
  );
}

export function Footer({ onExplore }) {
  return (
    <>
      <section className="cta-band">
        <div className="cta-inner">
          <span className="eyebrow on-dark">Prêt(e) à réserver ?</span>
          <h2>Votre prochain moment<br /><em>commence ici.</em></h2>
          <p>Choisissez un profil, un créneau — nous nous occupons du reste.</p>
          <a className="btn btn-lg btn-cta" href={onExplore ? '#profils' : '/#profils'} onClick={onExplore ? e => { e.preventDefault(); onExplore(); } : undefined}>Voir les profils</a>
        </div>
      </section>
      <footer className="footer">
        <div className="footer-brand">
          <span className="brand-mark"><Brand size={18} /></span>
          <div>
            <b>Nos profils</b>
            <p>Une sélection soignée, réservée avec discrétion.</p>
          </div>
        </div>
        <div className="footer-meta">
          <span>© {new Date().getFullYear()} Nos profils</span>
          <span>Réservation confirmée par notre équipe</span>
        </div>
      </footer>
    </>
  );
}
