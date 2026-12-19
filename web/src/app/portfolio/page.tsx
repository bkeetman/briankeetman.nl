import { stegaClean } from '@sanity/client/stega';

import { ShowcaseCard } from '@/components/showcase-card';
import { ContactBand } from '@/components/site/contact-band';
import { EmptyState } from '@/components/site/empty-state';
import { PageHero } from '@/components/site/page-hero';
import { PageShell } from '@/components/site/page-shell';
import { formatPortfolioDate } from '@/lib/date';
import { getPortfolioItems } from '@/sanity/lib/content';
import { urlFor } from '@/sanity/lib/image';
import { pageMetadata } from '@/lib/seo';

export const metadata = pageMetadata({
  title: 'Portfolio',
  description:
    'Een selectie van recente projecten, producten en samenwerkingen.',
  path: '/portfolio',
});

export default async function PortfolioIndex() {
  const items = await getPortfolioItems();

  return (
    <PageShell>
      <PageHero
        image="/portfolio/farmtrade/diner-cow.png"
        imageAlt="Illustratie van een koe in een diner"
        imagePosition="70% 50%"
        tag="Portfolio"
        title={
          <>
            Gerealiseerde projecten<span className="bk-dot">.</span>
          </>
        }
        intro="Een overzicht van digitale producten, platforms en applicaties die ik heb ontworpen en ontwikkeld."
      />

      <section className="bk-container pb-[var(--block)] pt-6" aria-label="Alle portfolio-items">
        {items.length === 0 ? (
          <EmptyState text="Nog geen projecten gepubliceerd." />
        ) : (
          <div className="grid gap-5 md:grid-cols-2">
            {items.map((item, index) => {
              const slug = stegaClean(item.slug);
              const image = item.mainImage
                ? urlFor(item.mainImage).width(1200).height(750).fit('crop').url()
                : null;

              return (
                <ShowcaseCard
                  key={slug}
                  href={`/portfolio/${slug}`}
                  title={item.title}
                  eyebrow={formatPortfolioDate(item.date || '')}
                  meta={item.client}
                  description={item.description}
                  technologies={item.technologies}
                  website={item.website}
                  image={image}
                  blurDataURL={item.mainImage?.asset?.metadata?.lqip}
                  delay={(index % 2) * 0.05}
                />
              );
            })}
          </div>
        )}
      </section>

      <ContactBand />
    </PageShell>
  );
}
