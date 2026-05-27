import { DevotionCard, Devotion } from './DevotionCard';

interface DevotionFeedProps {
  devotions: Devotion[];
  onOpenPost: (devotionId: string) => void;
  currentUserName?: string;
  onDeletePost?: (devotionId: string) => void;
  onViewProfile?: (userId: string) => void;
  onToggleLike?: (devotionId: string) => void;
}

export function DevotionFeed({
  devotions,
  onOpenPost,
  currentUserName,
  onDeletePost,
  onViewProfile,
  onToggleLike,
}: DevotionFeedProps) {
  return (
    <div className="divide-y divide-border">
      {devotions.map((devotion) => (
        <DevotionCard
          key={devotion.id}
          devotion={devotion}
          onOpenPost={onOpenPost}
          currentUserName={currentUserName}
          onDelete={onDeletePost}
          onViewProfile={onViewProfile}
          onToggleLike={onToggleLike}
        />
      ))}
    </div>
  );
}
