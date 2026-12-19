import type { ReactNode } from 'react';

import { SiteFooter } from '@/components/site/site-footer';
import { SiteHeader } from '@/components/site/site-header';

/**
 * Layout for every subpage: dark #1A1919 canvas with the ambient glow,
 * the shared header and footer, and a <main id="main"> for the skip link.
 */
export function PageShell({ children }: { children: ReactNode }) {
  return (
    <div className="bk-page" id="top">
      <SiteHeader />
      <main id="main">{children}</main>
      <SiteFooter />
    </div>
  );
}
