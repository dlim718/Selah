import { ArrowLeft, UserPlus, UserCheck, Users } from 'lucide-react';
import { useState } from 'react';
import type { PublicUser } from './UserProfileView';

interface FollowListViewProps {
  initialTab: 'followers' | 'following';
  followers: PublicUser[];
  following: PublicUser[];
  currentUid: string;
  currentFollowing: string[];
  onBack: () => void;
  onViewProfile: (userId: string) => void;
  onToggleFollow: (userId: string) => void;
}

export function FollowListView({
  initialTab,
  followers,
  following,
  currentUid,
  currentFollowing,
  onBack,
  onViewProfile,
  onToggleFollow,
}: FollowListViewProps) {
  const [tab, setTab] = useState<'followers' | 'following'>(initialTab);
  const list = tab === 'followers' ? followers : following;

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
        <h2 className="text-lg text-foreground">Connections</h2>
      </header>

      {/* Tabs */}
      <div className="bg-card border-b border-border flex">
        {(['followers', 'following'] as const).map((t) => {
          const active = tab === t;
          const count = t === 'followers' ? followers.length : following.length;
          return (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`flex-1 py-3 text-sm font-medium transition-colors border-b-2 ${
                active
                  ? 'border-primary text-foreground'
                  : 'border-transparent text-muted-foreground active:text-foreground'
              }`}
            >
              <span className="capitalize">{t}</span>
              <span className={`ml-1.5 text-xs ${active ? 'text-primary' : 'text-muted-foreground'}`}>
                {count}
              </span>
            </button>
          );
        })}
      </div>

      <div className="flex-1 overflow-y-auto p-3">
        {list.length === 0 ? (
          <div className="bg-card border border-border rounded-xl p-8 text-center">
            <Users className="w-10 h-10 text-muted-foreground mx-auto mb-3" />
            <p className="text-foreground mb-1">
              {tab === 'followers' ? 'No followers yet' : 'Not following anyone'}
            </p>
            <p className="text-sm text-muted-foreground">
              {tab === 'followers'
                ? 'Share your devotions to grow your community.'
                : 'Find people in the community tab.'}
            </p>
          </div>
        ) : (
          <div className="space-y-2">
            {list.map((u) => {
              const isSelf = u.id === currentUid;
              const isFollowing = currentFollowing.includes(u.id);
              return (
                <div
                  key={u.id}
                  className="bg-card border border-border rounded-xl p-3 flex items-center gap-3"
                >
                  <button
                    type="button"
                    onClick={() => onViewProfile(u.id)}
                    className="flex items-center gap-3 flex-1 min-w-0 text-left active:opacity-70 transition-opacity"
                  >
                    {u.photo ? (
                      <img
                        src={u.photo}
                        alt={u.name}
                        className="w-12 h-12 rounded-full object-cover flex-shrink-0 border border-border"
                      />
                    ) : (
                      <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center text-sm font-medium text-primary flex-shrink-0 border border-border">
                        {u.avatar}
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-card-foreground truncate text-sm">{u.name}</p>
                      <p className="text-xs text-muted-foreground truncate">
                        @{u.username}
                        {u.city ? ` · ${u.city}` : ''}
                      </p>
                    </div>
                  </button>

                  {!isSelf && (
                    <button
                      type="button"
                      onClick={() => onToggleFollow(u.id)}
                      className={`flex items-center gap-1 text-xs font-medium rounded-full px-3 py-1.5 transition-colors flex-shrink-0 ${
                        isFollowing
                          ? 'bg-secondary text-secondary-foreground border border-border active:opacity-80'
                          : 'bg-primary text-primary-foreground active:opacity-80'
                      }`}
                    >
                      {isFollowing ? (
                        <>
                          <UserCheck className="w-3 h-3" />
                          Following
                        </>
                      ) : (
                        <>
                          <UserPlus className="w-3 h-3" />
                          Follow
                        </>
                      )}
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
