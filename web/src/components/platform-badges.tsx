import { BrandIcon, PlatformIcon } from '@/components/platform-icons';
import { desktopSystemLabel, type ProjectPlatform } from '@/lib/projectPlatforms';

type PlatformBadgesProps = {
  platforms: ProjectPlatform[];
  className?: string;
};

/**
 * Small badges naming the kind of app (iOS, Android, web, desktop).
 * Not links, so they can sit inside a card that is itself a link.
 */
export function PlatformBadges({ platforms, className }: PlatformBadgesProps) {
  if (platforms.length === 0) return null;

  return (
    <ul className={`bk-platforms ${className ?? ''}`} aria-label="Platformen">
      {platforms.map((platform) => (
        <li key={platform.kind} className="bk-platform">
          <PlatformIcon kind={platform.kind} className="bk-platform-icon" />
          <span>{platform.label}</span>
          {platform.systems && (
            <span aria-hidden="true" className="opacity-50">
              ·
            </span>
          )}
          {platform.systems && (
            <span className="bk-platform-systems">
              {platform.systems.map((system) =>
                system === 'windows' ? (
                  <span key={system}>{desktopSystemLabel[system]}</span>
                ) : (
                  <span key={system} className="inline-flex items-center gap-1">
                    <BrandIcon name={system === 'macos' ? 'apple' : 'linux'} className="bk-platform-icon" />
                    {desktopSystemLabel[system]}
                  </span>
                ),
              )}
            </span>
          )}
        </li>
      ))}
    </ul>
  );
}
