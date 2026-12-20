import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import { stegaClean } from '@sanity/client/stega';

import { Arrow } from '@/components/home/arrow';
import { ShowcaseHero } from '@/components/showcase-hero';
import { SanityPortableText } from '@/components/portable-text';
import { articleProse } from '@/components/site/article-prose';
import { ContactBand } from '@/components/site/contact-band';
import { DetailHeader } from '@/components/site/detail-header';
import { PageShell } from '@/components/site/page-shell';
import { formatPortfolioDate } from '@/lib/date';
import {
  getPortfolioItemBySlug,
  getPortfolioSlugs,
} from '@/sanity/lib/content';
import { urlFor } from '@/sanity/lib/image';
import { pageMetadata } from '@/lib/seo';

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const items = await getPortfolioSlugs();
  return items.map((item) => ({
    slug: item.slug,
  }));
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const item = await getPortfolioItemBySlug(slug, {
    stega: false,
    perspective: 'published',
  });

  if (!item) {
    return {
      title: 'Project niet gevonden',
    };
  }

  const image = item.mainImage
    ? urlFor(item.mainImage).width(1200).height(630).fit('crop').url()
    : null;

  return pageMetadata({
    title: `${item.title} | Portfolio`,
    description: item.description,
    path: `/portfolio/${slug}`,
    image,
    type: 'article',
    publishedTime: item.date,
  });
}

export default async function PortfolioItemPage({ params }: PageProps) {
  const { slug } = await params;
  const item = await getPortfolioItemBySlug(slug);

  if (!item) {
    notFound();
  }

  const heroImage = item.mainImage
    ? urlFor(item.mainImage).width(1600).fit('max').url()
    : null;
  const heroSize = item.mainImage?.asset?.metadata?.dimensions;
  const heroLqip = item.mainImage?.asset?.metadata?.lqip;

  return (
    <PageShell>
      <article>
        <DetailHeader
          back={{ href: '/portfolio', label: 'Alle portfolio-items' }}
          meta={
            <>
              {item.date ? (
                <time dateTime={item.date}>{formatPortfolioDate(item.date)}</time>
              ) : null}
              {item.date && item.client ? <span aria-hidden="true">·</span> : null}
              {item.client ? <span>{item.client}</span> : null}
              {!item.date && !item.client ? <span>Portfolio</span> : null}
            </>
          }
          title={item.title}
          description={item.description}
          chips={item.technologies}
          actions={
            item.website ? (
              <a href={item.website} target="_blank" rel="noopener noreferrer" className="bk-btn">
                Bezoek website <Arrow />
              </a>
            ) : undefined
          }
          media={
            heroImage ? (
              // The case image sits once, beside the copy (below it on narrow screens).
              <div className="bk-frame aspect-[4/3] sm:aspect-[16/10]">
                <ShowcaseHero
                  image={heroImage}
                  alt={item.mainImage?.alt || item.title}
                  blurDataURL={heroLqip}
                  width={heroSize?.width}
                  height={heroSize?.height}
                  fallbackText={
                    stegaClean(item.mainImage?.alt)?.trim() ||
                    `Afbeelding van ${stegaClean(item.title)}`
                  }
                  // The media slot is 52% of the container from 981px up.
                  sizes="(max-width: 980px) 88vw, min(46vw, 666px)"
                />
              </div>
            ) : undefined
          }
        />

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
