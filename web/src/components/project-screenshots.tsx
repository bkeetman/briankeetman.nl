import Image from 'next/image';

import type { ProjectScreenshot } from '@/lib/projectThemes';

type ProjectScreenshotsProps = {
  title: string;
  screenshots: ProjectScreenshot[];
  /** Section heading; "Meer screenshots" when the header already shows some. */
  heading?: string;
};

/**
 * Screenshots as cards. Wide shots (desktop, web) take half a row on large
 * screens, phone shots a quarter, so every card in a row shares one height.
 */
export function ProjectScreenshots({
  title,
  screenshots,
  heading = 'Screenshots',
}: ProjectScreenshotsProps) {
  // Never render a heading without shots under it.
  if (screenshots.length === 0) return null;

  return (
    <section className="bk-container pb-12 md:pb-16" aria-labelledby="screenshots-title">
      <h2 id="screenshots-title" className="bk-tag bk-label mb-6">
        {heading}
      </h2>
      <ul
        className={`bk-shots ${screenshots.every((shot) => shot.height >= shot.width) ? 'bk-shots-tall-only' : ''}`}
      >
        {screenshots.map((shot) => {
          const wide = shot.width > shot.height;
          return (
            <li key={shot.src} className={`bk-card bk-shot ${wide ? 'bk-shot-wide' : 'bk-shot-tall'}`}>
              <figure>
                <a
                  href={shot.src}
                  target="_blank"
                  rel="noopener"
                  className="bk-shot-media"
                >
                  <Image
                    src={shot.src}
                    alt={`${title}, ${shot.device.toLowerCase()}`}
                    width={shot.width}
                    height={shot.height}
                    sizes={
                      wide
                        ? '(max-width: 1023px) 88vw, 620px'
                        : '(max-width: 1023px) 44vw, 300px'
                    }
                  />
                  <span className="sr-only"> (open de volledige afbeelding in een nieuw tabblad)</span>
                </a>
                <figcaption>
                  <span className="bk-small">{shot.device}</span>
                  <span>{shot.alt}</span>
                </figcaption>
              </figure>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
