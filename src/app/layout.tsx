import type { Metadata } from 'next';
import { Plus_Jakarta_Sans, IBM_Plex_Mono } from 'next/font/google';
import './globals.css';

const sans = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-sans',
  display: 'swap',
});

const mono = IBM_Plex_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'southdv.crm — Gestionale Acquisizione & Clienti',
  description:
    'Workspace commerciale per southdv.studio: pipeline acquisizione, mappa prospecting locale, campagne email e gestione abbonamenti.',
  icons: {
    icon: '/favicon.ico',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="it" className={`dark ${sans.variable} ${mono.variable}`} suppressHydrationWarning>
      <body
        className="font-sans antialiased bg-[var(--bg-canvas)] text-[var(--fg-primary)]"
        suppressHydrationWarning
      >
        {children}
      </body>
    </html>
  );
}
