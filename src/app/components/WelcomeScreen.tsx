import { BookOpen, Users, Calendar, ArrowRight } from 'lucide-react';
import { SelahLogo } from './SelahLogo';

interface WelcomeScreenProps {
  onContinue: () => void;
}

export function WelcomeScreen({ onContinue }: WelcomeScreenProps) {
  return (
    <div className="relative h-full bg-white flex flex-col p-6 overflow-hidden">
      {/* Soft purple haze along the top and bottom edges; middle stays pure white */}
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-40 z-0"
        style={{
          background:
            'linear-gradient(180deg, rgba(124,58,237,0.16) 0%, rgba(124,58,237,0.06) 50%, rgba(255,255,255,0) 100%)',
        }}
      />
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 h-40 z-0"
        style={{
          background:
            'linear-gradient(0deg, rgba(124,58,237,0.16) 0%, rgba(124,58,237,0.06) 50%, rgba(255,255,255,0) 100%)',
        }}
      />

      {/* Hero area */}
      <div className="flex-1 flex flex-col items-center justify-center text-center relative z-10">
        {/* Logo — centered on pure white so the PNG blends seamlessly */}
        <div className="flex items-center justify-center mb-8 w-full">
          <SelahLogo className="w-64 max-w-[75%] h-auto" />
        </div>

        {/* Tagline */}
        <h1 className="text-3xl text-foreground font-light tracking-wide mb-2">
          Pause. Reflect.{' '}
          <span className="text-primary font-medium">Grow.</span>
        </h1>
        <p className="text-sm text-muted-foreground max-w-xs mx-auto leading-relaxed mb-8">
          Your daily companion for devotions, reflections, and faithful community.
        </p>

        {/* Feature pills */}
        <div className="flex items-center gap-2 flex-wrap justify-center">
          {[
            { icon: BookOpen, label: 'Devotions' },
            { icon: Users, label: 'Community' },
            { icon: Calendar, label: 'Events' },
          ].map(({ icon: Icon, label }) => (
            <div
              key={label}
              className="flex items-center gap-1.5 bg-white border border-border rounded-full px-3 py-1.5 shadow-sm"
            >
              <Icon className="w-3.5 h-3.5 text-primary" />
              <span className="text-xs font-medium text-card-foreground">{label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Bottom CTA */}
      <div className="relative z-10 space-y-3 flex-shrink-0">
        <button
          onClick={onContinue}
          className="group w-full px-6 py-4 bg-primary text-primary-foreground rounded-2xl font-medium flex items-center justify-center gap-2 active:scale-[0.98] transition-transform shadow-lg shadow-primary/30"
        >
          Get Started
          <ArrowRight className="w-5 h-5 transition-transform group-active:translate-x-0.5" />
        </button>
        <p className="text-center text-[11px] italic text-muted-foreground">
          "Be still, and know that I am God" · Psalm 46:10
        </p>
      </div>
    </div>
  );
}
