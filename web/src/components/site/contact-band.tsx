import { Arrow } from '@/components/home/arrow';

type ContactBandProps = {
  tag?: string;
  title?: string;
  text?: string;
};

export const MAIL = 'mailto:info@briankeetman.nl';

/** Full-width contact panel, same treatment as the homepage #contact section. */
export function ContactBand({
  tag = 'Contact',
  title = 'Even sparren?',
  text = 'Stuur me gerust een paar regels over je idee of waar je tegenaan loopt.',
}: ContactBandProps) {
  return (
    <section
      className="bk-section"
      style={{ background: 'var(--glow), var(--panel)' }}
      aria-labelledby="contact-band-title"
    >
      <div className="bk-container">
        <div className="bk-tag">{tag}</div>
        <h2
          id="contact-band-title"
          className="bk-display mt-6 mb-6 text-[min(16vw,140px)] text-[#fdf2ff]"
        >
          {title}
        </h2>
        <p className="bk-lead">{text}</p>
        <a className="bk-btn mt-8" href={MAIL}>
          info@briankeetman.nl <Arrow />
        </a>
      </div>
    </section>
  );
}
