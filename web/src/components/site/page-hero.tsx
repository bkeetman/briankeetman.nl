import type { ReactNode } from 'react';
import Image, { type StaticImageData } from 'next/image';

type PageHeroProps = {
  tag: string;
  title: ReactNode;
  intro?: ReactNode;
  image: string | StaticImageData;
  imageAlt: string;
  /** CSS object-position for the photo, e.g. "70% 40%". */
  imagePosition?: string;
  className?: string;
  actions?: ReactNode;
};

/**
 * Intro for the overview pages: a photo behind the title on wide screens,
 * stacked above it on smaller screens, exactly like the homepage hero.
 */
export function PageHero({
  tag,
  title,
  intro,
  image,
  imageAlt,
  imagePosition = '50% 50%',
  className,
  actions,
}: PageHeroProps) {
  return (
    <section className={className ? `bk-hero ${className}` : 'bk-hero'}>
      <div className="bk-hero-media">
        <Image
          src={image}
          alt={imageAlt}
          fill
          priority
          quality={85}
          sizes="100vw"
          className="object-cover"
          style={{ objectPosition: `var(--bk-hero-image-position, ${imagePosition})` }}
        />
      </div>
      <div className="bk-container bk-hero-body">
        <div className="bk-tag">{tag}</div>
        <h1 className="bk-display bk-title mt-6 mb-6 max-w-[min(100%,820px)] text-[#fdf2ff] [text-wrap:balance]">{title}</h1>
        {intro ? <p className="bk-lead">{intro}</p> : null}
        {actions ? (
          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">{actions}</div>
        ) : null}
      </div>
    </section>
  );
}
