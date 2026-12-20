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
export function SiteHeader() {
  return (
    <>
      <a className="bk-skip" href="#main">
        Naar inhoud
      </a>
      <header className="bk-header">
        <Link href="/" aria-label="Brian Keetman.nl, naar de homepage">
          <Image src={logo} width={92} height={92} alt="Brian Keetman.nl" priority />
        </Link>
        <nav aria-label="Hoofdmenu">
          {navLinks.map((link) => (
            <Link key={link.href} href={link.href}>
              {link.label}
            </Link>
          ))}
        </nav>
        <Link className="bk-header-pill" href="/#contact">
          Contact <Arrow />
        </Link>
      </header>
    </>
  );
}
