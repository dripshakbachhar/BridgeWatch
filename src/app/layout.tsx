import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import '../styles.css';

export const metadata: Metadata = {
  title: 'BridgeWatch — Nepal Bridge Intelligence',
  description:
    'Source-aware Nepal bridge intelligence, transparent infrastructure evidence, hazard context, and reproducible engineering research.',
  icons: {
    icon: '/bridgewatch-mark.png',
  },
};

export const viewport: Viewport = {
  themeColor: '#081018',
};

export default function RootLayout({
  children,
}: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
