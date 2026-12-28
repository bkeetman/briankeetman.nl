import { getTemplateCopy } from '@/sanity/lib/templates';
import type { Metadata, Viewport } from 'next';
import localFont from 'next/font/local';
import { GeistSans } from 'geist/font/sans';

import { UmamiAnalytics } from '@/components/umami-analytics';
import { siteName, siteUrl } from '@/lib/seo';

import './globals.css';

// Self-hosted from the woff2 files in ./fonts (SIL OFL, licenses alongside).
const inter = localFont({
  src: './fonts/inter.woff2',
  weight: '300 700',
  style: 'normal',
  display: 'swap',
  variable: '--font-inter',
});

const bebasNeue = localFont({
  src: './fonts/bebas-neue.woff2',
  weight: '400',
  style: 'normal',
  display: 'swap',
  variable: '--font-bebas-neue',
});

export async function generateMetadata(): Promise<Metadata> {
  const copy = await getTemplateCopy('siteSettings');
  return {
  metadataBase: new URL(siteUrl),
  title: {
    default: copy.seoTitle,
    template: `%s | ${siteName}`,
  },
  description: copy.seoDescription,
  applicationName: siteName,
  authors: [{ name: siteName, url: siteUrl }],
  creator: siteName,
  openGraph: {
    type: 'website',
    locale: 'nl_NL',
    url: '/',
    siteName,
    title: copy.seoTitle,
    description: copy.seoDescription,
  },
  twitter: {
    card: 'summary_large_image',
    title: copy.seoTitle,
    description: copy.seoDescription,
  },
};

}

export const viewport: Viewport = {
  themeColor: '#1a1919',
  colorScheme: 'dark',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html suppressHydrationWarning={true} lang="nl" className="dark">
      <body
        className={`${inter.variable} ${bebasNeue.variable} ${GeistSans.variable} font-sans min-h-screen text-white bk-bg-gradient`}
      >
        {children}
        <UmamiAnalytics />
      </body>
    </html>
  );
}
