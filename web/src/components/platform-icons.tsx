import { Globe, Monitor } from 'lucide-react';

import { brandIcons, type BrandIconName } from '@/lib/brand-icons';
import type { PlatformKind } from '@/lib/projectPlatforms';

type IconProps = { className?: string };

/** Monochrome Simple Icons glyph, drawn in the current text colour. */
export function BrandIcon({ name, className }: IconProps & { name: BrandIconName }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" className={className} fill="currentColor">
      <path d={brandIcons[name].path} />
    </svg>
  );
}

/**
 * Platform glyph. iOS and Android use the Apple and Google Play marks from
 * Simple Icons; web and desktop use Lucide's generic Globe and Monitor
 * (lucide-react 1.94.0, ISC), because Simple Icons only has brand marks.
 */
export function PlatformIcon({ kind, className }: IconProps & { kind: PlatformKind }) {
  switch (kind) {
    case 'ios':
      return <BrandIcon name="apple" className={className} />;
    case 'android':
      return <BrandIcon name="googleplay" className={className} />;
    case 'web':
      return <Globe aria-hidden="true" focusable="false" className={className} strokeWidth={1.8} />;
    case 'desktop':
      return <Monitor aria-hidden="true" focusable="false" className={className} strokeWidth={1.8} />;
  }
}
