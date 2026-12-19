import Image from 'next/image';

import { Arrow } from '@/components/home/arrow';
import { ownApps } from '@/components/home/home-data';
import { WorkGallery } from '@/components/home/work-gallery';

import logo from '../../public/logo-briankeetman-nl.svg';
import sunset from '../../public/home/sunset.jpg';

import './home.css';

export const metadata = {
  alternates: { canonical: '/' },
};

const MAIL = 'mailto:info@briankeetman.nl';
const LINKEDIN = 'https://www.linkedin.com/in/bkeetman';

export default function Home() {
  return (
    <div className="bk-home" id="top">
      <a className="skip" href="#main">
        Naar inhoud
      </a>

      <header>
        <a href="#top">
          <Image src={logo} width={92} height={92} alt="Brian Keetman.nl" />
        </a>
        <nav aria-label="Hoofdmenu">
          <a href="#diensten">Diensten</a>
          <a href="#werk">Klantwerk</a>
          <a href="#producten">Eigen apps</a>
          <a href="#over">Over mij</a>
        </nav>
        <a className="pill" href="#contact">
          Contact <Arrow />
        </a>
      </header>

      <main id="main">
        <div className="sunset">
          <div className="landscape">
            <Image
              src={sunset}
              alt="Brian en een retro-robot kijken uit over het land bij zonsondergang."
              fill
              preload
              quality={90}
              sizes="100vw"
            />
          </div>
          <div className="hero">
            <h1>
              Hoi, ik ben <br />
              Brian<span>.</span>
            </h1>
            <div className="intro">
              <p>
                Ik maak websites en apps en bouw slimme bots die je werk uit handen nemen.
                Loop je ergens op vast? Ik denk graag even mee.
              </p>
              <div className="actions">
                <a className="button" href={MAIL}>
                  Stuur me een mail <Arrow />
                </a>
                <a href="#werk">
                  Bekijk mijn werk <Arrow />
                </a>
              </div>
            </div>
          </div>
        </div>

        <section id="diensten" className="split">
          <div>
            <div className="tag">Samenwerken</div>
            <h2>
              Waar kan ik
              <br /> je mee helpen?
            </h2>
          </div>
          <div className="services">
            <details open>
              <summary>
                <small>01</small>Een nieuwe website
              </summary>
              <p>
                Een snelle, verzorgde website die precies doet wat nodig is — van een eerste
                ontwerp tot livegang, inclusief domein, mail en een overzichtelijk CMS zodat je
                teksten en foto&apos;s gewoon zelf kunt bijhouden.
              </p>
              <a href="#case0">
                Bekijk Camping Fiederels <Arrow />
              </a>
            </details>
            <details>
              <summary>
                <small>02</small>Een app of platform
              </summary>
              <p>
                Een webapplicatie, iOS-app of intern platform op maat. We brengen samen terug wat
                echt nodig is en bouwen iets stabiels dat direct bruikbaar is — zonder onnodige
                toeters en bellen.
              </p>
              <a href="#producten">
                Bekijk mijn eigen apps <Arrow />
              </a>
            </details>
            <details>
              <summary>
                <small>03</small>AI en automatisering
              </summary>
              <p>
                Terugkerend werk makkelijker maken met slimme koppelingen, bots of AI-hulpmiddelen.
                Geen hype om de hype, maar praktische tools die je echt tijd besparen — terwijl jij
                de regie houdt.
              </p>
              <a href={MAIL}>
                Vertel me wat je tijd kost <Arrow />
              </a>
            </details>
            <details>
              <summary>
                <small>04</small>Even meekijken
              </summary>
              <p>
                Loopt er iets vast op je site, werkt een app niet zoals verwacht of wil je gewoon
                even sparren over een technische keuze? Laat het me zien, dan kijken we samen
                nuchter naar de beste oplossing.
              </p>
              <a href={MAIL}>
                Mail me je vraag <Arrow />
              </a>
            </details>
          </div>
        </section>

        <WorkGallery />

        <section id="producten">
          <div className="tag">Eigen projecten</div>
          <h2>
            Mijn eigen apps<span>.</span>
          </h2>
          <div className="products">
            {ownApps.map((app) => (
              <a className="product" key={app.title} href={app.href}>
                {app.icon ? (
                  <Image src={app.icon} alt="" width={72} height={72} sizes="72px" />
                ) : (
                  <div aria-hidden="true" className="mark">
                    {app.mark}
                  </div>
                )}
                <h3>{app.title}</h3>
                <p>{app.description}</p>
                <small>{app.status}</small>
                <Arrow />
              </a>
            ))}
          </div>
        </section>

        <section className="split" id="over">
          <div>
            <div className="tag">Over mij</div>
            <h2>
              Gewoon uit Tollebeek<span>.</span>
            </h2>
          </div>
          <div>
            <p>
              Ik ben inmiddels ruim 25 jaar full-stack software developer. Ik heb gewerkt voor
              onder andere Marktplaats en Mijndomein, en bouw daarnaast voor mezelf websites, apps
              en eigen projecten — gewoon omdat ik het mooi vind om dingen te maken die goed werken.
            </p>
            <p>
              Een uitgewerkt plan hoeft echt niet. We bellen even, kijken wat je nodig hebt en ik
              regel de rest — of het nu een nieuwe website, een app of gewoon een lastig technisch
              puntje is.
            </p>
            <a href={LINKEDIN} rel="noopener noreferrer">
              LinkedIn <Arrow />
            </a>
          </div>
        </section>

        <section id="contact">
          <div className="tag">Contact</div>
          <h2>Even sparren?</h2>
          <p>Stuur me gerust een paar regels over je idee of waar je tegenaan loopt.</p>
          <a className="button" href={MAIL}>
            info@briankeetman.nl <Arrow />
          </a>
        </section>
      </main>

      <footer>
        <a href="#top" className="brand">
          <Image src={logo} width={92} height={92} alt="Brian Keetman.nl" />
        </a>
        <div>KvK 90764048 &nbsp; · &nbsp; BTW NL004164420B26</div>
        <a href={LINKEDIN} rel="noopener noreferrer">
          LinkedIn <Arrow />
        </a>
      </footer>
    </div>
  );
}
