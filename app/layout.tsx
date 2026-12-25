import type { Metadata } from 'next';
import {
  Plus_Jakarta_Sans,
  DM_Sans,
  JetBrains_Mono,
  Inter,
  Poppins,
  Roboto,
  Montserrat,
  Outfit,
  Space_Grotesk,
  Playfair_Display,
} from 'next/font/google';
import './globals.css';

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-jakarta',
});

const dmSans = DM_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-dmsans',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-mono',
});

const inter = Inter({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-inter',
});

const poppins = Poppins({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-poppins',
});

const roboto = Roboto({
  subsets: ['latin'],
  weight: ['400', '500', '700'],
  variable: '--font-roboto',
});

const montserrat = Montserrat({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-montserrat',
});

const outfit = Outfit({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-outfit',
});

const spaceGrotesk = Space_Grotesk({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-space',
});

const playfair = Playfair_Display({
  subsets: ['latin'],
  weight: ['500', '700'],
  variable: '--font-playfair',
});

export const metadata: Metadata = {
  title: 'Narrative Studio — Fake IG',
  description: '',
  openGraph: {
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
  const fontVars = [
    plusJakarta.variable,
    dmSans.variable,
    jetbrainsMono.variable,
    inter.variable,
    poppins.variable,
    roboto.variable,
    montserrat.variable,
    outfit.variable,
    spaceGrotesk.variable,
    playfair.variable,
  ].join(' ');

  return (
    <html lang="id" className={fontVars} suppressHydrationWarning>
      <body
        suppressHydrationWarning
        className="min-h-screen bg-[#F2F2F7] text-[#1C1C1E] antialiased font-[family-name:var(--font-dmsans)]"
      >
        {children}
      </body>
    </html>
  );
}
