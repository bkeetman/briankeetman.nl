/**
 * Umami (cookieless visitor statistics), on Umami Cloud or self-hosted. Off
 * while NEXT_PUBLIC_UMAMI_WEBSITE_ID is empty. The values are inlined at build
 * time, so rebuild after changing them. See docs/analytics.md.
 */
export const DEFAULT_UMAMI_SCRIPT_URL = 'https://cloud.umami.is/script.js';

/** The Umami website ID, or null when analytics are off. */
export function umamiWebsiteId(
  value: string | undefined = process.env.NEXT_PUBLIC_UMAMI_WEBSITE_ID,
): string | null {
  return value?.trim() || null;
}

/** The tracker script URL; Umami Cloud unless a self-hosted URL is configured. */
export function umamiScriptUrl(
  value: string | undefined = process.env.NEXT_PUBLIC_UMAMI_SCRIPT_URL,
): string {
  return value?.trim() || DEFAULT_UMAMI_SCRIPT_URL;
}
