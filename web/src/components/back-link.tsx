import Link from 'next/link';

import { Arrow } from '@/components/home/arrow';

type BackLinkProps = {
  href: string;
  label: string;
};

/** Small inline back link above the title on detail pages. */
export function BackLink({ href, label }: BackLinkProps) {
  return (
    <Link href={href} className="bk-link text-[#d2c8d2] hover:text-white">
      <Arrow className="bk-arrow bk-arrow-back" />
      {label}
    </Link>
  );
}
