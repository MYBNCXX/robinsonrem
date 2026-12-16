import './globals.css';
import { Fraunces, Manrope } from 'next/font/google';
import SmoothScroll from './components/SmoothScroll';

const display = Fraunces({ subsets: ['latin'], display: 'swap', variable: '--font-display', axes: ['opsz'] });
const sans = Manrope({ subsets: ['latin'], display: 'swap', variable: '--font-sans' });

const SITE = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';
const TITLE = 'Nos profils — Des profils d’exception, à réserver en toute discrétion';
const DESC = 'Découvrez une sélection soignée de profils : photos, avis, disponibilités en temps réel et réservation simple par créneau, confirmée par notre équipe.';

export const metadata = {
  metadataBase: new URL(SITE),
  title: { default: TITLE, template: '%s · Nos profils' },
  description: DESC,
  applicationName: 'Nos profils',
  keywords: ['profils', 'réservation', 'avis', 'catalogue'],
  openGraph: { type: 'website', locale: 'fr_FR', siteName: 'Nos profils', title: TITLE, description: DESC },
  twitter: { card: 'summary_large_image', title: TITLE, description: DESC },
  robots: { index: true, follow: true },
};

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#f4f0e7' },
    { media: '(prefers-color-scheme: dark)', color: '#0b0d0c' },
  ],
};

const themeScript = `(function(){try{var t=localStorage.getItem('np-theme');if(t!=='dark'&&t!=='light'){t=window.matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'}document.documentElement.dataset.theme=t}catch(e){}})();`;

export default function Layout({ children }) {
  return (
    <html lang="fr" suppressHydrationWarning className={`${display.variable} ${sans.variable}`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <SmoothScroll />
        {children}
      </body>
    </html>
  );
}
