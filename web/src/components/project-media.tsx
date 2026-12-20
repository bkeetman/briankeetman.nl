'use client';

import { useState } from 'react';
import Image from 'next/image';

import type { ProjectScreenshot } from '@/lib/projectThemes';

type ProjectMediaProps = {
  screenshots: ProjectScreenshot[];
};

/**
 * Real app screens for the detail header media slot. Each screen is shown
 * whole (contain, never cropped) on an accent mat and links to the original
 * file. Two phone screens get a slight vertical stagger.
 */
export function ProjectMedia({ screenshots }: ProjectMediaProps) {
  if (screenshots.length === 0) return null;
  const wide = screenshots.some((shot) => shot.width > shot.height);

  return (
    <ul
      className={`bk-media-mat ${wide ? 'bk-media-mat--wide' : 'bk-media-mat--phones'}`}
      aria-label="Schermafbeeldingen"
    >
      {screenshots.map((shot, index) => (
        <MediaShot key={shot.src} shot={shot} index={index} wide={wide} />
      ))}
    </ul>
  );
}

function MediaShot({
  shot,
  index,
  wide,
}: {
  shot: ProjectScreenshot;
  index: number;
  wide: boolean;
}) {
  const [failed, setFailed] = useState(false);

  return (
    <li
      className={`bk-media-shot ${wide ? 'bk-media-shot--wide' : 'bk-media-shot--phone'}`}
      style={{ aspectRatio: `${shot.width} / ${shot.height}` }}
    >
      <a href={shot.src} target="_blank" rel="noopener" className="bk-media-link">
        {failed ? (
          <span className="bk-media-fallback">{shot.alt}</span>
        ) : (
          <Image
            src={shot.src}
            alt={shot.alt}
            width={shot.width}
            height={shot.height}
            sizes={wide ? '(max-width: 980px) 82vw, 620px' : '(max-width: 740px) min(28vw, 145px), (max-width: 980px) 145px, 240px'}
            // Above the fold: load both eagerly, prioritise only the first.
            preload={index === 0}
            fetchPriority={index === 0 ? 'high' : 'auto'}
            loading="eager"
            onError={() => setFailed(true)}
          />
        )}
        <span className="sr-only"> (open de volledige afbeelding in een nieuw tabblad)</span>
      </a>
    </li>
  );
}
