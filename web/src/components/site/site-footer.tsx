import Image from 'next/image';
import Link from 'next/link';

import { Arrow } from '@/components/home/arrow';

import logo from '../../../public/logo-briankeetman-nl.svg';

import './site-chrome.css';

export const LINKEDIN = 'https://www.linkedin.com/in/bkeetman';

/** Site footer shared by the homepage and every subpage. Full-width 1px top border. */
export function SiteFooter() {
  return (
    <footer className="bk-footer">
      <Link href="/" className="bk-footer-brand" aria-label="Brian Keetman.nl, naar de homepage">
        <Image src={logo} width={92} height={92} alt="Brian Keetman.nl" />
      </Link>
      <div>KvK 90764048 &nbsp; · &nbsp; BTW NL004164420B26</div>
      <a href={LINKEDIN} rel="noopener noreferrer">
        LinkedIn <Arrow />
      </a>
    </footer>
  );
}
