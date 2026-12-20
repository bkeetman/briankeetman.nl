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
  /** Platform icons. With `media` they sit in the meta row, otherwise after the actions. */
  badges?: ReactNode;
  /**
   * Opt-in media slot. When set, icon, meta, badges and title form one
   * identity block, the media sits beside the copy on wide screens and
   * directly below the identity block on narrow ones.
   */
  media?: ReactNode;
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
  badges,
  media,
  children,
}: DetailHeaderProps) {
  const chipList =
    chips && chips.length > 0 ? (
      <ul className="mt-6 flex flex-wrap gap-2" aria-label="Technieken">
        {chips.map((chip) => (
          <li key={chip} className="bk-chip">
            {chip}
          </li>
        ))}
      </ul>
    ) : null;

  const heading = (className: string) => (
    <h1 className={`bk-display bk-title ${className} text-[#fdf2ff]`}>
      {title}
      <span className="bk-dot">.</span>
    </h1>
  );

  if (media) {
    return (
      <header className="bk-container pb-12 pt-6 md:pb-16 md:pt-10">
        <BackLink href={back.href} label={back.label} />
        <div className="bk-detail">
          <div className="bk-detail-identity">
            <div className="bk-detail-meta">
              {logo && (
                // The icon repeats the title next to it, so it is decorative here.
                <Image
                  src={logo.src}
                  alt=""
                  width={58}
                  height={58}
                  className="bk-detail-logo"
                />
              )}
              <div className="bk-tag flex-wrap">{meta}</div>
              {badges ? <div className="bk-detail-badges">{badges}</div> : null}
            </div>
            {heading('bk-detail-title')}
          </div>
          <div className="bk-detail-media">{media}</div>
          <div className="bk-detail-copy">
            {description && <p className="bk-lead">{description}</p>}
            {chipList}
            {actions ? (
              <div className="bk-detail-actions">{actions}</div>
            ) : null}
            {children}
          </div>
        </div>
      </header>
    );
  }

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
          {heading('mt-6')}
        </div>
        <div className="min-w-0">
          {description && <p className="bk-lead">{description}</p>}
          {chipList}
          {actions ? (
            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">{actions}</div>
          ) : null}
          {badges}
          {children}
        </div>
      </div>
    </header>
  );
}
