import { stegaClean } from '@sanity/client/stega';
import { draftMode } from 'next/headers';
import Image from 'next/image';
import Link from 'next/link';

import { Arrow } from '@/components/home/arrow';
import { FadeIn } from '@/components/motion/patterns';
import { ContactBand } from '@/components/site/contact-band';
import { EmptyState } from '@/components/site/empty-state';
import { PageHero } from '@/components/site/page-hero';
import { PageShell } from '@/components/site/page-shell';
import { VisualEditingClient } from '@/components/visual-editing-client';
import { formatPostDate } from '@/lib/date';
import { getPosts } from '@/sanity/lib/content';
import { urlFor } from '@/sanity/lib/image';
import { pageMetadata } from '@/lib/seo';

export const metadata = pageMetadata({
  title: 'Blog',
  description:
    'Recente artikelen over full-stack development, infra en digitale producten.',
  path: '/blog',
});

export default async function BlogIndex() {
  const posts = await getPosts();
  const { isEnabled } = await draftMode();

  return (
    <PageShell>
      <PageHero
        image="/home/sunset.jpg"
        imageAlt=""
        imagePosition="85% 0%"
        className="bk-hero--blog"
        tag="Blog"
        title={
          <>
            Lesjes uit de werkplaats<span className="bk-dot">.</span>
          </>
        }
        intro="Tech, product en ondernemerschap. Geen fluff, wél praktijk. Dit is waar ik opschrijf hoe ik dingen bouw, automatiseer en optimaliseer."
      />

      <section className="bk-container pb-[var(--block)] pt-6" aria-label="Alle artikelen">
        {posts.length === 0 ? (
          <EmptyState text="Nog geen artikelen gepubliceerd." />
        ) : (
          <ul className="border-b border-[#fdf2ff30]">
            {posts.map((post, index) => {
              const slug = stegaClean(post.slug);
              const thumb = post.mainImage
                ? urlFor(post.mainImage).width(480).height(300).fit('crop').url()
                : null;

              return (
                <li key={slug} className="border-t border-[#fdf2ff30]">
                  <FadeIn delay={index * 0.04}>
                    <Link
                      href={`/blog/${slug}`}
                      className="group grid items-center gap-x-10 gap-y-4 py-8 md:grid-cols-[minmax(0,1fr)_200px] md:py-10"
                    >
                      <div className="min-w-0">
                        <time dateTime={post.publishedAt} className="bk-small">
                          {formatPostDate(post.publishedAt || '')}
                        </time>
                        <h2 className="bk-display bk-h3 mt-3 text-[#fdf2ff] transition-colors group-hover:text-[#ff88c8]">
                          {post.title}
                        </h2>
                        {post.description && (
                          <p className="bk-copy mt-3">{post.description}</p>
                        )}
                        <span className="bk-link mt-3 underline underline-offset-[5px]">
                          Lees artikel <Arrow />
                        </span>
                      </div>
                      {thumb && (
                        <div className="relative order-first aspect-[16/10] overflow-hidden rounded-[14px] border border-[#fdf2ff22] md:order-none">
                          <Image
                            src={thumb}
                            alt=""
                            fill
                            className="object-cover transition duration-500 group-hover:scale-[1.03]"
                            sizes="(max-width: 768px) 88vw, 200px"
                            placeholder={
                              post.mainImage?.asset?.metadata?.lqip ? 'blur' : 'empty'
                            }
                            blurDataURL={post.mainImage?.asset?.metadata?.lqip}
                          />
                        </div>
                      )}
                    </Link>
                  </FadeIn>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <ContactBand />
      {isEnabled ? <VisualEditingClient /> : null}
    </PageShell>
  );
}
