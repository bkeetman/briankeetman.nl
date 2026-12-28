/**
 * Umami Cloud (cookieless visitor statistics). Off while
 * NEXT_PUBLIC_UMAMI_WEBSITE_ID is empty. The value is inlined at build time,
 * so rebuild after changing it. See docs/analytics.md.
 */
export const UMAMI_SCRIPT_SRC = 'https://cloud.umami.is/script.js';

/** The Umami website ID, or null when analytics are off. */
export function umamiWebsiteId(
  value: string | undefined = process.env.NEXT_PUBLIC_UMAMI_WEBSITE_ID,
): string | null {
  return value?.trim() || null;
}
