import type { ReactNode } from 'react';

import { stegaClean } from '@sanity/client/stega';

import { Arrow } from '@/components/home/arrow';
import { BrandIcon, PlatformIcon } from '@/components/platform-icons';
import { getTechIcon } from '@/lib/brand-icons';
import type { ProjectPlatform } from '@/lib/projectPlatforms';

function InfoCard({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="bk-card bk-info-card" aria-label={title}>
      <h2 className="bk-label">{title}</h2>
      {children}
    </section>
  );
}

/** Where the app runs, with a link to the store or web app when there is one. */
export function PlatformsCard({ platforms }: { platforms: ProjectPlatform[] }) {
  if (platforms.length === 0) return null;

  return (
    <InfoCard title="Beschikbaar als">
      <ul className="bk-info-list">
        {platforms.map((platform) => {
          const body = (
            <>
              <span className="bk-info-icon">
                <PlatformIcon kind={platform.kind} className="h-5 w-5" />
              </span>
              <span className="min-w-0">
                <strong>
                  {platform.label}
                  {platform.href && <span className="sr-only"> (opent in een nieuw tabblad)</span>}
                </strong>
                <span>{platform.detail}</span>
              </span>
              {platform.href && <Arrow />}
            </>
          );
          return (
            <li key={platform.kind}>
              {platform.href ? (
                <a href={platform.href} target="_blank" rel="noopener noreferrer">
                  {body}
                </a>
              ) : (
                <div>{body}</div>
              )}
            </li>
          );
        })}
      </ul>
    </InfoCard>
  );
}

/** Technologies from Sanity, with a Simple Icons glyph when one exists. */
export function StackCard({ technologies }: { technologies?: string[] }) {
  if (!technologies || technologies.length === 0) return null;

  return (
    <InfoCard title="Gebouwd met">
      <ul className="bk-stack">
        {technologies.map((technology) => {
          const icon = getTechIcon(stegaClean(technology));
          return (
            <li key={technology}>
              <span className="bk-info-icon">
                {icon ? (
                  <BrandIcon name={icon} className="h-[18px] w-[18px]" />
                ) : (
                  <span aria-hidden="true" className="text-[13px] font-semibold">
                    {stegaClean(technology).slice(0, 1).toUpperCase()}
                  </span>
                )}
              </span>
              <span className="min-w-0">{technology}</span>
            </li>
          );
        })}
      </ul>
    </InfoCard>
  );
}
