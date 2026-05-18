import { Heart, MessageCircle, Share2, BookOpen } from 'lucide-react';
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
      className="bg-card border border-border rounded-lg p-4 shadow-sm active:opacity-80 transition-opacity cursor-pointer"
    >
      <div className="flex items-center gap-2 mb-3">
        <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center text-sm text-primary">
          {devotion.authorAvatar}
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-medium text-card-foreground text-sm">{devotion.author}</p>
          <p className="text-xs text-muted-foreground">{devotion.timestamp}</p>
        </div>
      </div>

      <div className="mb-3 p-3 bg-secondary/50 rounded-md border-l-4 border-primary">
        <div className="flex items-center gap-2">
          <BookOpen className="w-4 h-4 text-primary flex-shrink-0" />
          <p className="text-sm font-medium text-primary">{devotion.scripture}</p>
        </div>
      </div>

      <p className="text-sm text-card-foreground leading-relaxed mb-3">
        {devotion.reflection}
      </p>

      <div className="flex items-center gap-4 pt-3 border-t border-border">
        <button
          onClick={(e) => {
            e.stopPropagation();
            handleLike();
          }}
          className={`flex items-center gap-2 transition-colors ${
            isLiked ? 'text-destructive' : 'text-muted-foreground active:text-foreground'
          }`}
        >
          <Heart className={`w-5 h-5 ${isLiked ? 'fill-current' : ''}`} />
          <span className="text-sm">{likes}</span>
        </button>
        <div className="flex items-center gap-2 text-muted-foreground">
          <MessageCircle className="w-5 h-5" />
          <span className="text-sm">{devotion.comments}</span>
        </div>
        <button
          onClick={(e) => e.stopPropagation()}
          className="flex items-center gap-2 text-muted-foreground active:text-foreground transition-colors ml-auto"
        >
          <Share2 className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
}
