import { getTemplateCopy, getTemplateImages } from '@/sanity/lib/templates';
import Image from 'next/image';
import Link from 'next/link';

import { Arrow } from '@/components/home/arrow';
import { SocialIcon } from '@/components/social-icon';

import logo from '../../../public/logo-briankeetman-nl.svg';

import './site-chrome.css';

export const LINKEDIN = 'https://www.linkedin.com/in/bkeetman';

/** Site footer shared by the homepage and every subpage. Full-width 1px top border. */
export async function SiteFooter() {
  const copy = await getTemplateCopy('siteSettings');
  const images = await getTemplateImages('siteSettings');
  return (
    <footer className="bk-footer">
      <Link href="/" className="bk-footer-brand" aria-label={copy.Brian_Keetman_nl_naar_de_homepage_65e36c}>
        <Image src={images.logo ?? logo} style={{objectPosition: images.logo?.objectPosition}} width={92} height={92} alt={images.logo?.alt ?? copy.Brian_Keetman_nl_73169c} />
      </Link>
      <div>{copy.KvK_90764048_nbsp_nbsp_BTW_NL004164420B26_ed3e1f}</div>
      <a className="bk-social" href={copy.linkedin} rel="noopener noreferrer">
        <SocialIcon network="linkedin" />
        {copy.LinkedIn_e6e060}<Arrow />
      </a>
    </footer>
  );
}
