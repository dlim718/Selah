import { useId } from 'react';

interface SelahLogoProps {
  /** Tailwind sizing/spacing classes, e.g. "w-56 h-auto" */
  className?: string;
  /** Wordmark color. Defaults to the brand navy from the logo. */
  color?: string;
  /** Subtle outer glow behind the wordmark. */
  glow?: boolean;
}

/**
 * The "selah" wordmark — a scalable recreation of the brand logo
 * (lowercase serif, brand navy, soft glow). Used in place of the old
 * icon badge + text title everywhere the logo appears.
 */
export function SelahLogo({
  className,
  color = '#1f2d4d',
  glow = true,
}: SelahLogoProps) {
  const filterId = useId();

  return (
    <svg
      viewBox="0 0 360 140"
      className={className}
      role="img"
      aria-label="selah"
    >
      {glow && (
        <defs>
          <filter
            id={filterId}
            x="-20%"
            y="-30%"
            width="140%"
            height="160%"
          >
            <feGaussianBlur in="SourceAlpha" stdDeviation="5" result="blur" />
            <feColorMatrix
              in="blur"
              type="matrix"
              values="0 0 0 0 0.655  0 0 0 0 0.545  0 0 0 0 0.980  0 0 0 0.22 0"
              result="glow"
            />
            <feMerge>
              <feMergeNode in="glow" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
      )}
      <text
        x="50%"
        y="52%"
        textAnchor="middle"
        dominantBaseline="middle"
        fontFamily="Georgia, 'Times New Roman', 'Cormorant Garamond', serif"
        fontSize="96"
        letterSpacing="16"
        fill={color}
        filter={glow ? `url(#${filterId})` : undefined}
      >
        selah
      </text>
    </svg>
  );
}
