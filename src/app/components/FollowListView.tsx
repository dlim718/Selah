import { ArrowLeft } from 'lucide-react';
import type { PublicUser } from './UserProfileView';

interface FollowListViewProps {
  title: string;
  users: PublicUser[];
  onBack: () => void;
  onViewProfile: (userId: string) => void;
}

export function FollowListView({ title, users, onBack, onViewProfile }: FollowListViewProps) {
  return (
    <div className="h-full flex flex-col bg-background">
      <header className="bg-card border-b border-border px-4 py-3 flex items-center gap-3 flex-shrink-0 sticky top-0 z-10">
        <button
          onClick={onBack}
          className="text-muted-foreground active:text-foreground transition-colors"
          aria-label="Back"
        >
          <ArrowLeft className="w-6 h-6" />
        </button>
        <h2 className="text-lg text-foreground">{title}</h2>
      </header>

      <div className="flex-1 overflow-y-auto p-4">
        {users.length === 0 ? (
          <div className="bg-card border border-border rounded-lg p-8 text-center text-muted-foreground text-sm">
            No users to show yet.
          </div>
        ) : (
          <div className="space-y-2">
            {users.map((u) => (
              <button
                key={u.id}
                onClick={() => onViewProfile(u.id)}
                className="w-full bg-card border border-border rounded-lg p-3 flex items-center gap-3 active:opacity-80 transition-opacity text-left"
              >
                <div className="w-12 h-12 rounded-full bg-secondary flex items-center justify-center text-secondary-foreground">
                  {u.avatar}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-card-foreground truncate">{u.name}</p>
                  <p className="text-sm text-muted-foreground truncate">
                    @{u.username}
                    {u.city ? ` · ${u.city}` : ''}
                  </p>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
