export type ProjectTheme = {
  accent: string;
  accentMuted: string;
  cardBg: string;
  fontFamily: string;
  textMuted: string;
  logo?: string;
  logoAlt?: string;
  /** Local screenshot that overrides the Sanity mainImage as preview. */
  preview?: string;
  /** Real screenshots from the project repo or site, shown as cards. */
  screenshots?: ProjectScreenshot[];
  /**
   * Screenshot srcs (from `screenshots`) shown beside the title on the
   * detail page, in order. Promoted shots are left out of the gallery below.
   */
  hero?: string[];
  /**
   * Screenshot src for the /projects card when there is no `preview` and no
   * Sanity mainImage. Shown whole (contain), so no controls are cut off.
   */
  thumbnail?: string;
};

export type ProjectScreenshot = {
  src: string;
  alt: string;
  width: number;
  height: number;
  /** Device label shown on the card. */
  device: 'Mobiel' | 'Web' | 'Desktop';
};

const themes: Record<string, ProjectTheme> = {
  oddfellows: {
    accent: '#d4b761',
    accentMuted: 'rgba(212,183,97,0.15)',
    cardBg: '#14233d',
    fontFamily: 'var(--font-inter), system-ui, sans-serif',
    textMuted: '#c4cfdf',
    logo: '/projects/oddfellows-logo.png',
    logoAlt: 'OddFellows.app logo met drie verbonden schakels',
    screenshots: [
      {
        src: '/projects/oddfellows-app-start.jpg',
        alt: 'Startscherm met lidkaart en komende activiteiten',
        width: 598,
        height: 1300,
        device: 'Mobiel',
      },
      {
        src: '/projects/oddfellows-app-agenda.jpg',
        alt: 'Agenda met bijeenkomsten en activiteiten',
        width: 598,
        height: 1300,
        device: 'Mobiel',
      },
    ],
    hero: ['/projects/oddfellows-app-start.jpg'],
  },
  dingetje: {
    accent: '#7c3aed',
    accentMuted: 'rgba(124,58,237,0.15)',
    cardBg: '#1a0d26',
    fontFamily: 'var(--font-geist-sans), system-ui, sans-serif',
    textMuted: '#a3a3a3',
    logo: '/projects/dingetje-icon.png',
    logoAlt: 'Dingetje logo',
    preview: '/projects/dingetje-preview.jpg',
    screenshots: [
      {
        src: '/projects/dingetje-preview.jpg',
        alt: 'Een nieuw Dingetje aanmaken in de webapp',
        width: 1100,
        height: 688,
        device: 'Web',
      },
      {
        src: '/projects/dingetje-app-maken.jpg',
        alt: 'Een bijeenkomst maken met datum, locatie en optionele tickets',
        width: 598,
        height: 1300,
        device: 'Mobiel',
      },
      {
        src: '/projects/dingetje-app-uitnodiging.jpg',
        alt: 'Uitnodiging voor een bijeenkomst met reacties van gasten',
        width: 598,
        height: 1300,
        device: 'Mobiel',
      },
    ],
    hero: ['/projects/dingetje-app-maken.jpg', '/projects/dingetje-app-uitnodiging.jpg'],
  },
  folio: {
    accent: '#ea580c',
    accentMuted: 'rgba(234,88,12,0.12)',
    cardBg: '#111418',
    fontFamily: '"SF Pro Text", "SF Pro Display", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
    textMuted: '#8b949e',
    logo: '/projects/folio-logo.png',
    logoAlt: 'Folio logo',
    screenshots: [
      {
        src: '/projects/folio-screenshot-dark.png',
        alt: 'De bibliotheek in het donkere thema, gefilterd op auteur, met boekdetails ernaast',
        width: 1600,
        height: 1103,
        device: 'Desktop',
      },
      {
        src: '/projects/folio-screenshot-light.png',
        alt: 'Dezelfde bibliotheek in het lichte thema, met de bibliotheekgezondheid in de zijbalk',
        width: 1600,
        height: 1103,
        device: 'Desktop',
      },
    ],
    hero: ['/projects/folio-screenshot-dark.png'],
    thumbnail: '/projects/folio-screenshot-dark.png',
  },
  sitehome: {
    accent: '#fafafa',
    accentMuted: 'rgba(250,250,250,0.10)',
    cardBg: '#171717',
    fontFamily: 'var(--font-inter), system-ui, sans-serif',
    textMuted: '#aaaaaa',
    logo: '/projects/sitehome-logo.png',
    logoAlt: 'SiteHome logo',
    preview: '/projects/sitehome-preview.jpg',
    screenshots: [
      {
        src: '/projects/sitehome-app-content.webp',
        alt: 'Overzicht van de blogposts van een gekoppelde website',
        width: 640,
        height: 1307,
        device: 'Mobiel',
      },
      {
        src: '/projects/sitehome-app-editor.webp',
        alt: 'Een blogpost bewerken met titel, intro, datum en afbeelding',
        width: 640,
        height: 1296,
        device: 'Mobiel',
      },
    ],
    hero: ['/projects/sitehome-app-content.webp', '/projects/sitehome-app-editor.webp'],
  },
};

const fallback: ProjectTheme = {
  accent: '#d5147b',
  accentMuted: 'rgba(213,20,123,0.12)',
  cardBg: '#2a2a2a',
  fontFamily: 'var(--font-inter), system-ui, sans-serif',
  textMuted: 'rgba(255,255,255,0.50)',
};

export type ProjectCmsMedia = {
  screenshots?: Array<{
    image?: { asset?: { url?: string; metadata?: { dimensions?: { width: number; height: number } } } };
    alt?: string;
    device?: ProjectScreenshot['device'];
    hero?: boolean;
  }>;
  logo?: { asset?: { url?: string }; alt?: string };
  preview?: { asset?: { url?: string } };
  thumbnail?: { asset?: { url?: string } };
};

export function getProjectTheme(slug: string, media?: ProjectCmsMedia | null): ProjectTheme {
  const local = themes[slug] ?? fallback;
  if (!media) return local;
  const screenshots = media.screenshots?.flatMap((shot) => {
    const src = shot.image?.asset?.url;
    const dimensions = shot.image?.asset?.metadata?.dimensions;
    return src && dimensions ? [{ src, ...dimensions, alt: shot.alt ?? '', device: shot.device ?? 'Web' as const }] : [];
  });
  return {
    ...local,
    // Presence of the CMS collection is authoritative, including an empty array.
    ...(screenshots !== undefined ? {
      screenshots,
      hero: media.screenshots?.filter((shot) => shot.hero).flatMap((shot) => shot.image?.asset?.url ? [shot.image.asset.url] : []),
    } : {}),
    logo: media.logo?.asset?.url ?? local.logo,
    logoAlt: media.logo?.alt ?? local.logoAlt,
    preview: media.preview?.asset?.url ?? local.preview,
    thumbnail: media.thumbnail?.asset?.url ?? local.thumbnail,
  };
}

/**
 * Splits a theme's screenshots into the shots promoted to the detail header
 * and the rest for the gallery. Deduplicated by src, so no shot shows twice.
 */
export function getProjectMedia(theme: ProjectTheme): {
  hero: ProjectScreenshot[];
  gallery: ProjectScreenshot[];
} {
  const unique = new Map<string, ProjectScreenshot>();
  for (const shot of theme.screenshots ?? []) {
    if (!unique.has(shot.src)) unique.set(shot.src, shot);
  }
  const hero = [...new Set(theme.hero ?? [])]
    .map((src) => unique.get(src))
    .filter((shot): shot is ProjectScreenshot => Boolean(shot));
  const promoted = new Set(hero.map((shot) => shot.src));
  const gallery = [...unique.values()].filter((shot) => !promoted.has(shot.src));
  return { hero, gallery };
}
