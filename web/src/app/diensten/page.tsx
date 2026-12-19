import type { CSSProperties } from 'react';
import Image from 'next/image';

import { Arrow } from '@/components/home/arrow';
import { FadeIn, MotionCard } from '@/components/motion/patterns';
import { ContactBand, MAIL } from '@/components/site/contact-band';
import { PageHero } from '@/components/site/page-hero';
import { PageShell } from '@/components/site/page-shell';
import { pageMetadata } from '@/lib/seo';

const services = [
  {
    title: 'Websites',
    description:
      'Snelle, onderhoudbare websites met een duidelijke uitstraling, sterke contentstructuur en moderne techniek.',
  },
  {
    title: 'Webapplicaties',
    description:
      'Webapps, dashboards, beheeromgevingen en koppelingen die aansluiten op hoe jouw bedrijf werkt.',
  },
  {
    title: 'Oplossingen',
    description:
      'Ik denk mee, ontwerp en bouw praktische digitale oplossingen voor bedrijven met een concreet probleem.',
  },
];

const process = [
  {
    step: '01',
    title: 'Gesprek',
    description:
      'We beginnen met een gesprek over je bedrijf, het probleem, de wensen en wat een goede oplossing moet opleveren.',
  },
  {
    step: '02',
    title: 'Offerte',
    description:
      'Daarna maak ik een uitgebreide offerte met de afspraken, scope, planning en kosten zo duidelijk mogelijk op papier.',
  },
  {
    step: '03',
    title: 'Fine-tunen',
    description:
      'We lopen de offerte samen door en scherpen hem aan totdat duidelijk is wat we wel en niet gaan bouwen.',
  },
  {
    step: '04',
    title: 'Bouwen',
    description:
      'Ik ontwerp en bouw de website of webapplicatie. Na oplevering volgt de factuur; extra werk kan daarna op uurbasis.',
  },
];

const stack = [
  'Next.js',
  'Moderne webapplicaties',
  'Maatwerk',
  'Snelle hosting',
  'Uitbreidbaar beheer',
];

const portfolio = [
  {
    title: 'Camping Fiederels',
    label: 'Website',
    description:
      'Een frisse website voor een camping, verblijfslocatie en bikepark in Bant, met duidelijke routes naar boeken, verblijven en buitenactiviteiten.',
    href: 'https://www.campingfiederels.nl/',
    image: '/portfolio/client-sites/camping-fiederels.jpg',
    technologies: ['Website', 'Reserveren', 'Content'],
    paper: '#bfc9b5',
  },
  {
    title: 'Made by My Brother',
    label: 'Website',
    description:
      'Een warme, ambachtelijke website voor handgemaakte houten meubels uit Emmeloord, met ruimte voor werkwijze, producten en recent werk.',
    href: 'https://www.madebymybrother.nl/',
    image: '/portfolio/client-sites/made-by-my-brother.jpg',
    technologies: ['Website', 'Producten', 'Contact'],
    paper: '#d7bca5',
  },
  {
    title: 'Level Developments',
    label: 'Website',
    description:
      'Een strakke projectwebsite voor een ontwikkelaar van duurzame huisvesting voor arbeidsmigranten, met projecten en nieuws die het team zelf beheert in Sanity.',
    href: 'https://www.leveldevelopments.nl/',
    image: '/portfolio/client-sites/level-developments.jpg',
    technologies: ['Next.js', 'Sanity', 'Vercel'],
    paper: '#b6c8d2',
  },
];

export const metadata = pageMetadata({
  title: 'Diensten',
  description:
    'Websites, webapplicaties en moderne digitale oplossingen voor bedrijven. Van eerste gesprek tot werkend product, met een praktische full-stack aanpak.',
  path: '/diensten',
});

export default function ServicesPage() {
  return (
    <PageShell>
      <PageHero
        image="/background-sunset.webp"
        imageAlt="Brian met robot bij zonsondergang"
        imagePosition="30% 50%"
        tag="Diensten"
        title={
          <>
            Websites en webapplicaties<span className="bk-dot">.</span>
          </>
        }
        intro="Ik ontwerp en bouw moderne websites en webapplicaties voor bedrijven die een praktische digitale oplossing nodig hebben. Van eerste idee tot werkend product."
        actions={
          <>
            <a className="bk-btn" href={MAIL}>
              Plan een kennismaking <Arrow />
            </a>
            <a className="bk-link" href="#portfolio">
              Bekijk voorbeelden <Arrow className="bk-arrow rotate-[135deg]" />
            </a>
          </>
        }
      />

      <section className="bk-container bk-section grid gap-x-[4%] gap-y-10 lg:grid-cols-[37%_59%]">
        <FadeIn>
          <div className="bk-tag">Wat ik maak</div>
          <h2 className="bk-display bk-h2 mt-6 text-white">
            Van bedrijfsvraag naar werkend product<span className="bk-dot">.</span>
          </h2>
        </FadeIn>
        <div className="min-w-0">
          <p className="bk-lead">
            Ik combineer meedenken, ontwerpen en development. Daardoor ontstaat er geen losse
            techniek, maar een oplossing die past bij je bedrijf en duidelijk is afgesproken.
          </p>
          <ol className="mt-10 border-b border-[#fdf2ff30]">
            {services.map((service, index) => (
              <li
                key={service.title}
                className="grid gap-x-6 gap-y-2 border-t border-[#fdf2ff30] py-6 sm:grid-cols-[48px_1fr]"
              >
                <span className="bk-small pt-2">{String(index + 1).padStart(2, '0')}</span>
                <div>
                  <h3 className="text-[clamp(20px,2.1vw,30px)] font-semibold leading-tight tracking-[-0.04em] text-[#fdf2ff]">
                    {service.title}
                  </h3>
                  <p className="bk-copy mt-2">{service.description}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="bk-rule">
        <div className="bk-container bk-section">
          <FadeIn>
            <div className="bk-tag">Werkwijze</div>
            <h2 className="bk-display bk-h2 mt-6 max-w-[16ch] text-[#fdf2ff]">
              Eerst duidelijkheid, dan bouwen<span className="bk-dot">.</span>
            </h2>
          </FadeIn>
          <div className="mt-12 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {process.map((item, index) => (
              <MotionCard key={item.step} delay={index * 0.05} className="bk-card p-6 sm:p-8">
                <span className="bk-display block text-[56px] text-[#d5147b]">{item.step}</span>
                <h3 className="mt-4 text-2xl font-semibold tracking-[-0.03em] text-[#fdf2ff]">
                  {item.title}
                </h3>
                <p className="bk-copy mt-3">{item.description}</p>
              </MotionCard>
            ))}
          </div>
        </div>
      </section>

      <section className="bk-rule">
        <div className="bk-container bk-section grid gap-x-[4%] gap-y-8 lg:grid-cols-[37%_59%]">
          <FadeIn>
            <div className="bk-tag">Stack</div>
            <h2 className="bk-display bk-h2 mt-6 text-[#fdf2ff]">
              Moderne techniek, netjes opgebouwd<span className="bk-dot">.</span>
            </h2>
          </FadeIn>
          <div className="min-w-0 lg:pt-14">
            <p className="bk-lead">
              Ik bouw websites en webapplicaties met een moderne basis. Denk aan Next.js, snelle
              hosting en maatwerk dat later netjes uit te breiden is.
            </p>
            <ul className="mt-8 flex flex-wrap gap-2">
              {stack.map((item) => (
                <li key={item} className="bk-chip px-4 py-2 text-xs">
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section id="portfolio" className="bk-rule scroll-mt-4">
        <div className="bk-container bk-section">
          <FadeIn className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <div className="bk-tag">Portfolio</div>
              <h2 className="bk-display bk-h2 mt-6 text-[#fdf2ff]">
                Websites die live staan<span className="bk-dot">.</span>
              </h2>
            </div>
            <p className="bk-copy max-w-sm lg:text-right">
              Een kleine selectie van klantwerk dat online te bekijken is.
            </p>
          </FadeIn>

          <div className="mt-12 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {portfolio.map((item, index) => (
              <MotionCard
                key={item.title}
                delay={index * 0.05}
                style={{ '--paper': item.paper } as CSSProperties}
                className="bk-card group flex flex-col p-3 sm:p-4"
              >
                <div className="relative aspect-[16/10] overflow-hidden rounded-[14px] bg-[#2a2a2a]">
                  <Image
                    src={item.image}
                    alt=""
                    fill
                    className="object-cover object-top transition duration-500 group-hover:scale-[1.03]"
                    sizes="(max-width: 768px) 88vw, (max-width: 1280px) 44vw, 400px"
                  />
                </div>
                <div className="flex flex-1 flex-col px-2 pb-2 pt-6 sm:px-3">
                  <div className="bk-small flex items-center gap-3">
                    <span className="text-[#ff88c8]">{item.label}</span>
                    <span className="inline-flex items-center gap-2">
                      <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                      Live
                    </span>
                  </div>
                  <h3 className="bk-display bk-h3 mt-2 text-[#fdf2ff]">{item.title}</h3>
                  <p className="bk-copy mt-3">{item.description}</p>
                  <ul className="mt-5 flex flex-wrap gap-2">
                    {item.technologies.map((tech) => (
                      <li key={tech} className="bk-chip">
                        {tech}
                      </li>
                    ))}
                  </ul>
                  <a
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="bk-link mt-auto pt-6 underline underline-offset-[5px]"
                  >
                    Bekijk website <Arrow />
                    <span className="sr-only"> van {item.title}</span>
                  </a>
                </div>
              </MotionCard>
            ))}
          </div>
        </div>
      </section>

      <ContactBand
        tag="Startpunt"
        title="Een idee of bestaande site?"
        text="Stuur kort wat je wilt bouwen of verbeteren. Ik denk mee over de eerste versie, de techniek en welke stappen logisch zijn."
      />
    </PageShell>
  );
}
