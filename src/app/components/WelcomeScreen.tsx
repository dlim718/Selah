import { SelahLogo } from './SelahLogo';

interface WelcomeScreenProps {
  onContinue: () => void;
}

export function WelcomeScreen({ onContinue }: WelcomeScreenProps) {
  return (
    <div className="relative h-full app-bg flex flex-col items-center justify-center p-8 overflow-hidden">
      {/* Soft purple glow accents */}
      <div className="pointer-events-none absolute -top-24 -left-16 w-72 h-72 rounded-full bg-primary/10 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-28 -right-16 w-80 h-80 rounded-full bg-primary/10 blur-3xl" />

      {/* Logo */}
      <SelahLogo className="w-72 max-w-[80%] h-auto mb-4" />

      {/* Purple accent dots */}
      <div className="flex items-center gap-2 mb-5">
        <span className="w-1.5 h-1.5 rounded-full bg-primary" />
        <span className="w-1.5 h-1.5 rounded-full bg-primary/60" />
        <span className="w-1.5 h-1.5 rounded-full bg-primary/30" />
      </div>

      <p className="text-lg text-primary text-center mb-2 italic">
        "Pause, reflect, and meditate"
      </p>
      <p className="text-sm text-muted-foreground text-center mb-12 max-w-xs">
        Join a community committed to daily devotions and spiritual growth
      </p>

      <button
        onClick={onContinue}
        className="w-full max-w-xs px-6 py-4 bg-primary text-primary-foreground rounded-xl font-medium text-lg active:scale-98 transition-transform shadow-lg shadow-primary/25"
      >
        Get Started
      </button>
    </div>
  );
}
