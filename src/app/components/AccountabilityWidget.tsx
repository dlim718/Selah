import { Flame, Users, Calendar } from 'lucide-react';

export function AccountabilityWidget() {
  const currentStreak = 7;
  const longestStreak = 21;
  const friends = 12;

  return (
    <div className="bg-card border border-border rounded-lg p-5 shadow-sm">
      <h3 className="mb-4 text-card-foreground">Your Journey</h3>

      <div className="space-y-4">
        <div className="flex items-center gap-4 p-3 bg-secondary/30 rounded-md">
          <div className="w-12 h-12 rounded-full bg-destructive/20 flex items-center justify-center">
            <Flame className="w-6 h-6 text-destructive" />
          </div>
          <div className="flex-1">
            <p className="text-sm text-muted-foreground">Current Streak</p>
            <p className="text-xl font-medium text-card-foreground">{currentStreak} days</p>
          </div>
        </div>

        <div className="flex items-center gap-4 p-3 bg-secondary/30 rounded-md">
          <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center">
            <Calendar className="w-6 h-6 text-primary" />
          </div>
          <div className="flex-1">
            <p className="text-sm text-muted-foreground">Longest Streak</p>
            <p className="text-xl font-medium text-card-foreground">{longestStreak} days</p>
          </div>
        </div>

        <div className="flex items-center gap-4 p-3 bg-secondary/30 rounded-md">
          <div className="w-12 h-12 rounded-full bg-accent flex items-center justify-center">
            <Users className="w-6 h-6 text-accent-foreground" />
          </div>
          <div className="flex-1">
            <p className="text-sm text-muted-foreground">Prayer Partners</p>
            <p className="text-xl font-medium text-card-foreground">{friends}</p>
          </div>
        </div>
      </div>

      <div className="mt-5 pt-4 border-t border-border">
        <p className="text-sm text-muted-foreground mb-3">This Week's Progress</p>
        <div className="flex gap-1">
          {[true, true, true, true, true, true, true].map((completed, i) => (
            <div
              key={i}
              className={`flex-1 h-2 rounded-full ${
                completed ? 'bg-primary' : 'bg-muted'
              }`}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
