import type { ReactNode } from 'react';
import Image from 'next/image';

import { BackLink } from '@/components/back-link';

type DetailHeaderProps = {
  back: { href: string; label: string };
  /** Tag line content (date, client, status). */
  meta: ReactNode;
  title: string;
  description?: string;
  logo?: { src: string; alt: string };
  chips?: string[];
  actions?: ReactNode;
  children?: ReactNode;
};

/** Title block for /projects/[slug], /portfolio/[slug] and /blog/[slug]. */
export function DetailHeader({
  back,
  meta,
  title,
  description,
  logo,
  chips,
  actions,
  children,
}: DetailHeaderProps) {
  return (
    <header className="bk-container pb-12 pt-6 md:pb-16 md:pt-10">
      <BackLink href={back.href} label={back.label} />
      <div className="mt-10 grid gap-x-[4%] gap-y-8 lg:mt-14 lg:grid-cols-[minmax(0,59%)_minmax(0,37%)] lg:items-end">
        <div className="min-w-0">
          <div className="bk-tag flex-wrap">{meta}</div>
          {logo && (
            <Image
              src={logo.src}
              alt={logo.alt}
              width={72}
              height={72}
              className="mt-8 h-[72px] w-[72px] rounded-[16px] border border-[#fdf2ff22] object-cover"
            />
          )}
          <h1 className="bk-display bk-title mt-6 text-[#fdf2ff]">
            {title}
            <span className="bk-dot">.</span>
          </h1>
        </div>
        <div className="min-w-0">
          {description && <p className="bk-lead">{description}</p>}
          {chips && chips.length > 0 && (
            <ul className="mt-6 flex flex-wrap gap-2" aria-label="Technieken">
              {chips.map((chip) => (
                <li key={chip} className="bk-chip">
                  {chip}
                </li>
              ))}
            </ul>
          )}
          {actions ? (
            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">{actions}</div>
          ) : null}
          {children}
        </div>
      </div>
    </header>
  );
}
