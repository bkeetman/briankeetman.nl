import { PlatformIcon } from '@/components/platform-icons';
import { desktopSystemLabel, type ProjectPlatform } from '@/lib/projectPlatforms';

type PlatformBadgesProps = {
  platforms: ProjectPlatform[];
  className?: string;
};

/** Spoken and tooltip name, e.g. "iOS-app" or "Desktop-app voor macOS, Windows en Linux". */
function platformName(platform: ProjectPlatform) {
  if (!platform.systems) return platform.label;
  const systems = platform.systems.map((system) => desktopSystemLabel[system]);
  const list =
    systems.length > 1 ? `${systems.slice(0, -1).join(', ')} en ${systems.at(-1)}` : systems[0];
  return `${platform.label} voor ${list}`;
}

/**
 * Platform icons only (iOS, Android, web, desktop). Each icon keeps its name
 * as visually hidden text and a tooltip. Not links, so the row can sit inside
 * a card that is itself a link.
 */
export function PlatformBadges({ platforms, className }: PlatformBadgesProps) {
  if (platforms.length === 0) return null;

  return (
    <ul className={`bk-platforms ${className ?? ''}`} aria-label="Platformen">
      {platforms.map((platform) => {
        const name = platformName(platform);
        return (
          <li key={platform.kind} className="bk-platform" title={name}>
            <PlatformIcon kind={platform.kind} className="bk-platform-icon" />
            <span className="sr-only">{name}</span>
          </li>
        );
      })}
    </ul>
  );
}
