import { getTemplateCopy, getTemplateImages } from '@/sanity/lib/templates';
import Image from 'next/image';
import Link from 'next/link';

import { Arrow } from '@/components/home/arrow';

import logo from '../../../public/logo-briankeetman-nl.svg';

import './site-chrome.css';

export const navLinks = [
  { href: '/#diensten', label: 'Diensten' },
  { href: '/#werk', label: 'Klantwerk' },
  { href: '/#producten', label: 'Eigen apps' },
  { href: '/#over', label: 'Over mij' },
] as const;

/**
 * Site header shared by the homepage and every subpage: Variant C logo,
 * the four homepage sections and the Contact pill. Links point at the
 * homepage anchors so the navigation is identical on every route.
 */
export async function SiteHeader() {
  const copy = await getTemplateCopy('siteSettings');
  const images = await getTemplateImages('siteSettings');
  return (
    <>
      <a className="bk-skip" href="#main">
        {copy.Naar_inhoud_7abc41}</a>
      <header className="bk-header">
        <Link href="/" aria-label={copy.Brian_Keetman_nl_naar_de_homepage_65e36c}>
          <Image src={images.logo ?? logo} style={{objectPosition: images.logo?.objectPosition}} width={92} height={92} alt={images.logo?.alt ?? copy.Brian_Keetman_nl_73169c} priority />
        </Link>
        <nav aria-label={copy.Hoofdmenu_4c4699}>
          {navLinks.map((link, index) => (
            <Link key={link.href} href={link.href}>
              {copy[`nav${index}` as 'nav0'] ?? link.label}
            </Link>
          ))}
        </nav>
        <Link className="bk-header-pill" href="/#contact">
          {copy.Contact_f07c9d}<Arrow />
        </Link>
      </header>
    </>
  );
}
