import type { Metadata } from 'next';
import './globals.css';

const GOOGLE_FONTS_HREF =
  'https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600&family=Montserrat:wght@400;500;600;700&family=Outfit:wght@400;500;600;700&family=Playfair+Display:wght@500;700&family=Plus+Jakarta+Sans:wght@400;500;600;700&family=Poppins:wght@400;500;600;700&family=Roboto:wght@400;500;700&family=Space+Grotesk:wght@400;500;600;700&display=swap';

const APP_BASE_URL =
  process.env.NEXT_PUBLIC_APP_URL || 'https://narrastudio-fakeig.vercel.app';

export const metadata: Metadata = {
  metadataBase: new URL(APP_BASE_URL),
  title: 'Narrative Studio — Fake IG',
  description: '',
  openGraph: {
    url: APP_BASE_URL,
    title: 'Narrative Studio — Fake IG',
    description: '',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Narrative Studio — Fake IG',
    description: '',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          rel="stylesheet"
          href={GOOGLE_FONTS_HREF}
          crossOrigin="anonymous"
        />
      </head>
      <body
        suppressHydrationWarning
        className="min-h-screen bg-[#F2F2F7] text-[#1C1C1E] antialiased font-[family-name:var(--font-dmsans)]"
      >
        {children}
      </body>
    </html>
  );
}
