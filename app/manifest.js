import { SITE } from '../lib/site';

export default function manifest() {
  return {
    name: 'Nos profils — Des profils d’exception',
    short_name: 'Nos profils',
    description: 'Une sélection soignée de profils : photos, avis, disponibilités en temps réel et réservation simple, confirmée par notre équipe.',
    id: '/',
    start_url: '/',
    scope: '/',
    display: 'standalone',
    orientation: 'portrait-primary',
    lang: 'fr',
    dir: 'ltr',
    background_color: '#f4f0e7',
    theme_color: '#1c5443',
    icons: [
      { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
      { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
      { src: '/icons/maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  };
}
