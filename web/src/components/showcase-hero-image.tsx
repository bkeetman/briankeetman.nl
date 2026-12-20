'use client';

import { useState } from 'react';
import Image from 'next/image';

type ShowcaseHeroImageProps = {
  image: string;
  alt: string;
  blurDataURL?: string;
  sizes: string;
  /** Shown in the frame, inside the link, when the image fails to load. */
  fallbackText: string;
};

/**
 * Screenshot inside the ShowcaseHero browser frame, linking to the original
 * file. Opt-in from ShowcaseHero via `fallbackText`; on a load error the frame
 * stays and the text replaces the image.
 */
export function ShowcaseHeroImage({
  image,
  alt,
  blurDataURL,
  sizes,
  fallbackText,
}: ShowcaseHeroImageProps) {
  const [failed, setFailed] = useState(false);

  return (
    <a href={image} target="_blank" rel="noopener" className="absolute inset-0 block">
      {failed ? (
        <span className="bk-media-fallback rounded-none border-0">{fallbackText}</span>
      ) : (
        <Image
          src={image}
          alt={alt}
          fill
          className="object-contain"
          sizes={sizes}
          priority
          placeholder={blurDataURL ? 'blur' : 'empty'}
          blurDataURL={blurDataURL}
          onError={() => setFailed(true)}
        />
      )}
      <span className="sr-only"> (open de volledige afbeelding in een nieuw tabblad)</span>
    </a>
  );
}

/** Blurred backdrop copy; hidden (not a broken glyph) when it fails. */
export function ShowcaseHeroBackdrop({ image }: { image: string }) {
  const [failed, setFailed] = useState(false);
  if (failed) return null;

  return (
    <Image
      src={image}
      alt=""
      aria-hidden="true"
      fill
      className="scale-125 object-cover opacity-45 blur-3xl saturate-150"
      sizes="640px"
      priority
      onError={() => setFailed(true)}
    />
  );
}
