import type { CSSProperties } from 'react';
import { LEGACY_DEFAULT_MARQUEE, MARQUEE_ITEMS } from '../data/portfolioData';

interface MarqueeRibbonProps {
  items?: string[];
}

function isLegacyDefaultList(items: string[]): boolean {
  if (items.length !== LEGACY_DEFAULT_MARQUEE.length) return false;
  return items.every((val, idx) => val.trim() === LEGACY_DEFAULT_MARQUEE[idx]);
}

function dedupeItems(items: string[]): string[] {
  const seen = new Set<string>();
  const result: string[] = [];
  for (const raw of items) {
    const clean = raw.trim();
    if (!clean) continue;
    const key = clean.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      result.push(clean);
    }
  }
  return result;
}

export function MarqueeRibbon({ items }: MarqueeRibbonProps) {
  const rawList =
    items && items.length > 0 && !isLegacyDefaultList(items)
      ? items
      : MARQUEE_ITEMS;

  // Keep every item unique within one full cycle so nothing repeats until the full list completes
  const uniqueItems = dedupeItems(rawList);
  const trackHalf = uniqueItems.length > 0 ? uniqueItems : MARQUEE_ITEMS;

  // Scale scroll duration linearly with item count for a calm, readable pace (~3s per item)
  const durationSec = Math.max(24, Math.round(trackHalf.length * 3.0));
  const marqueeStyle = {
    '--marquee-duration': `${durationSec}s`,
    '--marquee-hover-duration': `${Math.round(durationSec * 1.85)}s`,
  } as CSSProperties;

  return (
    <div
      aria-label="Services and disciplines marquee"
      className="marquee-container border-y border-[var(--border)] bg-[var(--surface)] py-4.5 backdrop-blur-sm select-none"
    >
      <div className="marquee-track items-center" style={marqueeStyle}>
        {[0, 1].map((halfIndex) => (
          <div
            key={halfIndex}
            aria-hidden={halfIndex === 1}
            className="flex shrink-0 items-center gap-10 pr-10"
          >
            {trackHalf.map((label) => (
              <div
                key={`${halfIndex}-${label}`}
                className="flex shrink-0 items-center gap-10 whitespace-nowrap"
              >
                <span className="font-serif-editorial text-lg italic tracking-wide text-[var(--ink)] sm:text-xl">
                  {label}
                </span>
                <span
                  aria-hidden="true"
                  className="text-sm font-semibold text-[var(--hero-name-accent)]"
                >
                  ·
                </span>
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
