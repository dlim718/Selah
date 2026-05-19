import logoUrl from '../../assets/selah-logo.png';

interface SelahLogoProps {
  /** Tailwind sizing/spacing classes, e.g. "w-56 h-auto" */
  className?: string;
}

/**
 * The "selah" brand logo. Renders the official PNG wordmark; sizing is
 * controlled by the caller via `className`.
 */
export function SelahLogo({ className }: SelahLogoProps) {
  return (
    <img
      src={logoUrl}
      alt="Selah"
      className={`object-contain ${className ?? ''}`}
    />
  );
}
