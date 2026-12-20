/**
 * Brand glyphs from the `simple-icons` package, pinned at 16.41.0
 * (https://simpleicons.org, CC0-1.0). Trademarks stay with their owners;
 * the glyphs only name the platform or technology a project uses.
 */
import {
  siApple,
  siConvex,
  siExpo,
  siGithub,
  siGoogleplay,
  siNextdotjs,
  siPayloadcms,
  siReact,
  siSanity,
  siSqlite,
  siStripe,
  siTauri,
  siTypescript,
  siVercel,
  siWordpress,
  type SimpleIcon,
} from 'simple-icons';

export const brandIcons = {
  apple: siApple,
  googleplay: siGoogleplay,
  nextdotjs: siNextdotjs,
  react: siReact,
  convex: siConvex,
  stripe: siStripe,
  tauri: siTauri,
  sqlite: siSqlite,
  expo: siExpo,
  typescript: siTypescript,
  vercel: siVercel,
  github: siGithub,
  sanity: siSanity,
  wordpress: siWordpress,
  payloadcms: siPayloadcms,
} satisfies Record<string, SimpleIcon>;

export type BrandIconName = keyof typeof brandIcons;

/** Technology names as entered in Sanity, mapped to their glyph. */
const techIconByName: Record<string, BrandIconName> = {
  'next.js': 'nextdotjs',
  react: 'react',
  'react native': 'react',
  convex: 'convex',
  stripe: 'stripe',
  tauri: 'tauri',
  sqlite: 'sqlite',
  expo: 'expo',
  typescript: 'typescript',
  vercel: 'vercel',
  github: 'github',
  sanity: 'sanity',
  wordpress: 'wordpress',
  payload: 'payloadcms',
  'payload cms': 'payloadcms',
};

export function getTechIcon(name: string): BrandIconName | undefined {
  return techIconByName[name.trim().toLowerCase()];
}
