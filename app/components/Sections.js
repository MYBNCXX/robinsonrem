'use client';
import { motion } from 'motion/react';
import { CalendarCheck, CreditCard, UserRoundSearch } from 'lucide-react';
import Brand from './Brand';

const EASE = [0.16, 1, 0.3, 1];

const STEPS = [
  { n: '01', Icon: UserRoundSearch, title: 'Choisissez un profil', text: 'Parcourez la sélection, consultez les photos, les informations et les avis.' },
  { n: '02', Icon: CalendarCheck, title: 'Réservez votre créneau', text: 'Choisissez une durée et une heure parmi les disponibilités en temps réel.' },
  { n: '03', Icon: CreditCard, title: 'Confirmez en toute discrétion', text: 'Réglez les frais, envoyez votre ticket : notre équipe valide et vous contacte.' },
];

export function Steps() {
  return (
    <section id="etapes" className="steps-wrap" aria-label="Comment ça marche">
      <div className="steps">
        {STEPS.map(({ n, Icon, title, text }, i) => (
          <motion.div
            key={n}
            className="step"
            initial={{ opacity: 0, y: 26 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-60px' }}
            transition={{ duration: 0.7, ease: EASE, delay: i * 0.08 }}
          >
            <div className="step-top"><span className="step-n">{n}</span><span className="step-ico"><Icon size={18} /></span></div>
            <h3>{title}</h3>
            <p>{text}</p>
          </motion.div>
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
