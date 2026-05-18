import { DevotionCard, Devotion } from './DevotionCard';

interface DevotionFeedProps {
  devotions: Devotion[];
  onOpenPost: (devotionId: string) => void;
}

export function DevotionFeed({ devotions, onOpenPost }: DevotionFeedProps) {
  return (
    <div className="space-y-4">
      {devotions.map((devotion) => (
        <DevotionCard key={devotion.id} devotion={devotion} onOpenPost={onOpenPost} />
      ))}
    </div>
  );
}
