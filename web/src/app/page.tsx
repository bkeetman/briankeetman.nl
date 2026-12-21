import { getTemplateCopy, getTemplateImages } from '@/sanity/lib/templates';
import Image from 'next/image';
import { ContactForm } from '@/components/contact-form';

import { Arrow } from '@/components/home/arrow';
import { getHomeCards } from '@/components/home/home-data';
import { PlatformBadges } from '@/components/platform-badges';
import { WorkGallery } from '@/components/home/work-gallery';
import { LINKEDIN, SiteFooter } from '@/components/site/site-footer';
import { SiteHeader } from '@/components/site/site-header';
import { SocialIcon } from '@/components/social-icon';

import sunset from '../../public/home/sunset.jpg';

import './home.css';

export const metadata = {
  alternates: { canonical: '/' },
};

const MAIL = 'mailto:info@briankeetman.nl';

export default async function Home() {
  const copy = await getTemplateCopy('homePage');
  const images = await getTemplateImages('homePage');
  const { ownApps, clientCases } = await getHomeCards();
  return (
    <div className="bk-home" id="top">
      <SiteHeader />

      <main id="main">
        <div className="sunset">
          <div className="landscape">
            <Image
              src={images.sunset ?? sunset}
              style={{objectPosition: images.sunset?.objectPosition}}
              alt={images.sunset?.alt ?? copy.Brian_en_een_retro_robot_kijken_uit_over_het_lan_945b46}
              fill
              preload
              quality={90}
              sizes="100vw"
            />
          </div>
          <div className="hero">
            <h1>
              {copy.Hoi_ik_ben_298d46}<br />
              {copy.Brian_75c450}<span>.</span>
            </h1>
            <div className="intro">
              <p>
                {copy.Ik_maak_websites_en_apps_die_je_werk_makkelijker_2ba4d8}</p>
              <div className="actions">
                <a className="button" href={MAIL}>
                  {copy.Stuur_me_een_mail_8e6ac3}<Arrow />
                </a>
                <a href="#werk">
                  {copy.Bekijk_mijn_werk_ed85a3}<Arrow />
                </a>
              </div>
            </div>
          </div>
        </div>

        <section id="diensten" className="split">
          <div>
            <div className="tag">{copy.Samenwerken_edeaf1}</div>
            <h2>
              {copy.Waar_kan_ik_3b7584}<br /> {copy.je_mee_helpen_bd46a0}</h2>
          </div>
          <div className="services">
            <details open>
              <summary>
                <small>01</small>{copy.Een_nieuwe_website_4fa5f0}</summary>
              <p>
                {copy.Een_snelle_verzorgde_website_die_precies_doet_wa_ef5bb5}</p>
              <a href="#case0">
                {copy.Bekijk_Camping_Fiederels_357744}<Arrow />
              </a>
            </details>
            <details>
              <summary>
                <small>02</small>{copy.Een_app_of_platform_906a49}</summary>
              <p>
                {copy.Een_webapplicatie_iOS_app_of_intern_platform_op__3670d9}</p>
              <a href="#producten">
                {copy.Bekijk_mijn_eigen_apps_ebb5fd}<Arrow />
              </a>
            </details>
            <details>
              <summary>
                <small>03</small>{copy.AI_en_automatisering_364571}</summary>
              <p>
                {copy.Terugkerend_werk_makkelijker_maken_met_slimme_ko_315c6b}</p>
              <a href={MAIL}>
                {copy.Vertel_me_wat_je_tijd_kost_8cdc35}<Arrow />
              </a>
            </details>
            <details>
              <summary>
                <small>04</small>{copy.Even_meekijken_4c8008}</summary>
              <p>
                {copy.Loopt_er_iets_vast_op_je_site_werkt_een_app_niet_d96b3f}</p>
              <a href={MAIL}>
                {copy.Mail_me_je_vraag_6a2c43}<Arrow />
              </a>
            </details>
          </div>
        </section>

        <WorkGallery clientCases={clientCases} copy={copy} />

        <section id="producten">
          <div className="tag">{copy.Eigen_projecten_30a2f5}</div>
          <h2>
            {copy.Mijn_eigen_apps_64b5bd}<span>.</span>
          </h2>
          <div className="products">
            {ownApps.map((app) => (
              <a className="product" key={app.href} href={app.href}>
                {app.icon ? (
                  <Image src={app.icon} alt={app.iconAlt ?? ""} width={72} height={72} sizes="72px" />
                ) : (
                  <div aria-hidden="true" className="mark">
                    {app.mark}
                  </div>
                )}
                <h3>{app.title}</h3>
                <p>{app.description}</p>
                <small>{app.status}</small>
                <PlatformBadges platforms={app.platforms} />
                <Arrow />
              </a>
            ))}
          </div>
        </section>

        <section className="split" id="over">
          <div>
            <div className="tag">{copy.Over_mij_88c246}</div>
            <h2>
              {copy.Gewoon_uit_Tollebeek_fc6b34}<span>.</span>
            </h2>
          </div>
          <div>
            <p>
              {copy.Ik_ben_inmiddels_ruim_25_jaar_full_stack_softwar_78f20e}</p>
            <p>
              {copy.Een_uitgewerkt_plan_hoeft_echt_niet_We_bellen_ev_0cf1d2}</p>
            <a className="bk-social" href={LINKEDIN} rel="noopener noreferrer">
              <SocialIcon network="linkedin" />
              {copy.LinkedIn_e6e060}<Arrow />
            </a>
          </div>
        </section>

        <section id="contact">
          <div className="contact-wrap">
          <header className="contact-heading">
            <div className="tag">{copy.Contact_b37456}</div>
            <h2>{copy.Even_sparren_79e493}</h2>
            <p>{copy.Stuur_me_gerust_een_paar_regels_over_je_idee_of__8c97fb}</p>
          </header>
          <ContactForm mailText={copy.info_briankeetman_nl_ddc861} copy={Object.fromEntries(Object.entries(copy).filter(([key]) => key.startsWith('Contact_')))} />
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
