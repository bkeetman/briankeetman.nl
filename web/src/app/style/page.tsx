import Image from 'next/image';
import '../home.css';
import './form-demo.css';

import { Arrow } from '@/components/home/arrow';
import { ShowcaseCard } from '@/components/showcase-card';
import { PageShell } from '@/components/site/page-shell';

import logo from '../../../public/logo-briankeetman-nl.svg';
import AnimationDemos from './animation-demos';

export const metadata = {
  title: 'Style guide',
  robots: { index: false, follow: false },
};

const colors = [
  { name: 'Ink', token: '--ink', hex: '#1A1919', className: 'bg-[#1a1919] text-[#fdf2ff]', note: 'Canvas' },
  { name: 'Panel', token: '--panel', hex: '#2A2A2A', className: 'bg-[#2a2a2a] text-[#fdf2ff]', note: 'Contactblok, vlakken' },
  { name: 'Pink', token: '--pink', hex: '#D5147B', className: 'bg-[#d5147b] text-white', note: 'Accent, knoppen' },
  { name: 'Light', token: '--light', hex: '#FDF2FF', className: 'bg-[#fdf2ff] text-[#1a1919]', note: 'Tekst' },
];

const logoSizes = [
  { size: 80, label: 'Header · 80 px (64 px mobiel)' },
  { size: 92, label: 'Footer · 92 px (70 px mobiel)' },
  { size: 48, label: 'Klein · 48 px' },
];

function Section({
  id,
  tag,
  title,
  children,
}: {
  id: string;
  tag: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section id={id} className="bk-rule">
      <div className="bk-container py-16 md:py-24">
        <div className="bk-tag">{tag}</div>
        <h2 className="bk-display bk-h2 mt-6 mb-10 text-[#fdf2ff]">
          {title}
          <span className="bk-dot">.</span>
        </h2>
        {children}
      </div>
    </section>
  );
}

export default function StyleGuide() {
  return (
    <PageShell>
      <header className="bk-container pb-16 pt-10 md:pb-24 md:pt-16">
        <div className="bk-tag">Brand style</div>
        <h1 className="bk-display bk-title mt-6 text-[#fdf2ff]">
          Stijlgids<span className="bk-dot">.</span>
        </h1>
        <p className="bk-lead mt-6">
          De bouwstenen van briankeetman.nl: het Variant C-logo, kleuren, typografie, knoppen en
          kaarten. Alles wat je hier ziet staat ook zo op de homepage en de subpagina&apos;s.
        </p>
      </header>

      <Section id="logo" tag="Logo" title="Variant C">
        <div className="grid gap-5 lg:grid-cols-[minmax(0,59%)_minmax(0,37%)] lg:gap-[4%]">
          <figure className="bk-card grid place-items-center px-6 py-14">
            <Image
              src={logo}
              width={224}
              height={224}
              alt="Brian Keetman.nl logo, Variant C"
              className="h-auto w-[min(224px,60vw)]"
            />
            <figcaption className="bk-small mt-8 text-center">
              /logo-briankeetman-nl.svg · 224 × 224
            </figcaption>
          </figure>
          <div className="min-w-0">
            <p className="bk-copy">
              Symmetrisch schild in <strong className="text-white">#1A1919</strong> met een
              lichtgevende rand (wit → pink → wit), een tweekleurige binnenrand en een ronde punt.
              Gebruik altijd het SVG-bestand; het schild heeft een eigen donkere vulling en werkt
              daardoor op zowel de donkere als de lichte achtergrond.
            </p>
            <ul className="mt-8 border-b border-[#fdf2ff30]">
              {logoSizes.map((item) => (
                <li
                  key={item.size}
                  className="flex items-center gap-6 border-t border-[#fdf2ff30] py-4"
                >
                  <Image
                    src={logo}
                    width={item.size}
                    height={item.size}
                    alt=""
                    style={{ width: item.size, height: item.size }}
                  />
                  <span className="bk-small">{item.label}</span>
                </li>
              ))}
            </ul>
            <div className="mt-6 grid grid-cols-2 gap-4">
              <div className="grid place-items-center rounded-[18px] bg-[#2a2a2a] py-8">
                <Image src={logo} width={80} height={80} alt="" />
              </div>
              <div className="grid place-items-center rounded-[18px] bg-[#fdf2ff] py-8">
                <Image src={logo} width={80} height={80} alt="" />
              </div>
            </div>
          </div>
        </div>
      </Section>

      <Section id="kleuren" tag="Kleuren" title="Palet">
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {colors.map((color) => (
            <div
              key={color.hex}
              className={`rounded-[18px] border border-[#fdf2ff22] p-6 ${color.className}`}
            >
              <p className="bk-display text-4xl">{color.name}</p>
              <p className="mt-6 font-mono text-sm">{color.hex}</p>
              <p className="text-sm opacity-80">
                {color.token} · {color.note}
              </p>
            </div>
          ))}
        </div>
        <p className="bk-copy mt-6">
          Lijnen zijn 1px <code className="font-mono text-[#ff88c8]">#FDF2FF30</code>. De
          achtergrond krijgt een vaste, subtiele gloed van pink, paars en teal op 12%.
        </p>
      </Section>

      <Section id="typografie" tag="Typografie" title="Bebas Neue & Inter">
        <div className="space-y-8">
          <div>
            <p className="bk-small mb-3">Display · Bebas Neue · bk-display bk-title</p>
            <p className="bk-display bk-title text-[#fdf2ff]">
              Hoi, ik ben Brian<span className="bk-dot">.</span>
            </p>
          </div>
          <div>
            <p className="bk-small mb-3">Sectiekop · bk-display bk-h2</p>
            <p className="bk-display bk-h2 text-[#fdf2ff]">Waar kan ik je mee helpen?</p>
          </div>
          <div>
            <p className="bk-small mb-3">Kaarttitel · bk-display bk-h3</p>
            <p className="bk-display bk-h3 text-[#fdf2ff]">Camping Fiederels</p>
          </div>
          <div>
            <p className="bk-small mb-3">Lead · Inter · bk-lead</p>
            <p className="bk-lead">
              Ik maak websites en apps en bouw slimme bots die je werk uit handen nemen.
            </p>
          </div>
          <div>
            <p className="bk-small mb-3">Body · Inter · bk-copy</p>
            <p className="bk-copy">
              Een snelle, verzorgde website die precies doet wat nodig is — van een eerste ontwerp
              tot livegang, inclusief domein, mail en een overzichtelijk CMS.
            </p>
          </div>
          <div>
            <p className="bk-small mb-3">Label · bk-tag en bk-small</p>
            <div className="bk-tag">Samenwerken</div>
          </div>
        </div>
      </Section>

      <Section id="knoppen" tag="Interactie" title="Knoppen & links">
        <div className="flex flex-wrap items-center gap-x-8 gap-y-4">
          <a className="bk-btn" href="mailto:info@briankeetman.nl">
            Stuur me een mail <Arrow />
          </a>
          <a className="bk-pill" href="#knoppen">
            Contact <Arrow />
          </a>
          <a className="bk-link" href="#knoppen">
            Bekijk mijn werk <Arrow />
          </a>
          <span className="bk-chip">Next.js</span>
        </div>
        <p className="bk-copy mt-6">
          <code className="font-mono text-[#ff88c8]">bk-btn</code> voor de hoofdactie,{' '}
          <code className="font-mono text-[#ff88c8]">bk-pill</code> voor een tweede actie,{' '}
          <code className="font-mono text-[#ff88c8]">bk-link</code> voor tekstlinks. De pijl
          schuift bij hover 2px naar rechtsboven.
        </p>
      </Section>

      <Section id="formulier" tag="Interactie" title="Formulier">
        <p className="bk-copy mb-8">Velden: Inter 16/22px, 1px rand #838383, hoeken 2px. De vulling combineert #211f22 met zachte fuchsia (#c42f7a16) en teal (#12a8a811) radialen. Focus: 2px #fa5ba9 rondom, offset −2px. Fouten: rand #ff929b en tekst #ffb3bb.</p>
        <div className="bk-home form-demo"><div className="contact-style">
          <div className="form-demo-grid">
            {['rest', 'hover', 'focus', 'error', 'disabled'].map(state => (
              <div key={state} className="space-y-3 min-w-0">
                <h3 className="bk-small">{({rest: 'Rust', hover: 'Hover', focus: 'Focus', error: 'Fout', disabled: 'Uitgeschakeld'})[state]}</h3>
                <div className="contact-field"><label htmlFor={`demo-name-${state}`}><span>Naam</span><input id={`demo-name-${state}`} placeholder="Je naam *" data-demo-state={state} aria-invalid={state === 'error'} aria-describedby={state === 'error' ? 'demo-name-error' : undefined} disabled={state === 'disabled'} /></label>{state === 'error' && <small id="demo-name-error">Vul je naam in.</small>}</div>
                <div className="contact-field"><label htmlFor={`demo-message-${state}`}><span>Bericht</span><textarea id={`demo-message-${state}`} rows={2} placeholder="Je bericht *" data-demo-state={state} aria-invalid={state === 'error'} aria-describedby={state === 'error' ? 'demo-message-error' : undefined} disabled={state === 'disabled'} /></label>{state === 'error' && <small id="demo-message-error">Schrijf een bericht.</small>}</div>
              </div>
            ))}
          </div>
          <h3 className="bk-small mt-8 mb-3">Onderwerp · rust, geselecteerd, focus</h3>
          <div className="contact-options"><button type="button" aria-pressed={false}><span>Website</span></button><button type="button" aria-pressed={true}><span>App</span></button><button type="button" aria-pressed={false} data-demo-state="focus"><span>Advies</span></button><button type="button" aria-pressed={false}><span>Anders</span></button></div>
          <h3 className="bk-small mt-8 mb-3">Formulierknop</h3>
          <div className="form-demo-grid">
            {['rest', 'hover', 'pressed', 'focus', 'disabled'].map(state => <div key={state}><p className="bk-small mb-3">{({rest:'Rust',hover:'Hover',pressed:'Ingedrukt',focus:'Focus',disabled:'Bezig / uitgeschakeld'})[state]}</p><button className="button" type="button" disabled={state === 'disabled'} data-demo-state={state}>{state === 'disabled' ? 'Bezig…' : 'Verstuur bericht'}<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="M3 13 13 3M3 3h10v10" /></svg></button></div>)}
          </div>
          <p className="bk-copy mt-6">Formulierknop: verloop 112° van #c42f7a naar #ad185e, hoeken 2px. Pijl met 1px scheidingslijn. Focusring #ffbadd, 2px met 3px afstand. Chips: rand #918b93, geselecteerd #492c3b met #ff93c4 rand en onderstreping. Mobiele aanraakdoelen minimaal 44px.</p>
          <div className="contact-confirm mt-8"><h3><svg aria-hidden="true" width="24" height="24" viewBox="0 0 26 26"><path d="M5 13l5 5L21 7" pathLength="1" stroke="currentColor" strokeWidth="2.4" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>Je bericht is verstuurd</h3><p>Bedankt, ik neem snel contact op.</p><button className="contact-again" type="button">Nog een bericht sturen</button></div>
        </div></div>
      </Section>

      <Section id="kaarten" tag="Componenten" title="Kaarten">
        <div className="grid gap-5 md:grid-cols-2">
          <ShowcaseCard
            href="/projects"
            title="Voorbeeldproject"
            eyebrow="Project"
            status="Live"
            description="Kaart voor /projects en /portfolio: afbeelding, label, Bebas-titel, korte tekst en tags."
            technologies={['Next.js', 'Sanity']}
            image="/portfolio/client-sites/level-developments.jpg"
            accent="#b6c8d2"
          />
          <div className="bk-card p-6 sm:p-8">
            <p className="bk-small">Blogregel</p>
            <div className="mt-6 border-y border-[#fdf2ff30] py-6">
              <p className="bk-small">12 januari 2025</p>
              <p className="bk-display bk-h3 mt-3 text-[#fdf2ff]">Hoe ik Sanity embed in Next.js</p>
              <p className="bk-copy mt-3">Kleine checklist voor schema&apos;s, visual editing en caching.</p>
              <span className="bk-link mt-3 underline underline-offset-[5px]">
                Lees artikel <Arrow />
              </span>
            </div>
            <p className="bk-small mt-8 mb-4">Codeblok</p>
            <div className="overflow-hidden rounded-lg border border-white/10 bg-[#0b1221]">
              <pre className="overflow-x-auto px-4 py-3 text-[13px] leading-[1.5] text-slate-100">
                <span className="mb-2 inline-block text-[11px] uppercase tracking-[0.14em] text-slate-400">
                  typescript
                </span>
                <code className="block space-y-1">
                  <div className="font-mono">type Post = &#123;</div>
                  <div className="pl-4 font-mono">
                    <span className="text-brand-pink">title</span>
                    <span className="text-slate-500">: </span>
                    <span className="text-amber-100">string</span>
                  </div>
                  <div className="pl-4 font-mono">
                    <span className="text-brand-pink">publishedAt</span>
                    <span className="text-slate-500">: </span>
                    <span className="text-amber-100">string</span>
                  </div>
                  <div className="font-mono">&#125;;</div>
                </code>
              </pre>
            </div>
          </div>
        </div>
      </Section>

      <Section id="animaties" tag="Motion" title="Animaties">
        <p className="bk-copy mb-8">
          Micro-animaties houden het strak: snelle ease-out reveals, lichte hover-lifts en een
          subtiele glans. Alles draait op motion.dev en respecteert reduced motion.
        </p>
        <AnimationDemos />
      </Section>
    </PageShell>
  );
}
