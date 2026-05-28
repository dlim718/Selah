import { Heart, MessageCircle, BookOpen, Pencil, Trash2, MapPin, Link2 } from 'lucide-react';
import { useState } from 'react';
import { getLogType, LogType } from './logTypes';
import { PhotoLightbox } from './PhotoLightbox';
import { useBibleReader } from './BibleReader';

/**
 * Format an ISO date (yyyy-mm-dd) as "May 18, 2026".
 * Parses the parts manually so the day doesn't shift across time zones.
 */
export function formatPostDate(iso?: string): string | null {
  if (!iso) return null;
  const [y, m, d] = iso.split('-').map(Number);
  if (!y || !m || !d) return null;
  return new Date(y, m - 1, d).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export interface Devotion {
  id: string;
  authorId?: string;
  author: string;
  authorAvatar: string;
  authorPhoto?: string;
  scripture: string;
  reflection: string;
  /** ISO date (yyyy-mm-dd) the log is for. */
  date?: string;
  timestamp: string;
  likes: number;
  comments: number;
  isLiked?: boolean;
  logType?: LogType;
  location?: string;
  resources?: string;
  taggedFriends?: { id: string; name: string }[];
  photos?: string[];
}

interface DevotionCardProps {
  devotion: Devotion;
  onOpenPost: (devotionId: string) => void;
  /** Name of the signed-in user; enables edit/delete on their own posts. */
  currentUserName?: string;
  onDelete?: (devotionId: string) => void;
  onEdit?: (devotionId: string) => void;
  onViewProfile?: (userId: string) => void;
  onToggleLike?: (devotionId: string) => void;
}

export function DevotionCard({
  devotion,
  onOpenPost,
  currentUserName,
  onDelete,
  onEdit,
  onViewProfile,
  onToggleLike,
}: DevotionCardProps) {
  const isLiked = devotion.isLiked || false;
  const likes = devotion.likes;
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const isAuthor = !!currentUserName && devotion.author === currentUserName;
  const canDelete = !!onDelete && isAuthor;
  const canEdit = !!onEdit && isAuthor;
  const { openScripture } = useBibleReader();

  const logType = getLogType(devotion.logType);
  const LogTypeIcon = logType.icon;

  const handleLike = () => {
    onToggleLike?.(devotion.id);
  };

  return (
    <div
      onClick={() => onOpenPost(devotion.id)}
      className="py-4 cursor-pointer active:opacity-60 transition-opacity"
    >
      <div className="flex items-center gap-3 mb-2.5">
        {devotion.authorId && onViewProfile ? (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onViewProfile(devotion.authorId!);
            }}
            aria-label={`View ${devotion.author}'s profile`}
            className="flex-shrink-0 active:opacity-70 transition-opacity"
          >
            {devotion.authorPhoto ? (
              <img
                src={devotion.authorPhoto}
                alt={devotion.author}
                className="w-9 h-9 rounded-full object-cover ring-1 ring-primary/25"
              />
            ) : (
              <div className="w-9 h-9 rounded-full bg-primary/10 ring-1 ring-primary/25 flex items-center justify-center text-sm font-medium text-primary">
                {devotion.authorAvatar}
              </div>
            )}
          </button>
        ) : devotion.authorPhoto ? (
          <img
            src={devotion.authorPhoto}
            alt={devotion.author}
            className="w-9 h-9 rounded-full object-cover ring-1 ring-primary/25 flex-shrink-0"
          />
        ) : (
          <div className="w-9 h-9 rounded-full bg-primary/10 ring-1 ring-primary/25 flex items-center justify-center text-sm font-medium text-primary flex-shrink-0">
            {devotion.authorAvatar}
          </div>
        )}
        <div className="flex-1 min-w-0">
          {devotion.authorId && onViewProfile ? (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onViewProfile(devotion.authorId!);
              }}
              className="font-medium text-foreground text-sm truncate text-left active:opacity-70 transition-opacity max-w-full"
            >
              {devotion.author}
            </button>
          ) : (
            <p className="font-medium text-foreground text-sm truncate">{devotion.author}</p>
          )}
          <p className="text-xs text-muted-foreground">
            {formatPostDate(devotion.date)
              ? `${formatPostDate(devotion.date)} · ${devotion.timestamp}`
              : devotion.timestamp}
          </p>
        </div>
        {canEdit && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              onEdit!(devotion.id);
            }}
            aria-label="Edit devotion"
            className="flex-shrink-0 p-1.5 rounded-lg text-muted-foreground active:text-foreground transition-colors"
          >
            <Pencil className="w-4 h-4" />
          </button>
        )}
        {canDelete && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              if (window.confirm('Delete this devotion? This cannot be undone.')) {
                onDelete!(devotion.id);
              }
            }}
            aria-label="Delete devotion"
            className="flex-shrink-0 p-1.5 -mr-1.5 rounded-lg text-muted-foreground active:text-destructive transition-colors"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        )}
      </div>

      <div className="mb-2">
        <span
          className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium"
          style={{ color: logType.color, backgroundColor: `${logType.color}1f` }}
        >
          <LogTypeIcon className="w-3 h-3" />
          {logType.label}
        </span>
      </div>

      {devotion.scripture && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            openScripture(devotion.scripture);
          }}
          className="w-full text-left bg-primary/5 border-l-2 border-primary/50 rounded-r-md px-3 py-2 mb-3 active:bg-primary/10 transition-colors"
          aria-label={`Read ${devotion.scripture} in the Bible`}
        >
          <div className="flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-primary flex-shrink-0" />
            <p className="text-base font-semibold text-primary truncate">{devotion.scripture}</p>
          </div>
        </button>
      )}

      {devotion.taggedFriends && devotion.taggedFriends.length > 0 && (
        <p className="text-xs text-muted-foreground leading-snug mb-2">
          with{' '}
          {devotion.taggedFriends.map((f, i) => (
            <span key={f.id}>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onViewProfile?.(f.id);
                }}
                className="text-primary font-medium active:opacity-70 transition-opacity"
              >
                {f.name}
              </button>
              {i < devotion.taggedFriends!.length - 1 && (
                <span>{i === devotion.taggedFriends!.length - 2 ? (devotion.taggedFriends!.length > 2 ? ', and ' : ' and ') : ', '}</span>
              )}
            </span>
          ))}
        </p>
      )}

      {devotion.location && (
        <div className="inline-flex items-center gap-1 text-xs text-muted-foreground bg-secondary/50 rounded-full px-2.5 py-1 mb-3">
          <MapPin className="w-3 h-3 text-primary" />
          <span className="max-w-[200px] truncate">{devotion.location}</span>
        </div>
      )}

      <p className="text-sm text-foreground/90 leading-relaxed mb-3 line-clamp-3">
        <span className="font-semibold text-foreground">Notes: </span>
        {devotion.reflection}
      </p>

      {devotion.resources && (
        <div className="flex items-start gap-1.5 mb-3 text-xs text-muted-foreground">
          <Link2 className="w-3.5 h-3.5 text-primary flex-shrink-0 mt-0.5" />
          <span className="min-w-0">
            <span className="text-foreground font-medium">Resources: </span>
            {devotion.resources}
          </span>
        </div>
      )}

      {devotion.photos && devotion.photos.length > 0 && (
        <div className="flex gap-1.5 mb-3 flex-wrap">
          {devotion.photos.map((src, i) => (
            <button
              key={i}
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setLightboxIndex(i);
              }}
              aria-label={`View photo ${i + 1}`}
              className="w-20 h-20 rounded-lg overflow-hidden border border-border active:opacity-80 transition-opacity"
            >
              <img
                src={src}
                alt={`Attachment ${i + 1}`}
                className="w-full h-full object-cover"
              />
            </button>
          ))}
        </div>
      )}

      {lightboxIndex !== null && devotion.photos && (
        <PhotoLightbox
          photos={devotion.photos}
          initialIndex={lightboxIndex}
          onClose={() => setLightboxIndex(null)}
        />
      )}

      <div className="flex items-center gap-1">
        <button
          onClick={(e) => {
            e.stopPropagation();
            handleLike();
          }}
          className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-sm transition-colors ${
            isLiked ? 'text-destructive' : 'text-muted-foreground active:text-foreground'
          }`}
        >
          <Heart className={`w-5 h-5 ${isLiked ? 'fill-current' : ''}`} />
          <span>{likes}</span>
        </button>
        <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-sm text-muted-foreground">
          <MessageCircle className="w-5 h-5" />
          <span>{devotion.comments}</span>
        </div>
      </div>
    </div>
  );
}
