import { ChevronLeft, ChevronRight, Loader2, X } from 'lucide-react';
import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  BIBLE_BOOKS,
  BiblePassage,
  fetchChapter,
  nextChapter,
  parseReference,
  prevChapter,
} from '../../lib/bible';

interface BibleReaderContextValue {
  /** Open the reader at the given reference (e.g. "John 3:16-18"). */
  openScripture: (reference: string) => void;
}

const BibleReaderContext = createContext<BibleReaderContextValue>({
  openScripture: () => {},
});

/** Hook for any component to open the Bible reader at a reference. */
export function useBibleReader() {
  return useContext(BibleReaderContext);
}

/**
 * Provider that wires a single BibleReader instance into the app. Place near
 * the root so any descendant can call useBibleReader().openScripture(ref).
 */
export function BibleReaderProvider({ children }: { children: ReactNode }) {
  const [reference, setReference] = useState<string | null>(null);

  const openScripture = useCallback((ref: string) => {
    setReference(ref);
  }, []);

  const value = useMemo(() => ({ openScripture }), [openScripture]);

  return (
    <BibleReaderContext.Provider value={value}>
      {children}
      {reference && (
        <BibleReader reference={reference} onClose={() => setReference(null)} />
      )}
    </BibleReaderContext.Provider>
  );
}

interface BibleReaderProps {
  reference: string;
  onClose: () => void;
}

/**
 * Fullscreen Bible reader. Loads the chapter from bible-api.com, highlights
 * the verses indicated by the opening reference, and supports prev/next
 * chapter navigation that wraps across book boundaries.
 */
function BibleReader({ reference, onClose }: BibleReaderProps) {
  const initial = useMemo(() => parseReference(reference), [reference]);
  const [book, setBook] = useState<(typeof BIBLE_BOOKS)[number] | null>(
    initial?.book ?? null,
  );
  const [chapter, setChapter] = useState<number>(initial?.chapter ?? 1);
  // Verse highlight is anchored to the *opening* reference; navigating to a
  // different chapter clears it so we don't paint highlights on unrelated verses.
  const [highlight, setHighlight] = useState<{ start: number; end: number } | null>(
    initial?.verseStart
      ? { start: initial.verseStart, end: initial.verseEnd ?? initial.verseStart }
      : null,
  );
  const [passage, setPassage] = useState<BiblePassage | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const reqRef = useRef(0);
  const firstHighlightRef = useRef<HTMLDivElement | null>(null);
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!book) return;
    const reqId = ++reqRef.current;
    setLoading(true);
    setError(null);
    fetchChapter(book, chapter)
      .then((p) => {
        if (reqRef.current !== reqId) return;
        setPassage(p);
      })
      .catch((err: Error) => {
        if (reqRef.current !== reqId) return;
        setError(err.message || 'Could not load chapter');
      })
      .finally(() => {
        if (reqRef.current !== reqId) return;
        setLoading(false);
      });
  }, [book, chapter]);

  // Scroll the first highlighted verse into view once it renders.
  useEffect(() => {
    if (!passage || !highlight) return;
    const el = firstHighlightRef.current;
    if (!el) return;
    // Defer so layout settles first.
    requestAnimationFrame(() => {
      el.scrollIntoView({ block: 'center', behavior: 'smooth' });
    });
  }, [passage, highlight]);

  // Reset scroll to top when navigating to a fresh chapter that isn't the
  // initial highlighted one — so users don't end up mid-chapter unexpectedly.
  useEffect(() => {
    if (passage && !highlight) {
      scrollContainerRef.current?.scrollTo({ top: 0 });
    }
  }, [passage, highlight]);

  const goPrev = () => {
    if (!book) return;
    const target = prevChapter(book, chapter);
    if (!target) return;
    setBook(target.book);
    setChapter(target.chapter);
    setHighlight(null);
  };

  const goNext = () => {
    if (!book) return;
    const target = nextChapter(book, chapter);
    if (!target) return;
    setBook(target.book);
    setChapter(target.chapter);
    setHighlight(null);
  };

  const canPrev = book ? !!prevChapter(book, chapter) : false;
  const canNext = book ? !!nextChapter(book, chapter) : false;

  if (!book) {
    // Reference didn't parse to a known book. Render a tiny error sheet.
    return (
      <div className="fixed inset-0 bg-card z-[70] flex flex-col">
        <div className="flex items-center justify-between p-4 border-b border-border">
          <h3 className="text-base font-medium text-foreground">Bible</h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close reader"
            className="text-muted-foreground active:text-foreground"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="flex-1 flex items-center justify-center p-6 text-center">
          <p className="text-sm text-muted-foreground">
            "{reference}" isn't a reference I can open.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-background z-[70] flex flex-col">
      <header className="bg-card border-b border-border px-4 py-3 flex items-center gap-3 flex-shrink-0">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close reader"
          className="text-muted-foreground active:text-foreground transition-colors"
        >
          <X className="w-6 h-6" />
        </button>
        <div className="flex-1 min-w-0 text-center">
          <p className="text-base font-medium text-foreground truncate">
            {book} {chapter}
          </p>
          <p className="text-[10px] uppercase tracking-wide text-muted-foreground">
            King James Version
          </p>
        </div>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={goPrev}
            disabled={!canPrev}
            aria-label="Previous chapter"
            className="p-2 text-muted-foreground active:text-foreground disabled:opacity-30 disabled:cursor-default transition-colors"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={goNext}
            disabled={!canNext}
            aria-label="Next chapter"
            className="p-2 text-muted-foreground active:text-foreground disabled:opacity-30 disabled:cursor-default transition-colors"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </header>

      <div ref={scrollContainerRef} className="flex-1 overflow-y-auto">
        {loading && (
          <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground py-12">
            <Loader2 className="w-4 h-4 animate-spin" />
            Loading {book} {chapter}…
          </div>
        )}
        {error && !loading && (
          <p className="text-sm text-destructive text-center px-6 py-12">{error}</p>
        )}
        {passage && !loading && (
          <div className="px-5 py-6 pb-16 max-w-prose mx-auto">
            {passage.verses.map((v) => {
              const inRange =
                highlight && v.verse >= highlight.start && v.verse <= highlight.end;
              const isFirstHighlight = highlight && v.verse === highlight.start;
              return (
                <div
                  key={v.verse}
                  ref={isFirstHighlight ? firstHighlightRef : undefined}
                  className={`-mx-2 px-2 py-1 my-0.5 rounded ${
                    inRange ? 'bg-primary/10' : ''
                  }`}
                >
                  <p className="text-[15px] leading-relaxed text-foreground">
                    <sup className="text-[10px] font-semibold text-primary mr-1.5">
                      {v.verse}
                    </sup>
                    {v.text}
                  </p>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div className="flex items-center justify-between gap-3 border-t border-border bg-card p-3 flex-shrink-0">
        <button
          type="button"
          onClick={goPrev}
          disabled={!canPrev}
          className="flex items-center gap-1 px-3 py-2 text-sm text-card-foreground active:opacity-70 disabled:opacity-30 disabled:cursor-default transition-opacity"
        >
          <ChevronLeft className="w-4 h-4" />
          Previous
        </button>
        <span className="text-xs text-muted-foreground">
          {book} {chapter}
        </span>
        <button
          type="button"
          onClick={goNext}
          disabled={!canNext}
          className="flex items-center gap-1 px-3 py-2 text-sm text-card-foreground active:opacity-70 disabled:opacity-30 disabled:cursor-default transition-opacity"
        >
          Next
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
