import type { ClientCase } from '@/components/home/home-data';
/** References confirm identity by slug; dragging references never changes card identity. */
export function resolveAppHref(href: string, projects?: Array<{slug?: string} | null> | null) {
  const slug = href.split('/').pop();
  const match = projects?.find((project) => project?.slug === slug);
  return match?.slug ? `/projects/${match.slug}` : href;
}

export type CuratedClientCard = Partial<ClientCase> & { _key: string; portfolio?: {title?: string; website?: string} };
/** Never feature the portfolio query wholesale. An explicit empty selection stays empty. */
export function mapClientCards(fallback: ClientCase[], selected?: CuratedClientCard[] | null): ClientCase[] {
  if (selected == null) return fallback;
  return selected.map((card) => ({
    id: card._key,
    title: card.title ?? card.portfolio?.title ?? '',
    description: card.description,
    href: card.href ?? card.portfolio?.website ?? '',
    linkLabel: card.linkLabel ?? 'Bekijk website',
    external: card.external ?? true,
    paper: card.paper ?? '#bfc9b5',
    image: card.image, imageAlt: card.imageAlt, imagePosition: card.imagePosition,
  }));
}
