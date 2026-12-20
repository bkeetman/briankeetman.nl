import { getTemplateCopy, getTemplateImages } from '@/sanity/lib/templates';
import type { CSSProperties } from 'react';
import Image from 'next/image';

import { Arrow } from '@/components/home/arrow';
import { FadeIn, MotionCard } from '@/components/motion/patterns';
import { ContactBand, MAIL } from '@/components/site/contact-band';
import { PageHero } from '@/components/site/page-hero';
import { PageShell } from '@/components/site/page-shell';
import { pageMetadata } from '@/lib/seo';

export async function generateMetadata() {
  const copy = await getTemplateCopy('servicesPage');
  return pageMetadata({title: copy.seoTitle, description: copy.seoDescription, path: '/diensten'});
}

export default async function ServicesPage() {
  const copy = await getTemplateCopy('servicesPage');
  const images = await getTemplateImages('servicesPage');
const services = [
  {
    title: copy.copy_Websites_a87a48,
    description:
      copy.copy_Snelle_onderhoudbare_websites_met_een_du_d205e9,
  },
  {
    title: copy.copy_Webapplicaties_eed7b7,
    description:
      copy.copy_Webapps_dashboards_beheeromgevingen_en_k_0ca8f4,
  },
  {
    title: copy.copy_Oplossingen_516dc9,
    description:
      copy.copy_Ik_denk_mee_ontwerp_en_bouw_praktische_d_98de80,
  },
];

const process = [
  {
    step: '01',
    title: copy.copy_Gesprek_60e96a,
    description:
      copy.copy_We_beginnen_met_een_gesprek_over_je_bedr_7b20e7,
  },
  {
    step: '02',
    title: copy.copy_Offerte_f7f3a8,
    description:
      copy.copy_Daarna_maak_ik_een_uitgebreide_offerte_m_a5c35a,
  },
  {
    step: '03',
    title: copy.copy_Fine_tunen_e9ec2e,
    description:
      copy.copy_We_lopen_de_offerte_samen_door_en_scherp_dd12eb,
  },
  {
    step: '04',
    title: copy.copy_Bouwen_203859,
    description:
      copy.copy_Ik_ontwerp_en_bouw_de_website_of_webappl_34362e,
  },
];

const stack = [
  copy.copy_Next_js_694fd7,
  copy.copy_Moderne_webapplicaties_8035e4,
  copy.copy_Maatwerk_cff7db,
  copy.copy_Snelle_hosting_afd8a1,
  copy.copy_Uitbreidbaar_beheer_371704,
];

const portfolio = [
  {
    title: copy.copy_Camping_Fiederels_259e8b,
    label: copy.copy_Website_2e8a57,
    description:
      copy.copy_Een_frisse_website_voor_een_camping_verb_2817b9,
    href: 'https://www.campingfiederels.nl/',
    imageAlt: images.camping?.alt,
    imagePosition: images.camping?.objectPosition,
    image: images.camping?.src ?? '/portfolio/client-sites/camping-fiederels.jpg',
    technologies: [copy.copy_Website_2e8a57, copy.copy_Reserveren_312d3b, copy.copy_Content_4f9be0],
    paper: '#bfc9b5',
  },
  {
    title: copy.copy_Made_by_My_Brother_412fbf,
    label: copy.copy_Website_2e8a57,
    description:
      copy.copy_Een_warme_ambachtelijke_website_voor_han_e0844c,
    href: 'https://www.madebymybrother.nl/',
    imageAlt: images.brother?.alt,
    imagePosition: images.brother?.objectPosition,
    image: images.brother?.src ?? '/portfolio/client-sites/made-by-my-brother.jpg',
    technologies: [copy.copy_Website_2e8a57, copy.copy_Producten_9955b0, copy.copy_Contact_b37456],
    paper: '#d7bca5',
  },
  {
    title: copy.copy_Level_Developments_545b33,
    label: copy.copy_Website_2e8a57,
    description:
      copy.copy_Een_strakke_projectwebsite_voor_een_ontw_3f4f01,
    href: 'https://www.leveldevelopments.nl/',
    imageAlt: images.level?.alt,
    imagePosition: images.level?.objectPosition,
    image: images.level?.src ?? '/portfolio/client-sites/level-developments.jpg',
    technologies: [copy.copy_Next_js_694fd7, copy.copy_Sanity_753f86, copy.copy_Vercel_4a7b27],
    paper: '#b6c8d2',
  },
];


  return (
    <PageShell>
      <PageHero
        image={images.hero?.src ?? "/background-sunset.webp"}
        imageAlt={images.hero?.alt ?? copy.Brian_met_robot_bij_zonsondergang_a79fdf}
        imagePosition={images.hero?.objectPosition ?? "30% 50%"}
        tag={copy.Diensten_abc1b7}
        title={
          <>
            {copy.Websites_en_webapplicaties_44ec5e}<span className="bk-dot">.</span>
          </>
        }
        intro={copy.Ik_ontwerp_en_bouw_moderne_websites_en_webapplic_2a6059}
        actions={
          <>
            <a className="bk-btn" href={MAIL}>
              {copy.Plan_een_kennismaking_616919}<Arrow />
            </a>
            <a className="bk-link" href="#portfolio">
              {copy.Bekijk_voorbeelden_d3d608}<Arrow className="bk-arrow rotate-[135deg]" />
            </a>
          </>
        }
      />

      <section className="bk-container bk-section grid gap-x-[4%] gap-y-10 lg:grid-cols-[37%_59%]">
        <FadeIn>
          <div className="bk-tag">{copy.Wat_ik_maak_a25ad3}</div>
          <h2 className="bk-display bk-h2 mt-6 text-white">
            {copy.Van_bedrijfsvraag_naar_werkend_product_588230}<span className="bk-dot">.</span>
          </h2>
        </FadeIn>
        <div className="min-w-0">
          <p className="bk-lead">
            {copy.Ik_combineer_meedenken_ontwerpen_en_development__57c06c}</p>
          <ol className="mt-10 border-b border-[#fdf2ff30]">
            {services.map((service, index) => (
              <li
                key={index}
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
            <div className="bk-tag">{copy.Werkwijze_b2b765}</div>
            <h2 className="bk-display bk-h2 mt-6 max-w-[16ch] text-[#fdf2ff]">
              {copy.Eerst_duidelijkheid_dan_bouwen_30e8dc}<span className="bk-dot">.</span>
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
            <div className="bk-tag">{copy.Stack_83e5a0}</div>
            <h2 className="bk-display bk-h2 mt-6 text-[#fdf2ff]">
              {copy.Moderne_techniek_netjes_opgebouwd_15356d}<span className="bk-dot">.</span>
            </h2>
          </FadeIn>
          <div className="min-w-0 lg:pt-14">
            <p className="bk-lead">
              {copy.Ik_bouw_websites_en_webapplicaties_met_een_moder_135190}</p>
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
              <div className="bk-tag">{copy.Portfolio_036b18}</div>
              <h2 className="bk-display bk-h2 mt-6 text-[#fdf2ff]">
                {copy.Websites_die_live_staan_f23229}<span className="bk-dot">.</span>
              </h2>
            </div>
            <p className="bk-copy max-w-sm lg:text-right">
              {copy.Een_kleine_selectie_van_klantwerk_dat_online_te__affa7b}</p>
          </FadeIn>

          <div className="mt-12 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {portfolio.map((item, index) => (
              <MotionCard
                key={item.image}
                delay={index * 0.05}
                style={{ '--paper': item.paper } as CSSProperties}
                className="bk-card group flex flex-col p-3 sm:p-4"
              >
                <div className="relative aspect-[16/10] overflow-hidden rounded-[14px] bg-[#2a2a2a]">
                  <Image
                    src={item.image}
                    alt={item.imageAlt ?? ""}
                    style={{objectPosition: item.imagePosition}}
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
                      {copy.Live_65c821}</span>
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
                    {copy.Bekijk_website_309f16}<Arrow />
                    <span className="sr-only"> {copy.van_669b5f}{item.title}</span>
                  </a>
                </div>
              </MotionCard>
            ))}
          </div>
        </div>
      </section>

      <ContactBand
        tag={copy.Startpunt_dab4eb}
        title={copy.Een_idee_of_bestaande_site_95c8fe}
        text={copy.Stuur_kort_wat_je_wilt_bouwen_of_verbeteren_Ik_d_7f7f68}
      />
    </PageShell>
  );
}
