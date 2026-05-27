import { ArrowLeft, MapPin, Instagram, UserPlus, UserCheck, Lock, BookOpen, Heart, Calendar } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { Devotion } from './DevotionCard';

export interface PublicUser {
  id: string;
  name: string;
  username: string;
  avatar: string;
  photo?: string;
  city: string;
  instagram: string;
  favoriteVerse: string;
  bio: string;
  isPrivate: boolean;
  isFriend: boolean;
  streak: number;
  totalDevotions: number;
  recentDevotions?: Devotion[];
}

interface UserProfileViewProps {
  user: PublicUser;
  onBack: () => void;
  onToggleFriend: (userId: string) => void;
  onOpenPost?: (devotionId: string) => void;
}

export function UserProfileView({ user, onBack, onToggleFriend, onOpenPost }: UserProfileViewProps) {
  const [isFriend, setIsFriend] = useState(user.isFriend);

  const handleToggleFriend = () => {
    setIsFriend(!isFriend);
    onToggleFriend(user.id);
    toast.success(isFriend ? 'Friend removed' : 'Friend request sent!');
  };

  const canViewPosts = !user.isPrivate || isFriend;

  return (
    <div className="h-full flex flex-col bg-background overflow-y-auto">
      {/* Header */}
      <header className="bg-card border-b border-border px-4 py-3 flex items-center gap-3 flex-shrink-0 sticky top-0 z-10">
        <button
          onClick={onBack}
          className="text-muted-foreground active:text-foreground transition-colors"
        >
          <ArrowLeft className="w-6 h-6" />
        </button>
        <div className="flex-1 min-w-0">
          <h2 className="text-lg text-foreground truncate">{user.name}</h2>
          <p className="text-sm text-muted-foreground">@{user.username}</p>
        </div>
      </header>

      {/* Profile Header */}
      <div className="bg-gradient-to-br from-primary/20 to-primary/10 px-4 pt-8 pb-6">
        <div className="flex flex-col items-center">
          {user.photo ? (
            <img
              src={user.photo}
              alt={user.name}
              className="w-24 h-24 rounded-full object-cover mb-3 border-4 border-card"
            />
          ) : (
            <div className="w-24 h-24 rounded-full bg-primary/20 flex items-center justify-center text-3xl text-primary mb-3 border-4 border-card">
              {user.avatar}
            </div>
          )}
          <h2 className="text-xl text-foreground mb-1">{user.name}</h2>
          <p className="text-sm text-muted-foreground mb-1">@{user.username}</p>

          {user.isPrivate && (
            <div className="flex items-center gap-1 text-xs text-muted-foreground mb-2">
              <Lock className="w-3 h-3" />
              <span>Private Account</span>
            </div>
          )}

          {user.bio && (
            <p className="text-sm text-foreground text-center max-w-xs mb-2 mt-2">
              {user.bio}
            </p>
          )}

          <div className="flex flex-wrap justify-center gap-3 mb-4 mt-2">
            {user.city && (
              <div className="flex items-center gap-1 text-sm text-muted-foreground">
                <MapPin className="w-4 h-4" />
                <span>{user.city}</span>
              </div>
            )}
            {user.instagram && (
              <a
                href={`https://instagram.com/${user.instagram}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1 text-sm text-primary"
                onClick={(e) => e.stopPropagation()}
              >
                <Instagram className="w-4 h-4" />
                <span>@{user.instagram}</span>
              </a>
            )}
          </div>

          {user.favoriteVerse && (
            <div className="bg-card/50 rounded-lg p-3 mb-4 max-w-xs">
              <p className="text-xs text-muted-foreground mb-1">FAVORITE VERSE</p>
              <p className="text-sm text-foreground font-medium">{user.favoriteVerse}</p>
            </div>
          )}

          <button
            onClick={handleToggleFriend}
            className={`flex items-center gap-2 px-6 py-2 rounded-lg transition-colors ${
              isFriend
                ? 'bg-secondary text-foreground border border-border'
                : 'bg-primary text-primary-foreground'
            }`}
          >
            {isFriend ? (
              <>
                <UserCheck className="w-4 h-4" />
                Friends
              </>
            ) : (
              <>
                <UserPlus className="w-4 h-4" />
                Add Friend
              </>
            )}
          </button>
        </div>
      </div>

      <div className="px-4 py-6 space-y-4">
        {/* Stats */}
        <div className="grid grid-cols-2 gap-3">
          <div className="bg-card border border-border rounded-lg p-4 text-center">
            <BookOpen className="w-5 h-5 text-primary mx-auto mb-2" />
            <p className="text-2xl font-medium text-foreground mb-1">{user.totalDevotions}</p>
            <p className="text-xs text-muted-foreground">Devotions</p>
          </div>
          <div className="bg-card border border-border rounded-lg p-4 text-center">
            <Calendar className="w-5 h-5 text-primary mx-auto mb-2" />
            <p className="text-2xl font-medium text-foreground mb-1">{user.streak}</p>
            <p className="text-xs text-muted-foreground">Day Streak</p>
          </div>
        </div>

        {/* Recent Posts */}
        <div>
          <h3 className="text-foreground mb-3">Recent Posts</h3>

          {!canViewPosts ? (
            <div className="bg-card border border-border rounded-lg p-8 text-center">
              <Lock className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
              <p className="text-foreground mb-1">This account is private</p>
              <p className="text-sm text-muted-foreground">
                Add {user.name.split(' ')[0]} as a friend to see their posts
              </p>
            </div>
          ) : user.recentDevotions && user.recentDevotions.length > 0 ? (
            <div className="space-y-3">
              {user.recentDevotions.slice(0, 3).map((devotion) => (
                <div
                  key={devotion.id}
                  onClick={() => onOpenPost?.(devotion.id)}
                  className="bg-card border border-border rounded-lg p-4 cursor-pointer active:opacity-80 transition-opacity"
                >
                  <div className="mb-2 p-2 bg-secondary/50 rounded-md border-l-4 border-primary">
                    <p className="text-sm font-medium text-primary">{devotion.scripture}</p>
                  </div>
                  <p className="text-sm text-card-foreground line-clamp-2 mb-2">
                    {devotion.reflection}
                  </p>
                  <div className="flex items-center gap-4 text-muted-foreground text-xs">
                    <div className="flex items-center gap-1">
                      <Heart className="w-3.5 h-3.5" />
                      <span>{devotion.likes}</span>
                    </div>
                    <span>{devotion.timestamp}</span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-card border border-border rounded-lg p-8 text-center">
              <BookOpen className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
              <p className="text-muted-foreground">No posts yet</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
