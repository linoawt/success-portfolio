interface IconProps {
  className?: string;
}

/**
 * Custom geometric brand monogram blending architectural A + E strokes
 * inside a precision cornered frame for the top navigation logo.
 */
export function AzibapuLogoMark({ className = 'h-8 w-8' }: IconProps) {
  return (
    <svg
      viewBox="0 0 36 36"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <rect
        x="1.5"
        y="1.5"
        width="33"
        height="33"
        rx="8"
        fill="var(--cta-bg)"
      />
      {/* Architectural inner corner guides */}
      <path
        d="M6.5 11.5V6.5H11.5M24.5 6.5H29.5V11.5M29.5 24.5V29.5H24.5M11.5 29.5H6.5V24.5"
        stroke="var(--cta-fg)"
        strokeOpacity="0.28"
        strokeWidth="1.25"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Stylized A-peak */}
      <path
        d="M9.5 24.5L15.25 11L21 24.5"
        stroke="var(--cta-fg)"
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Shared cross-bar + accent E dot/node */}
      <path
        d="M11.8 19.5H18.7"
        stroke="var(--hero-name-accent)"
        strokeWidth="2.1"
        strokeLinecap="round"
      />
      {/* Minimal E wing on the right */}
      <path
        d="M22.5 11.5H26.5M22.5 18H25.75M22.5 24.5H26.5"
        stroke="var(--cta-fg)"
        strokeWidth="2.1"
        strokeLinecap="round"
      />
    </svg>
  );
}

/**
 * Geometric studio mark representing Lino Studios' structural grid philosophy.
 */
export function LinoStudioVectorIcon({ className = 'h-7 w-7' }: IconProps) {
  return (
    <svg viewBox="0 0 32 32" fill="none" aria-hidden="true" className={className}>
      <rect
        x="3"
        y="3"
        width="17"
        height="17"
        rx="3"
        stroke="currentColor"
        strokeWidth="1.75"
      />
      <rect
        x="12"
        y="12"
        width="17"
        height="17"
        rx="3"
        fill="var(--hero-name-accent)"
        fillOpacity="0.22"
        stroke="currentColor"
        strokeWidth="1.75"
      />
      <circle cx="16" cy="16" r="2.2" fill="currentColor" />
    </svg>
  );
}

/**
 * Unique vector emblem for Software Development — layered modular planes & code brackets.
 */
export function SoftwareVectorIcon({ className = 'h-7 w-7' }: IconProps) {
  return (
    <svg viewBox="0 0 32 32" fill="none" aria-hidden="true" className={className}>
      <rect
        x="2.5"
        y="4.5"
        width="27"
        height="23"
        rx="4"
        fill="currentColor"
        fillOpacity="0.08"
        stroke="currentColor"
        strokeWidth="1.6"
      />
      <path
        d="M2.5 10.5H29.5"
        stroke="currentColor"
        strokeOpacity="0.35"
        strokeWidth="1.4"
      />
      <circle cx="6.5" cy="7.5" r="1.1" fill="currentColor" />
      <circle cx="10.2" cy="7.5" r="1.1" fill="currentColor" fillOpacity="0.6" />
      <path
        d="M11.5 15.5L8 19L11.5 22.5"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M20.5 15.5L24 19L20.5 22.5"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M17.6 14.5L14.4 23.5"
        stroke="var(--hero-name-accent)"
        strokeWidth="1.9"
        strokeLinecap="round"
      />
    </svg>
  );
}

/**
 * Unique vector emblem for Cybersecurity — faceted zero-trust shield & prism lock.
 */
export function SecurityVectorIcon({ className = 'h-7 w-7' }: IconProps) {
  return (
    <svg viewBox="0 0 32 32" fill="none" aria-hidden="true" className={className}>
      <path
        d="M16 2.8L27 7V15.4C27 22.2 22.3 27.3 16 29.4C9.7 27.3 5 22.2 5 15.4V7L16 2.8Z"
        fill="currentColor"
        fillOpacity="0.08"
        stroke="currentColor"
        strokeWidth="1.65"
        strokeLinejoin="round"
      />
      <path
        d="M16 7.4L22.5 9.9V15.2C22.5 19.4 19.7 22.8 16 24.3C12.3 22.8 9.5 19.4 9.5 15.2V9.9L16 7.4Z"
        stroke="currentColor"
        strokeOpacity="0.38"
        strokeWidth="1.25"
        strokeLinejoin="round"
      />
      <path
        d="M16 11.8L20 15.8L16 19.8L12 15.8L16 11.8Z"
        fill="var(--hero-name-accent)"
        fillOpacity="0.28"
        stroke="var(--hero-name-accent)"
        strokeWidth="1.65"
        strokeLinejoin="round"
      />
      <circle cx="16" cy="15.8" r="1.4" fill="currentColor" />
    </svg>
  );
}

/**
 * Unique vector emblem for Graphic Design — architectural bezier pen nib & guide arc.
 */
export function DesignVectorIcon({ className = 'h-7 w-7' }: IconProps) {
  return (
    <svg viewBox="0 0 32 32" fill="none" aria-hidden="true" className={className}>
      <path
        d="M6 25.5C9.5 14 22.5 14 26 25.5"
        stroke="var(--hero-name-accent)"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeDasharray="2.5 2.5"
      />
      <path
        d="M16 4.5L23.2 14.2L19.4 22.5H12.6L8.8 14.2L16 4.5Z"
        fill="currentColor"
        fillOpacity="0.08"
        stroke="currentColor"
        strokeWidth="1.65"
        strokeLinejoin="round"
      />
      <path
        d="M16 4.5V14.2"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <circle
        cx="16"
        cy="15.4"
        r="2.1"
        fill="var(--hero-name-accent)"
        fillOpacity="0.3"
        stroke="currentColor"
        strokeWidth="1.4"
      />
      <rect
        x="11"
        y="22.5"
        width="10"
        height="4.2"
        rx="1.2"
        stroke="currentColor"
        strokeWidth="1.6"
      />
    </svg>
  );
}

/**
 * Unique vector emblem for Digital Illustration — celestial arc, moon crest & compass ring.
 */
export function IllustrationVectorIcon({ className = 'h-7 w-7' }: IconProps) {
  return (
    <svg viewBox="0 0 32 32" fill="none" aria-hidden="true" className={className}>
      <circle
        cx="16"
        cy="16"
        r="12.2"
        fill="currentColor"
        fillOpacity="0.08"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <ellipse
        cx="16"
        cy="16"
        rx="12.2"
        ry="5.2"
        transform="rotate(-28 16 16)"
        stroke="currentColor"
        strokeOpacity="0.45"
        strokeWidth="1.35"
      />
      <path
        d="M18.2 9.4A6.7 6.7 0 1 0 21.8 20.4A5.1 5.1 0 1 1 18.2 9.4Z"
        fill="var(--hero-name-accent)"
        fillOpacity="0.32"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <circle cx="22.5" cy="10.2" r="1.8" fill="var(--hero-name-accent)" />
    </svg>
  );
}
