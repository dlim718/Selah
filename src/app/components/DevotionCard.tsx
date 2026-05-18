import { Heart, MessageCircle, BookOpen } from 'lucide-react';
import { useState } from 'react';

export interface Devotion {
  id: string;
  author: string;
  authorAvatar: string;
  scripture: string;
  reflection: string;
  timestamp: string;
  likes: number;
  comments: number;
  isLiked?: boolean;
}

interface DevotionCardProps {
  devotion: Devotion;
  onOpenPost: (devotionId: string) => void;
}

export function DevotionCard({ devotion, onOpenPost }: DevotionCardProps) {
  const [isLiked, setIsLiked] = useState(devotion.isLiked || false);
  const [likes, setLikes] = useState(devotion.likes);

  const handleLike = () => {
    if (isLiked) {
      setLikes(likes - 1);
    } else {
      setLikes(likes + 1);
    }
    setIsLiked(!isLiked);
  };

  return (
    <div
      onClick={() => onOpenPost(devotion.id)}
      className="py-4 cursor-pointer active:opacity-60 transition-opacity"
    >
      <div className="flex items-center gap-3 mb-2.5">
        <div className="w-9 h-9 rounded-full bg-primary/10 ring-1 ring-primary/25 flex items-center justify-center text-sm font-medium text-primary flex-shrink-0">
          {devotion.authorAvatar}
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-medium text-foreground text-sm truncate">{devotion.author}</p>
          <p className="text-xs text-muted-foreground">{devotion.timestamp}</p>
        </div>
      </div>

      <div className="flex items-center gap-1.5 mb-1.5">
        <BookOpen className="w-3.5 h-3.5 text-primary flex-shrink-0" />
        <p className="text-sm font-medium text-primary truncate">{devotion.scripture}</p>
      </div>

      <p className="text-sm text-foreground/90 leading-relaxed mb-3 line-clamp-3">
        {devotion.reflection}
      </p>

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
