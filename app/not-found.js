import { ArrowLeft } from 'lucide-react';
import Brand from './components/Brand';

export const metadata = {
  title: 'Page introuvable',
  robots: { index: false, follow: true },
};

export default function NotFound() {
  return (
    <main className="state-page">
      <div className="state-card nf-card">
        <span className="brand-mark"><Brand size={26} /></span>
        <h1>Profil <em>introuvable.</em></h1>
        <p>Ce profil n’existe plus ou n’est pas encore publié. Découvre les autres profils de notre sélection.</p>
        <a className="btn" href="/"><ArrowLeft size={16} /> Retour au catalogue</a>
      </div>
    </main>
  );
}
