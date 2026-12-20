import { getTemplateCopy } from '@/sanity/lib/templates';
import { Arrow } from '@/components/home/arrow';

type ContactBandProps = {
  tag?: string;
  title?: string;
  text?: string;
};

export const MAIL = 'mailto:info@briankeetman.nl';

/** Full-width contact panel, same treatment as the homepage #contact section. */
export async function ContactBand({
  tag,
  title,
  text,
}: ContactBandProps) {
  const copy = await getTemplateCopy('siteSettings');
  return (
    <section
      className="bk-section"
      style={{ background: 'var(--glow), var(--panel)' }}
      aria-labelledby="contact-band-title"
    >
      <div className="bk-container">
        <div className="bk-tag">{tag ?? copy.contactTag}</div>
        <h2
          id="contact-band-title"
          className="bk-display mt-6 mb-6 text-[min(16vw,140px)] text-[#fdf2ff]"
        >
          {title ?? copy.contactTitle}
        </h2>
        <p className="bk-lead">{text ?? copy.contactText}</p>
        <a className="bk-btn mt-8" href={`mailto:${copy.email}`}>
          {copy.email} <Arrow />
        </a>
      </div>
    </section>
  );
}
