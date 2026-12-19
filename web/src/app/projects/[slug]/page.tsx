import type React from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import { stegaClean } from '@sanity/client/stega';

import { Arrow } from '@/components/home/arrow';
import { ShowcaseHero } from '@/components/showcase-hero';
import { ProjectAppHero } from '@/components/project-app-hero';
import { SanityPortableText } from '@/components/portable-text';
import { articleProse } from '@/components/site/article-prose';
import { ContactBand } from '@/components/site/contact-band';
import { DetailHeader } from '@/components/site/detail-header';
import { PageShell } from '@/components/site/page-shell';
import { formatProjectDate } from '@/lib/date';
import { getProjectTheme } from '@/lib/projectThemes';
import {
  getProjectBySlug,
  getProjectSlugs,
} from '@/sanity/lib/content';
import { urlFor } from '@/sanity/lib/image';
import { pageMetadata } from '@/lib/seo';

const statusLabel = (status?: string) => {
  switch (status) {
    case 'concept':
      return 'Concept';
    case 'in-bouw':
      return 'In bouw';
    case 'beta':
      return 'Beta';
    case 'live':
      return 'Live';
    default:
      return status;
  }
};

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const items = await getProjectSlugs();
  return items.map((item) => ({
    slug: item.slug,
  }));
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const item = await getProjectBySlug(slug, {
    stega: false,
    perspective: 'published',
  });

  if (!item) {
    return {
      title: 'Project niet gevonden',
    };
  }

  const theme = getProjectTheme(slug);
  const image = theme.preview
    ? theme.preview
    : item.mainImage
    ? urlFor(item.mainImage).width(1200).height(630).fit('crop').url()
    : null;

  return pageMetadata({
    title: `${item.title} | Projecten`,
    description: item.description,
    path: `/projects/${slug}`,
    image,
    type: 'article',
    publishedTime: item.startedAt,
  });
}

export default async function ProjectPage({ params }: PageProps) {
  const { slug } = await params;
  const item = await getProjectBySlug(slug);

  if (!item) {
    notFound();
  }

  const theme = getProjectTheme(stegaClean(item.slug));

  const heroImage = theme.preview
    ? theme.preview
    : item.mainImage
    ? urlFor(item.mainImage).width(1600).fit('max').url()
    : null;
  const heroSize = theme.preview ? undefined : item.mainImage?.asset?.metadata?.dimensions;
  const heroLqip = theme.preview
    ? undefined
    : item.mainImage?.asset?.metadata?.lqip;
  const status = statusLabel(item.status);
  const dateLabel = item.startedAt
    ? formatProjectDate(item.startedAt)
    : 'Lopend';

  const links = [
    { href: item.website, label: 'Bezoek project' },
    { href: item.appStoreUrl, label: 'App Store' },
    { href: item.googlePlayUrl, label: 'Google Play' },
  ].filter((link): link is { href: string; label: string } => Boolean(link.href));
  const hasApp = Boolean(theme.appScreenshots?.length);

  return (
    <PageShell>
      <article style={{ '--accent': theme.accent, '--paper': theme.accent } as React.CSSProperties}>
        <DetailHeader
          back={{ href: '/projects', label: 'Alle projecten' }}
          meta={
            <>
              {item.startedAt ? (
                <time dateTime={item.startedAt}>{dateLabel}</time>
              ) : (
                <span>{dateLabel}</span>
              )}
              {status && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>{status}</span>
                </>
              )}
            </>
          }
          title={item.title}
          description={item.description}
          logo={theme.logo ? { src: theme.logo, alt: theme.logoAlt ?? item.title } : undefined}
          chips={item.technologies}
          actions={
            links.length > 0
              ? links.map((link, index) => (
                  <a
                    key={link.label}
                    href={link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={index === 0 ? 'bk-btn' : 'bk-pill'}
                  >
                    {link.label} <Arrow />
                  </a>
                ))
              : undefined
          }
        >
          {item.androidComingSoon && !item.googlePlayUrl && (
            <p className="mt-4 text-sm text-[#d2c8d2]">Android · Binnenkort in Google Play</p>
          )}
        </DetailHeader>

        {(hasApp || heroImage) && (
          <div className="bk-container">
            <div
              className={`bk-frame ${
                hasApp ? 'aspect-[4/5] sm:aspect-[16/10] lg:aspect-[2/1]' : 'aspect-[4/3] sm:aspect-[16/10] lg:aspect-[2/1]'
              }`}
            >
              {hasApp ? (
                <ProjectAppHero
                  screenshots={theme.appScreenshots!}
                  accent={theme.accent}
                  background={theme.appBackground}
                />
              ) : (
                <ShowcaseHero
                  image={heroImage!}
                  alt={item.mainImage?.alt || item.title}
                  blurDataURL={heroLqip}
                  width={heroSize?.width}
                  height={heroSize?.height}
                  accent={theme.accent}
                />
              )}
            </div>
          </div>
        )}

        <div className="bk-container bk-section">
          <div className={`mx-auto max-w-3xl ${articleProse}`}>
            <SanityPortableText value={item.body} />
          </div>
        </div>
      </article>

      <ContactBand />
    </PageShell>
  );
}
