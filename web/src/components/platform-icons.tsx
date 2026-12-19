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

/** Generic globe for web apps (own drawing, not a brand mark). */
function GlobeIcon({ className }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      focusable="false"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
    >
      <circle cx="12" cy="12" r="9.2" />
      <path d="M2.8 12h18.4M12 2.8c2.6 2.6 3.9 5.7 3.9 9.2s-1.3 6.6-3.9 9.2M12 2.8C9.4 5.4 8.1 8.5 8.1 12s1.3 6.6 3.9 9.2" />
    </svg>
  );
}

/** Generic monitor for desktop apps (own drawing, not a brand mark). */
function DesktopIcon({ className }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      focusable="false"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect x="2.6" y="3.8" width="18.8" height="12.6" rx="2" />
      <path d="M8.5 20.2h7M12 16.4v3.8" />
    </svg>
  );
}

export function PlatformIcon({ kind, className }: IconProps & { kind: PlatformKind }) {
  switch (kind) {
    case 'ios':
      return <BrandIcon name="apple" className={className} />;
    case 'android':
      return <BrandIcon name="googleplay" className={className} />;
    case 'web':
      return <GlobeIcon className={className} />;
    case 'desktop':
      return <DesktopIcon className={className} />;
  }
}
