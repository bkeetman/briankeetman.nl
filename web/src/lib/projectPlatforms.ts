/**
 * Platforms each own app runs on, checked on 2026-12-19.
 *
 * Only platforms with evidence are listed. A platform that is built but not
 * published (for example an Android build that is not in Google Play) is left
 * out rather than guessed. Evidence per app:
 *
 * - oddfellows: iOS in the App Store (Apple lookup id 6829341446, bundle
 *   app.oddfellows), Android in Google Play (play.google.com id app.oddfellows
 *   returns the "OddFellows.app" listing), web app at oddfellows.app/login
 *   (oddfellows.app repo, docs/APP-ACCESS.md).
 * - sitehome: iOS beta through TestFlight (sitehome repo docs/plan.md, Sanity
 *   body), web app at app.getsitehome.com (sitehome repo, Sanity body).
 *   Android is not published.
 * - folio: desktop app for macOS, Windows and Linux (folio repo
 *   .github/workflows/release.yml matrix; GitHub release v0.1.50 ships .dmg,
 *   .msi/.exe, .AppImage/.deb/.rpm; Sanity body).
 * - dingetje: iOS in the App Store (Apple lookup id 6820416980, bundle
 *   app.dingetje), web app at dingetje.app (dingetje repo app.config.ts web
 *   output, Sanity body). Android is not published (dingetje repo
 *   docs/play-store/README.md; Play listing returns 404).
 */

export type PlatformKind = 'ios' | 'android' | 'web' | 'desktop';
export type DesktopSystem = 'macos' | 'windows' | 'linux';

export type ProjectPlatform = {
  kind: PlatformKind;
  /** Kind of app, in Dutch: "iOS-app", "Webapp". */
  label: string;
  /** Where to get it or what state it is in. */
  detail: string;
  href?: string;
  systems?: DesktopSystem[];
};

export const desktopSystemLabel: Record<DesktopSystem, string> = {
  macos: 'macOS',
  windows: 'Windows',
  linux: 'Linux',
};

const platforms: Record<string, ProjectPlatform[]> = {
  oddfellows: [
    {
      kind: 'ios',
      label: 'iOS-app',
      detail: 'In de App Store',
      href: 'https://apps.apple.com/nl/app/oddfellows-app/id6829341446',
    },
    {
      kind: 'android',
      label: 'Android-app',
      detail: 'In Google Play',
      href: 'https://play.google.com/store/apps/details?id=app.oddfellows',
    },
    {
      kind: 'web',
      label: 'Webapp',
      detail: 'oddfellows.app',
      href: 'https://oddfellows.app/login',
    },
  ],
  sitehome: [
    {
      kind: 'ios',
      label: 'iOS-app',
      detail: 'Bèta via TestFlight',
    },
    {
      kind: 'web',
      label: 'Webapp',
      detail: 'app.getsitehome.com',
      href: 'https://app.getsitehome.com',
    },
  ],
  folio: [
    {
      kind: 'desktop',
      label: 'Desktop-app',
      detail: 'macOS, Windows en Linux',
      href: 'https://github.com/bkeetman/folio/releases',
      systems: ['macos', 'windows', 'linux'],
    },
  ],
  dingetje: [
    {
      kind: 'ios',
      label: 'iOS-app',
      detail: 'In de App Store',
      href: 'https://apps.apple.com/nl/app/dingetje/id6820416980',
    },
    {
      kind: 'web',
      label: 'Webapp',
      detail: 'dingetje.app',
      href: 'https://dingetje.app',
    },
  ],
};

export function getProjectPlatforms(slug: string): ProjectPlatform[] {
  return platforms[slug] ?? [];
}
