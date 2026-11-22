import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'southdv.crm — Gestionale Lead & Outbound Salerno',
  description:
    'CRM commerciale e pipeline di acquisizione per southdv.studio: gestione lead a Salerno, 1-click WhatsApp, script di vendita e tracking conversioni.',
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
    <html lang="it" className="dark" suppressHydrationWarning>
      <body
        className="bg-[#090a0c] text-[#e7e9ea] antialiased selection:bg-brand-blue selection:text-black"
        suppressHydrationWarning
      >
        {children}
      </body>
    </html>
  );
}
