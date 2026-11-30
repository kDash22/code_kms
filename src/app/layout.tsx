import type { Metadata } from 'next';
import localFont from 'next/font/local';
import { event } from '../../data/event';
import 'lenis/dist/lenis.css';
import './globals.css';

const inter = localFont({ src: './fonts/inter.woff2', weight: '400 800', variable: '--font-inter', display: 'swap' });
const jetBrains = localFont({ src: './fonts/jetbrains-mono.woff2', weight: '400 800', variable: '--font-jetbrains', display: 'swap' });
const display = localFont({ src: './fonts/barlow-condensed.woff2', weight: '800', variable: '--font-barlow', display: 'swap' });
const origin = String(event.productionUrl);

export const metadata: Metadata = {
  title: event.name,
  description: event.introduction,
  ...(origin && { metadataBase: new URL(origin), alternates: { canonical: '/' } }),
  openGraph: { title: event.name, description: event.introduction, type: 'website', siteName: event.name, ...(origin && { url: origin }) },
  twitter: { card: 'summary', title: event.name, description: event.introduction },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en" suppressHydrationWarning className={`${inter.variable} ${jetBrains.variable} ${display.variable}`}><body>{children}</body></html>;
}
