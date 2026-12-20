import { stegaClean } from '@sanity/client/stega';

import { EmptyState } from '@/components/site/empty-state';
import { ShowcaseCard } from '@/components/showcase-card';
import { ContactBand } from '@/components/site/contact-band';
import { PageHero } from '@/components/site/page-hero';
import { PageShell } from '@/components/site/page-shell';
import { getProjectTheme } from '@/lib/projectThemes';
import { getProjects } from '@/sanity/lib/content';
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

export const metadata = pageMetadata({
  title: 'Projecten',
  description:
    'Projecten, tools en digitale producten in ontwikkeling.',
  path: '/projects',
});

export default async function ProjectsIndex() {
  const items = await getProjects();

  return (
    <PageShell>
      <PageHero
        className="bk-hero--ufo"
        image="/background-ufo-valley.webp"
        imageAlt="Brian kijkt naar een ufo bij zonsondergang"
        imagePosition="50% 38%"
        tag="Projecten"
        title={
          <>
            Projecten in ontwikkeling<span className="bk-dot">.</span>
          </>
        }
        intro="Tools, experimenten en digitale producten waar ik actief aan werk — van eerste idee tot live product."
      />

      <section className="bk-container pb-[var(--block)] pt-6" aria-label="Alle projecten">
        {items.length === 0 ? (
          <EmptyState text="Nog geen projecten gepubliceerd." />
        ) : (
          <div className="grid gap-5 md:grid-cols-2">
            {items.map((item, index) => {
              const slug = stegaClean(item.slug);
              const theme = getProjectTheme(slug, item.media);
              const image = theme.preview
                ? theme.preview
                : item.mainImage
                ? urlFor(item.mainImage).width(1200).height(750).fit('crop').url()
                : theme.thumbnail ?? null;
              // A UI screenshot fallback is shown whole on an accent mat.
              const isThumbnail = !theme.preview && !item.mainImage && Boolean(theme.thumbnail);

              return (
                <ShowcaseCard
                  key={slug}
                  href={`/projects/${slug}`}
                  title={item.title}
                  eyebrow="Project"
                  status={statusLabel(item.status)}
                  description={item.description}
                  technologies={item.technologies}
                  website={item.website}
                  image={image}
                  imageFit={isThumbnail ? 'contain' : 'cover'}
                  blurDataURL={
                    theme.preview ? undefined : item.mainImage?.asset?.metadata?.lqip
                  }
                  logo={theme.logo}
                  logoAlt={theme.logoAlt}
                  accent={theme.accent}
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
