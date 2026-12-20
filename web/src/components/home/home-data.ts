import { urlFor } from '@/sanity/lib/image';
import { mapClientCards, type CuratedClientCard, resolveAppHref } from '@/lib/home-content';
import { sanityFetch } from '@/sanity/lib/live';
import { getTemplateCopy, getTemplateImages } from '@/sanity/lib/templates';
import type { StaticImageData } from 'next/image';

import { getProjectPlatforms, type ProjectPlatform } from '@/lib/projectPlatforms';

import folioIcon from '../../../public/home/folio-icon.png';
import oddfellowsIcon from '../../../public/home/oddfellows-icon.png';
import sitehomeIcon from '../../../public/home/sitehome-icon.png';
import verkleedkist from '../../../public/home/verkleedkist.jpg';
import campingFiederels from '../../../public/portfolio/client-sites/camping-fiederels.jpg';
import levelDevelopments from '../../../public/portfolio/client-sites/level-developments.jpg';
import madeByMyBrother from '../../../public/portfolio/client-sites/made-by-my-brother.jpg';
import dingetjeIcon from '../../../public/projects/dingetje-icon.png';

/** Temporary released-content fallback until the reviewed migration is applied. */
export type ClientCase = {
  id?: string;
  title: string;
  /** Short Dutch description. Omitted when no approved copy exists yet. */
  description?: string;
  href: string;
  linkLabel: string;
  external: boolean;
  /** Tint used for the card glow and active border. */
  paper: string;
  image?: StaticImageData;
  imageAlt?: string;
  imagePosition?: string;
};

export const clientCases: ClientCase[] = [
  {
    title: 'Camping Fiederels',
    description:
      'Een plek in Bant om te kamperen, te fietsen en te blijven slapen. Bezoekers vinden er hun verblijf en kunnen direct reserveren.',
    href: 'https://www.campingfiederels.nl/',
    linkLabel: 'Bekijk website',
    external: true,
    paper: '#bfc9b5',
    image: campingFiederels,
  },
  {
    title: 'Made by My Brother',
    description:
      'Een kijkje in de werkplaats in Emmeloord. Van de houtkeuze tot het eindresultaat laat de site zien hoe een meubel op maat ontstaat.',
    href: 'https://www.madebymybrother.nl/',
    linkLabel: 'Bekijk website',
    external: true,
    paper: '#d7bca5',
    image: madeByMyBrother,
  },
  {
    title: 'Level Developments',
    description:
      'De ontwikkelaar presenteert duurzame huisvestingsprojecten. Het team houdt projecten en nieuws zelf bij.',
    href: 'https://www.leveldevelopments.nl/',
    linkLabel: 'Bekijk website',
    external: true,
    paper: '#b6c8d2',
    image: levelDevelopments,
  },
  {
    title: 'De Verkleedkist',
    description:
      "Kleurrijke site voor kinderfeestjes en verkleedkisten, met een eigen CMS om zelf thema's en foto's aan te passen.",
    href: 'https://verkleedkist.nl',
    linkLabel: 'Bekijk website',
    external: true,
    paper: '#e4bfd0',
    image: verkleedkist,
  },
];

export type OwnApp = {
  title: string;
  description: string;
  href: string;
  status: 'Live' | 'Bèta';
  /** Temporary initials when there is no icon yet. */
  mark?: string;
  icon?: StaticImageData;
  iconAlt?: string;
  /** Verified platforms; see src/lib/projectPlatforms.ts for the evidence. */
  platforms: ProjectPlatform[];
};

export const ownApps: OwnApp[] = [
  {
    title: 'OddFellows.app',
    description: 'De ledenomgeving van de Odd Fellows op iOS en Android.',
    href: '/projects/oddfellows',
    platforms: getProjectPlatforms('oddfellows'),
    status: 'Live',
    icon: oddfellowsIcon,
  },
  {
    title: 'SiteHome',
    description: 'Tekst en foto’s op je website bijwerken vanaf je telefoon.',
    href: '/projects/sitehome',
    platforms: getProjectPlatforms('sitehome'),
    status: 'Bèta',
    icon: sitehomeIcon,
  },
  {
    title: 'Folio',
    description: 'Je eigen e-books beheren op je computer, volledig lokaal.',
    href: '/projects/folio',
    platforms: getProjectPlatforms('folio'),
    status: 'Bèta',
    icon: folioIcon,
  },
  {
    title: 'Dingetje.app',
    description: 'Een bijeenkomst organiseren en reacties verzamelen via één link.',
    href: '/projects/dingetje',
    platforms: getProjectPlatforms('dingetje'),
    status: 'Live',
    icon: dingetjeIcon,
  },
];

/** References identify existing entities; homepage copy remains curated in this singleton. */
export async function getHomeCards() {
  const copy = await getTemplateCopy('homePage');
  const images = await getTemplateImages('homePage');
  const projects = await sanityFetch<Array<{slug?: string}> | null>({
    query: '*[_id == "homePage" && _type == "homePage"][0].appProjects[]->{"slug":slug.current}',
    tags: ['homePage', 'project'], stega: false,
  });
  const selected = await sanityFetch<Array<Omit<CuratedClientCard, 'image'> & {image?: {asset?: {url?: string; metadata?: {dimensions?: {width: number; height: number}}}; alt?: string; hotspot?: {x: number; y: number}}}> | null>({
    query: '*[_id == "homePage" && _type == "homePage"][0].clientCards[]{...,portfolio->{title,website},image{...,asset->{_id,url,metadata{dimensions}}}}',
    tags: ['homePage', 'portfolio'], stega: false,
  });
  const cards = selected?.map((card) => {
    const dimensions = card.image?.asset?.metadata?.dimensions;
    return {...card, image: dimensions && card.image ? {src: urlFor(card.image).width(dimensions.width).height(dimensions.height).fit('crop').url(), ...dimensions} : undefined,
      imageAlt: card.image?.alt,
      imagePosition: card.image?.hotspot ? `${card.image.hotspot.x * 100}% ${card.image.hotspot.y * 100}%` : undefined,
    };
  });
  const overrides = copy as Record<string, string>;
  return {
    ownApps: ownApps.map((item, index) => ({...item,
      href: resolveAppHref(item.href, projects),
      iconAlt: images[['oddfellowsIcon','sitehomeIcon','folioIcon','dingetjeIcon'][index]]?.alt,
      icon: images[['oddfellowsIcon','sitehomeIcon','folioIcon','dingetjeIcon'][index]] ?? item.icon,
      title: overrides[`app${index}Title`] ?? item.title,
      description: overrides[`app${index}Description`] ?? item.description,
      status: (overrides[`app${index}Status`] ?? item.status) as OwnApp['status'],
    })),
    clientCases: mapClientCards(clientCases.map((item, index) => ({...item,
      imageAlt: images[['campingFiederels','madeByMyBrother','levelDevelopments','verkleedkist'][index]]?.alt,
      imagePosition: images[['campingFiederels','madeByMyBrother','levelDevelopments','verkleedkist'][index]]?.objectPosition,
      image: images[['campingFiederels','madeByMyBrother','levelDevelopments','verkleedkist'][index]] ?? item.image,
      title: overrides[`client${index}Title`] ?? item.title,
      description: overrides[`client${index}Description`] ?? item.description,
      linkLabel: overrides[`client${index}LinkLabel`] ?? item.linkLabel,
    })), cards),
  };
}
