import { Settings, Award, BookOpen, Heart, Calendar, MapPin, Instagram, Flame } from 'lucide-react';
import { UserProfile } from './EditProfile';

interface ProfileTabProps {
  profile: UserProfile;
  onEditProfile: () => void;
}

export function ProfileTab({ profile, onEditProfile }: ProfileTabProps) {
  const social = { followers: 248, following: 186 };

  const stats = [
    { label: 'Total Devotions', value: 42, icon: BookOpen },
    { label: 'Current Streak', value: 7, icon: Flame },
    { label: 'Days Active', value: 89, icon: Calendar },
    { label: 'Achievements', value: 7, icon: Award },
  ];

  const recentDevotions = [
    {
      scripture: 'Philippians 4:13',
      date: 'Today',
      likes: 12,
    },
    {
      scripture: 'Psalm 23:1-6',
      date: 'Yesterday',
      likes: 18,
    },
    {
      scripture: 'Romans 8:28',
      date: '2 days ago',
      likes: 24,
    },
  ];

  return (
    <div className="space-y-4">
      {/* Profile Header */}
      <div className="bg-gradient-to-br from-primary/20 to-primary/10 px-4 pt-8 pb-6">
        <div className="flex flex-col items-center">
          <div className="w-24 h-24 rounded-full bg-primary/20 flex items-center justify-center text-3xl text-primary mb-3 border-4 border-card">
            {profile.avatar}
          </div>
          <h2 className="text-xl text-foreground mb-1">{profile.name}</h2>
          <p className="text-sm text-muted-foreground">@{profile.username}</p>

          {profile.bio && (
            <p className="text-sm text-foreground text-center max-w-xs mt-2">
              {profile.bio}
            </p>
          )}

          {/* Followers / Following */}
          <div className="flex items-stretch gap-8 mt-4 mb-5">
            <div className="text-center">
              <p className="text-lg font-medium text-foreground">{social.followers}</p>
              <p className="text-xs text-muted-foreground">Followers</p>
            </div>
            <div className="w-px bg-border" />
            <div className="text-center">
              <p className="text-lg font-medium text-foreground">{social.following}</p>
              <p className="text-xs text-muted-foreground">Following</p>
            </div>
          </div>

          {/* Consolidated details */}
          <div className="w-full max-w-xs bg-card/60 backdrop-blur-sm rounded-xl border border-border p-4 space-y-3">
            {(profile.city || profile.instagram) && (
              <div className="space-y-2">
                {profile.city && (
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <MapPin className="w-4 h-4 text-primary flex-shrink-0" />
                    <span className="truncate">{profile.city}</span>
                  </div>
                )}
                {profile.instagram && (
                  <a
                    href={`https://instagram.com/${profile.instagram}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 text-sm text-primary"
                  >
                    <Instagram className="w-4 h-4 flex-shrink-0" />
                    <span className="truncate">@{profile.instagram}</span>
                  </a>
                )}
              </div>
            )}

            {profile.favoriteVerse && (
              <div
                className={
                  profile.city || profile.instagram
                    ? 'pt-3 border-t border-border'
                    : ''
                }
              >
                <p className="text-[10px] uppercase tracking-wide text-muted-foreground mb-1">
                  Favorite Verse
                </p>
                <p className="text-sm text-foreground font-medium">
                  {profile.favoriteVerse}
                </p>
              </div>
            )}

            <button
              onClick={onEditProfile}
              className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-secondary text-secondary-foreground rounded-lg active:opacity-80 transition-opacity"
            >
              <Settings className="w-4 h-4" />
              Edit Profile
            </button>
          </div>
        </div>
      </div>

      <div className="px-4 space-y-4">
        {/* Stats Grid */}
        <div className="grid grid-cols-2 gap-3">
          {stats.map((stat, i) => {
            const Icon = stat.icon;
            return (
              <div
                key={i}
                className="bg-card border border-border rounded-lg p-4 text-center"
              >
                <Icon className="w-5 h-5 text-primary mx-auto mb-2" />
                <p className="text-2xl font-medium text-foreground mb-1">{stat.value}</p>
                <p className="text-xs text-muted-foreground">{stat.label}</p>
              </div>
            );
          })}
        </div>

        {/* Weekly Progress */}
        <div className="bg-card border border-border rounded-lg p-4">
          <h3 className="text-foreground mb-3">This Week</h3>
          <div className="flex gap-2 mb-2">
            {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((day, i) => (
              <div key={i} className="flex-1 text-center">
                <div
                  className={`h-12 rounded-md mb-1 ${
                    i < 5 ? 'bg-primary' : 'bg-muted'
                  }`}
                />
                <p className="text-xs text-muted-foreground">{day}</p>
              </div>
            ))}
          </div>
          <p className="text-sm text-muted-foreground text-center mt-3">
            5 of 7 days completed
          </p>
        </div>

        {/* Recent Devotions */}
        <div className="bg-card border border-border rounded-lg p-4">
          <h3 className="text-foreground mb-3">Recent Devotions</h3>
          <div className="space-y-3">
            {recentDevotions.map((devotion, i) => (
              <div
                key={i}
                className="flex items-center justify-between py-2 border-b border-border last:border-0"
              >
                <div>
                  <p className="text-sm text-foreground">{devotion.scripture}</p>
                  <p className="text-xs text-muted-foreground">{devotion.date}</p>
                </div>
                <div className="flex items-center gap-1 text-muted-foreground">
                  <Heart className="w-4 h-4" />
                  <span className="text-sm">{devotion.likes}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Achievements */}
        <div className="bg-card border border-border rounded-lg p-4">
          <h3 className="text-foreground mb-3">Achievements</h3>
          <div className="grid grid-cols-4 gap-3">
            {[
              { emoji: '🔥', label: '7 Day' },
              { emoji: '📖', label: 'Scholar' },
              { emoji: '💪', label: 'Faithful' },
              { emoji: '⭐', label: 'Popular' },
            ].map((achievement, i) => (
              <div
                key={i}
                className="flex flex-col items-center p-3 bg-primary/10 rounded-lg"
              >
                <span className="text-2xl mb-1">{achievement.emoji}</span>
                <p className="text-xs text-muted-foreground text-center">
                  {achievement.label}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
