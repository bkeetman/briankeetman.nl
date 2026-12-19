import type { Metadata } from 'next';
import Image from 'next/image';
import { notFound } from 'next/navigation';

import { SanityPortableText } from '@/components/portable-text';
import { articleProse } from '@/components/site/article-prose';
import { ContactBand } from '@/components/site/contact-band';
import { DetailHeader } from '@/components/site/detail-header';
import { PageShell } from '@/components/site/page-shell';
import { formatPostDate } from '@/lib/date';
import {
  getPostBySlug,
  getPostSlugs,
} from '@/sanity/lib/content';
import { urlFor } from '@/sanity/lib/image';
import { pageMetadata } from '@/lib/seo';

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const slugs = await getPostSlugs();
  return slugs.map((post) => ({
    slug: post.slug,
  }));
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPostBySlug(slug, { stega: false, perspective: 'published' });

  if (!post) {
    return {
      title: 'Post niet gevonden',
    };
  }

  const image = post.mainImage
    ? urlFor(post.mainImage).width(1200).height(630).fit('crop').url()
    : null;

  return pageMetadata({
    title: post.title,
    description: post.description,
    path: `/blog/${slug}`,
    image,
    type: 'article',
    publishedTime: post.publishedAt,
  });
}

export default async function BlogPost({ params }: PageProps) {
  const { slug } = await params;
  const post = await getPostBySlug(slug);

  if (!post) {
    notFound();
  }

  const heroImage = post.mainImage
    ? urlFor(post.mainImage).width(2000).fit('max').url()
    : null;
  const heroLqip = post.mainImage?.asset?.metadata?.lqip;
  const heroSize = post.mainImage?.asset?.metadata?.dimensions;
  const heroRatio =
    heroSize?.width && heroSize?.height
      ? Math.min(Math.max(heroSize.width / heroSize.height, 4 / 3), 2.2)
      : 16 / 9;

  return (
    <PageShell>
      <article>
        <DetailHeader
          back={{ href: '/blog', label: 'Alle artikelen' }}
          meta={
            post.publishedAt ? (
              <time dateTime={post.publishedAt}>{formatPostDate(post.publishedAt)}</time>
            ) : (
              <span>Blog</span>
            )
          }
          title={post.title}
          description={post.description}
        />

        {heroImage && (
          <div className="bk-container">
            <div className="bk-frame" style={{ aspectRatio: heroRatio }}>
              <Image
                src={heroImage}
                alt={post.mainImage?.alt || post.title}
                fill
                className="object-cover"
                sizes="(max-width: 1455px) 88vw, 1280px"
                priority
                placeholder={heroLqip ? 'blur' : 'empty'}
                blurDataURL={heroLqip}
              />
            </div>
          </div>
        )}

        <div className="bk-container bk-section">
          <div className={`mx-auto max-w-3xl ${articleProse}`}>
            <SanityPortableText value={post.body} />
          </div>
        </div>
      </article>

      <ContactBand />
    </PageShell>
  );
}
