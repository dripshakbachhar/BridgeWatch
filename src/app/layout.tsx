import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import localFont from 'next/font/local';
import SiteHeader from '@/components/layout/SiteHeader';
import SiteFooter from '@/components/layout/SiteFooter';
import { SITE_CONFIG } from '@/data/site';
import { assetPath } from '@/lib/assetPath';
import './globals.css';

const serif = localFont({
  src: [{ path: './fonts/dm-serif-display-400.woff2', weight: '400', style: 'normal' }],
  variable: '--font-serif',
  display: 'swap',
});

const inter = localFont({
  src: [
    { path: './fonts/inter-400.woff2', weight: '400', style: 'normal' },
    { path: './fonts/inter-500.woff2', weight: '500', style: 'normal' },
    { path: './fonts/inter-600.woff2', weight: '600', style: 'normal' },
  ],
  variable: '--font-inter',
  display: 'swap',
});

const mono = localFont({
  src: [
    { path: './fonts/ibm-plex-mono-400.woff2', weight: '400', style: 'normal' },
    { path: './fonts/ibm-plex-mono-500.woff2', weight: '500', style: 'normal' },
  ],
  variable: '--font-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: {
    default: `${SITE_CONFIG.brandName} — Civil Engineering Research & Infrastructure Intelligence`,
    template: `%s | ${SITE_CONFIG.brandName}`,
  },
  description: SITE_CONFIG.description,
  icons: {
    icon: assetPath('/bridgewatch-mark.png'),
  },
  openGraph: {
    title: `${SITE_CONFIG.brandName} — Civil Engineering Research & Infrastructure Intelligence`,
    description: SITE_CONFIG.description,
    type: 'website',
  },
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en" className={`${serif.variable} ${inter.variable} ${mono.variable}`}>
      <body className="flex min-h-screen flex-col bg-[var(--bw-ivory)] text-[var(--bw-charcoal)]">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:bg-[var(--bw-charcoal)] focus:px-4 focus:py-2 focus:font-mono focus:text-xs focus:text-[var(--bw-ivory)]"
        >
          Skip to main content
        </a>
        <SiteHeader />
        <main id="main-content" className="flex-1">
          {children}
        </main>
        <SiteFooter />
      </body>
    </html>
  );
}
