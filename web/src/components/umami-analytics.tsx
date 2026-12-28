import { UMAMI_SCRIPT_SRC, umamiWebsiteId } from '@/lib/analytics';

/**
 * The Umami tracker, only when a website ID is configured. A plain script tag
 * keeps `defer` and the data attributes in the server-rendered HTML.
 */
export function UmamiAnalytics() {
  const websiteId = umamiWebsiteId();
  if (!websiteId) return null;
  return (
    <script
      defer
      src={UMAMI_SCRIPT_SRC}
      data-website-id={websiteId}
      data-do-not-track="true"
    />
  );
}
