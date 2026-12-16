// Données de démonstration — utilisées uniquement pour la vérification visuelle locale (NEXT_PUBLIC_DEMO=1).
const U = (id, w = 800) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=80`;
const P = [
  ['Awa', 'Massage & Bien-être', 'Cotonou', true, true, 'photo-1494790108377-be9c29b29330', 'photo-1517841905240-472988babdf9', 'photo-1524504388940-b1c1722653e1', 'Accueillante et attentionnée, je vous reçois dans un cadre calme et raffiné au cœur de Cotonou. Massages relaxants, moments de détente et discussions agréables au programme.'],
  ['Élodie', 'Compagnie & Événements', 'Cotonou', true, true, 'photo-1534528741775-53994a69daeb', 'photo-1529626455594-4ff0802cfb7e', '', 'Élégante et souriante, je vous accompagne lors de vos dîners, soirées privées et événements professionnels. Discrétion absolue garantie.'],
  ['Sarah', 'Massage relaxant', 'Porto-Novo', false, true, 'photo-1517841905240-472988babdf9', 'photo-1488426862026-3ee34a7d66df', '', 'Passionnée par les techniques de relaxation, je propose des massages aux huiles essentielles dans une ambiance douce et apaisante.'],
  ['Mireille', 'Coaching & Remise en forme', 'Abomey-Calavi', false, true, 'photo-1544005313-94ddf0286df2', 'photo-1502823403499-6ccfcf4fb453', '', 'Coach certifiée, je vous accompagne avec bienveillance dans vos objectifs de remise en forme, à domicile ou en extérieur.'],
  ['Kevin', 'Massage sportif', 'Cotonou', false, false, 'photo-1507003211169-0a1dd7228f2d', 'photo-1500648767791-00dcc994a43e', '', 'Kinésithérapeute de formation, je soulage les tensions musculaires après l’effort par des massages profonds et ciblés.'],
  ['Diane', 'Compagnie & Sorties', 'Cotonou', false, true, 'photo-1529626455594-4ff0802cfb7e', '', '', 'Nouvelle sur la plateforme, j’aime les sorties culturelles, les bons restaurants et les longues conversations. Au plaisir de vous rencontrer.'],
  ['Grâce', 'Massage & Spa', 'Ouidah', true, true, 'photo-1531123897727-8f129e1688ce', 'photo-1509967419530-da38b4704bc6', '', 'Notre espace de soins vous accueille face à la mer pour une parenthèse de calme : gommage, enveloppement et massage suédois.'],
  ['Lionel', 'Massage thérapeutique', 'Porto-Novo', false, true, 'photo-1506794778202-cad84cf45f1d', 'photo-1472099645785-5658abf4ff4e', '', 'Praticien expérimenté, je reçois sur rendez-vous pour des séances de massage thérapeutique personnalisées.'],
];
const R = [
  ['Awa', 5, 'Mariam', 'Un accueil remarquable et un massage vraiment relaxant. Je reviendrai sans hésiter !', true],
  ['Awa', 5, 'Koffi', 'Très professionnelle, cadre propre et agréable. Rien à redire.', true],
  ['Awa', 4, 'Nadia', 'Excellente expérience, prise de rendez-vous simple et rapide.', true],
  ['Élodie', 5, 'Arnaud', 'Une soirée très agréable en sa compagnie. Élégante et ponctuelle.', true],
  ['Élodie', 5, 'Sandrine', 'Discrète et de très bonne compagnie, je recommande vivement.', true],
  ['Mireille', 4, 'Rachid', 'Des séances exigeantes mais toujours motivantes. Très bon suivi.', true],
  ['Grâce', 5, 'Estelle', 'Un vrai moment de détente face à la mer. Le spa est magnifique.', true],
  ['Lionel', 5, 'Boris', 'Dos débloqué en une séance. Très à l’écoute.', true],
];
let cache = null;
export function demo() {
  if (cache) return cache;
  const base = Date.now();
  const profiles = P.map(([name, category, city, featured, available, main, p2, p3, info], i) => ({
    id: 'p' + i, name, category, city, featured, available, info,
    photo: U(main), photos: [p2, p3].filter(Boolean).map(u => U(u)), created_at: new Date(base - i * 86400000).toISOString(),
  }));
  const durations = [
    { id: 'd1', name: '30 minutes', price: 5000 }, { id: 'd2', name: '1 heure', price: 10000 },
    { id: 'd3', name: '2 heures', price: 18000 }, { id: 'd4', name: 'Nuit', price: 50000 },
  ];
  const tickets = [
    { id: 't1', name: 'Ticket 5 000', price: 5000 }, { id: 't2', name: 'Ticket 10 000', price: 10000 },
    { id: 't3', name: 'Ticket 20 000', price: 20000 }, { id: 't4', name: 'Ticket 50 000', price: 50000 },
  ];
  const reviews = R.map(([who, rating, author, body, approved], i) => ({
    id: 'r' + i, profile_id: profiles.find(p => p.name === who).id, rating, author, body, approved,
    created_at: new Date(base - (i + 2) * 86400000 * 3).toISOString(),
  }));
  cache = { profiles, durations, tickets, reviews };
  return cache;
}
