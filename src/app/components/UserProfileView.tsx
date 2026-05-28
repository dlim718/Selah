import { ArrowLeft, MapPin, Instagram, UserPlus, UserCheck, Lock, BookOpen } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { Devotion } from './DevotionCard';
import { DevotionFeed } from './DevotionFeed';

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
  followers?: string[];
  following?: string[];
}

interface UserProfileViewProps {
  user: PublicUser;
  onBack: () => void;
  onToggleFriend: (userId: string) => void;
  onOpenPost?: (devotionId: string) => void;
  onToggleLike?: (devotionId: string) => void;
  onViewProfile?: (userId: string) => void;
  posts?: Devotion[];
}

export function UserProfileView({
  user,
  onBack,
  onToggleFriend,
  onOpenPost,
  onToggleLike,
  onViewProfile,
  posts = [],
}: UserProfileViewProps) {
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

      {/* Compact Profile Header */}
      <div className="bg-gradient-to-b from-primary/10 to-transparent px-4 pt-6 pb-4">
        <div className="flex items-center gap-4 mb-3">
          {user.photo ? (
            <img
              src={user.photo}
              alt={user.name}
              className="w-20 h-20 rounded-full object-cover border-2 border-card shadow-sm flex-shrink-0"
            />
          ) : (
            <div className="w-20 h-20 rounded-full bg-primary/20 flex items-center justify-center text-2xl font-medium text-primary border-2 border-card shadow-sm flex-shrink-0">
              {user.avatar}
            </div>
          )}

          <div className="flex-1 grid grid-cols-3 gap-1 text-center">
            <div>
              <p className="text-base font-semibold text-foreground leading-tight">{posts.length}</p>
              <p className="text-[10px] uppercase tracking-wide text-muted-foreground mt-0.5">Posts</p>
            </div>
            <div>
              <p className="text-base font-semibold text-foreground leading-tight">{user.followers?.length ?? 0}</p>
              <p className="text-[10px] uppercase tracking-wide text-muted-foreground mt-0.5">Followers</p>
            </div>
            <div>
              <p className="text-base font-semibold text-foreground leading-tight">{user.following?.length ?? 0}</p>
              <p className="text-[10px] uppercase tracking-wide text-muted-foreground mt-0.5">Following</p>
            </div>
          </div>
        </div>

        <div className="mb-2">
          <h2 className="text-base font-semibold text-foreground leading-tight">{user.name}</h2>
          <div className="flex items-center gap-2">
            <p className="text-xs text-muted-foreground">@{user.username}</p>
            {user.isPrivate && (
              <div className="flex items-center gap-0.5 text-[10px] text-muted-foreground">
                <Lock className="w-2.5 h-2.5" />
                <span>Private</span>
              </div>
            )}
          </div>
        </div>

        {user.bio && (
          <p
            className="text-sm text-foreground leading-snug mb-3"
            style={{ whiteSpace: 'pre-wrap' }}
          >
            {user.bio}
          </p>
        )}

        <div className="flex items-center gap-1.5 flex-wrap">
          {user.city && (
            <div className="flex items-center gap-1 text-xs text-muted-foreground bg-card/70 backdrop-blur-sm border border-border rounded-full px-2.5 py-1">
              <MapPin className="w-3 h-3 text-primary" />
              <span className="max-w-[140px] truncate">{user.city}</span>
            </div>
          )}
          {user.instagram && (
            <a
              href={`https://instagram.com/${user.instagram}`}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Instagram @${user.instagram}`}
              onClick={(e) => e.stopPropagation()}
              className="w-7 h-7 rounded-full bg-card/70 backdrop-blur-sm border border-border flex items-center justify-center text-primary active:opacity-70 transition-opacity"
            >
              <Instagram className="w-3.5 h-3.5" />
            </a>
          )}
          <button
            onClick={handleToggleFriend}
            className={`ml-auto flex items-center gap-1 text-xs font-medium rounded-full px-3 py-1 active:opacity-80 transition-opacity ${
              isFriend
                ? 'bg-secondary text-secondary-foreground border border-border'
                : 'bg-primary text-primary-foreground'
            }`}
          >
            {isFriend ? (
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
        </div>

        {user.favoriteVerse && (
          <div className="mt-3 pt-3 border-t border-border/60 flex items-start gap-2">
            <BookOpen className="w-3.5 h-3.5 text-primary flex-shrink-0 mt-0.5" />
            <p className="text-xs italic text-muted-foreground leading-snug">{user.favoriteVerse}</p>
          </div>
        )}
      </div>

      <div className="px-4 py-4 space-y-4">
        <div>
          <h3 className="text-foreground mb-1">Posts</h3>

          {!canViewPosts ? (
            <div className="bg-card border border-border rounded-xl p-8 text-center">
              <Lock className="w-10 h-10 text-muted-foreground mx-auto mb-3" />
              <p className="text-foreground mb-1">This account is private</p>
              <p className="text-sm text-muted-foreground">
                Follow {user.name.split(' ')[0]} to see their posts
              </p>
            </div>
          ) : posts.length === 0 ? (
            <div className="bg-card border border-border rounded-xl p-8 text-center">
              <BookOpen className="w-10 h-10 text-muted-foreground mx-auto mb-3" />
              <p className="text-muted-foreground">No posts yet</p>
            </div>
          ) : (
            <DevotionFeed
              devotions={posts}
              onOpenPost={(id) => onOpenPost?.(id)}
              onViewProfile={onViewProfile}
              onToggleLike={onToggleLike}
            />
          )}
        </div>
      </div>
    </div>
  );
}
