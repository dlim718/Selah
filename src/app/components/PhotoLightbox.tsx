import { ArrowLeft, ChevronLeft, ChevronRight } from 'lucide-react';
import { useEffect, useState } from 'react';

interface PhotoLightboxProps {
  photos: string[];
  initialIndex?: number;
  onClose: () => void;
}

export function PhotoLightbox({ photos, initialIndex = 0, onClose }: PhotoLightboxProps) {
  const [index, setIndex] = useState(
    Math.max(0, Math.min(initialIndex, photos.length - 1))
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      else if (e.key === 'ArrowLeft') setIndex((i) => Math.max(0, i - 1));
      else if (e.key === 'ArrowRight') setIndex((i) => Math.min(photos.length - 1, i + 1));
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [photos.length, onClose]);

  if (photos.length === 0) return null;

  return (
    <div
      className="fixed inset-0 bg-black/60 z-[60] flex justify-center"
      onClick={onClose}
    >
      <div
        className="bg-card w-full max-w-md h-full flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <header className="bg-card border-b border-border px-4 py-3 flex items-center gap-3 flex-shrink-0">
          <button
            type="button"
            onClick={onClose}
            aria-label="Back"
            className="text-muted-foreground active:text-foreground transition-colors"
          >
            <ArrowLeft className="w-6 h-6" />
          </button>
          <h2 className="text-lg text-foreground">
            Photo{photos.length > 1 ? ` ${index + 1} of ${photos.length}` : ''}
          </h2>
        </header>

        <div className="flex-1 relative flex items-center justify-center bg-background">
          <img
            src={photos[index]}
            alt={`Photo ${index + 1}`}
            className="max-w-full max-h-full object-contain"
          />

          {photos.length > 1 && index > 0 && (
            <button
              type="button"
              onClick={() => setIndex((i) => Math.max(0, i - 1))}
              aria-label="Previous photo"
              className="absolute left-2 top-1/2 -translate-y-1/2 bg-card/80 backdrop-blur-sm rounded-full p-2 text-foreground active:bg-card"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>
          )}

          {photos.length > 1 && index < photos.length - 1 && (
            <button
              type="button"
              onClick={() => setIndex((i) => Math.min(photos.length - 1, i + 1))}
              aria-label="Next photo"
              className="absolute right-2 top-1/2 -translate-y-1/2 bg-card/80 backdrop-blur-sm rounded-full p-2 text-foreground active:bg-card"
            >
              <ChevronRight className="w-6 h-6" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
