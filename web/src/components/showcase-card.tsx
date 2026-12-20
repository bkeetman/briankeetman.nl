'use client';

import type { CSSProperties } from 'react';
import Image from 'next/image';
import Link from 'next/link';

import { Arrow } from '@/components/home/arrow';
import { MotionCard } from '@/components/motion/patterns';

interface ShowcaseCardProps {
  href: string;
  title: string;
  /** Small label above the title, e.g. "Project" or a date. */
  eyebrow: string;
  /** Secondary label next to the eyebrow, e.g. the client. */
  meta?: string;
  /** Status label rendered with a coloured dot (Live, Beta, ...). */
  status?: string;
  description?: string;
  technologies?: string[];
  website?: string;
  image?: string | null;
  /** `contain` shows a UI screenshot whole on an accent mat; default `cover`. */
  imageFit?: 'cover' | 'contain';
  blurDataURL?: string;
  logo?: string;
  logoAlt?: string;
  /** Tint for the card glow and hover border (homepage "paper" colour). */
  accent?: string;
  delay?: number;
}

const statusTone: Record<string, string> = {
  Live: 'bg-emerald-400',
  Beta: 'bg-amber-400',
  'In bouw': 'bg-sky-400',
  Concept: 'bg-gray-400',
};

/** Project / portfolio card in the homepage card language. */
export function ShowcaseCard({
  href,
  title,
  eyebrow,
  meta,
  status,
  description,
  technologies,
  website,
  image,
  imageFit = 'cover',
  blurDataURL,
  logo,
  logoAlt,
  accent = '#d5147b',
  delay = 0,
}: ShowcaseCardProps) {
  const style = { '--paper': accent } as CSSProperties;

  return (
    <MotionCard
      delay={delay}
      style={style}
      className="bk-card group flex h-full flex-col p-3 sm:p-4"
    >
      <Link
        href={href}
        tabIndex={-1}
        aria-hidden="true"
        className="relative block aspect-[16/10] overflow-hidden rounded-[14px] bg-[#2a2a2a]"
      >
        {image && imageFit === 'contain' ? (
          <div
            className="absolute inset-0 p-4 sm:p-5"
            style={{
              background: `radial-gradient(ellipse at 50% 30%, color-mix(in srgb, ${accent} 30%, transparent), transparent 70%), #221c26`,
            }}
          >
            <div className="relative h-full w-full">
              <Image
                src={image}
                alt=""
                fill
                className="object-contain drop-shadow-[0_12px_24px_rgba(0,0,0,0.45)] transition duration-500 group-hover:scale-[1.03]"
                sizes="(max-width: 960px) 80vw, 560px"
              />
            </div>
          </div>
        ) : image ? (
          <Image
            src={image}
            alt=""
            fill
            className="object-cover object-top transition duration-500 group-hover:scale-[1.03]"
            sizes="(max-width: 960px) 88vw, 620px"
            placeholder={blurDataURL ? 'blur' : 'empty'}
            blurDataURL={blurDataURL}
          />
        ) : (
          <div
            className="absolute inset-0"
            style={{
              background: `linear-gradient(135deg, color-mix(in srgb, ${accent} 30%, #1a1919) 0%, #1a1919 78%)`,
            }}
          />
        )}
      </Link>

      <div className="flex flex-1 flex-col px-2 pb-2 pt-6 sm:px-4 sm:pb-4">
        <div className="flex items-center gap-4">
          {logo && (
            <Image
              src={logo}
              alt={logoAlt ?? `${title} logo`}
              width={52}
              height={52}
              className="h-[52px] w-[52px] flex-none rounded-[14px] border border-[#fdf2ff22] object-cover"
            />
          )}
          <div className="min-w-0 flex-1">
            <div className="bk-small flex flex-wrap items-center gap-x-3 gap-y-1">
              <span className="text-[#ff88c8]">{eyebrow}</span>
              {meta && <span>{meta}</span>}
              {status && (
                <span className="inline-flex items-center gap-2">
                  <span
                    aria-hidden="true"
                    className={`h-1.5 w-1.5 rounded-full ${statusTone[status] ?? 'bg-gray-400'}`}
                  />
                  {status}
                </span>
              )}
            </div>
            <h2 className="bk-display bk-h3 mt-2 text-[#fdf2ff]">
              <Link href={href} className="hover:text-white">
                {title}
              </Link>
            </h2>
          </div>
        </div>

        {description && <p className="bk-copy mt-4">{description}</p>}

        {technologies && technologies.length > 0 && (
          <ul className="mt-5 flex flex-wrap gap-2" aria-label="Technieken">
            {technologies.slice(0, 4).map((tech) => (
              <li key={tech} className="bk-chip">
                {tech}
              </li>
            ))}
          </ul>
        )}

        <div className="mt-auto flex flex-wrap items-center gap-x-6 gap-y-1 pt-6">
          <Link href={href} className="bk-link underline underline-offset-[5px]">
            Bekijk {title} <Arrow />
          </Link>
          {website && (
            <a
              href={website}
              target="_blank"
              rel="noopener noreferrer"
              className="bk-link text-[#d2c8d2] hover:text-white"
            >
              Bezoek website <Arrow />
            </a>
          )}
        </div>
      </div>
    </MotionCard>
  );
}
