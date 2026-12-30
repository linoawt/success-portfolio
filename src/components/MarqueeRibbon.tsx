import { MARQUEE_ITEMS } from '../data/portfolioData';

export function MarqueeRibbon() {
  // Duplicate identically so translate3d(-50%, 0, 0) creates a seamless infinite edge-to-edge loop
  const trackHalf = [...MARQUEE_ITEMS, ...MARQUEE_ITEMS];

  return (
    <div
      aria-label="Core disciplines marquee"
      className="marquee-container border-y border-[var(--border)] bg-[var(--surface)] py-4.5 backdrop-blur-sm select-none"
    >
      <div className="marquee-track items-center">
        {[0, 1].map((halfIndex) => (
          <div
            key={halfIndex}
            aria-hidden={halfIndex === 1}
            className="flex shrink-0 items-center gap-12 pr-12"
          >
            {trackHalf.map((label, idx) => (
              <div
                key={`${halfIndex}-${label}-${idx}`}
                className="flex shrink-0 items-center gap-12 whitespace-nowrap"
              >
                <span className="font-serif-editorial text-lg italic tracking-wide text-[var(--ink)] sm:text-xl">
                  {label}
                </span>
                <span
                  aria-hidden="true"
                  className="text-sm font-semibold text-[var(--accent)]"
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
