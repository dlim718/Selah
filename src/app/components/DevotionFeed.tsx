import { DevotionCard, Devotion } from './DevotionCard';

interface DevotionFeedProps {
  devotions: Devotion[];
  onOpenPost: (devotionId: string) => void;
  currentUserName?: string;
  onDeletePost?: (devotionId: string) => void;
  onViewProfile?: (userId: string) => void;
}

export function DevotionFeed({
  devotions,
  onOpenPost,
  currentUserName,
  onDeletePost,
  onViewProfile,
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
        />
      ))}
    </div>
  );
}
