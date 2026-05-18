import { BookOpen } from 'lucide-react';

interface WelcomeScreenProps {
  onContinue: () => void;
}

export function WelcomeScreen({ onContinue }: WelcomeScreenProps) {
  return (
    <div className="h-full bg-gradient-to-br from-primary/20 to-primary/5 flex flex-col items-center justify-center p-8">
      <div className="w-24 h-24 bg-primary rounded-3xl flex items-center justify-center mb-6 shadow-xl">
        <BookOpen className="w-14 h-14 text-primary-foreground" />
      </div>

      <h1 className="text-4xl font-medium text-foreground mb-3">Selah</h1>
      <p className="text-lg text-muted-foreground text-center mb-2 italic">
        "Pause, reflect, and meditate"
      </p>
      <p className="text-sm text-muted-foreground text-center mb-12 max-w-xs">
        Join a community committed to daily devotions and spiritual growth
      </p>

      <button
        onClick={onContinue}
        className="w-full max-w-xs px-6 py-4 bg-primary text-primary-foreground rounded-xl font-medium text-lg active:scale-98 transition-transform"
      >
        Get Started
      </button>
    </div>
  );
}
