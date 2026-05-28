import { useEffect, useState } from 'react';
import { BookOpen, Loader2 } from 'lucide-react';
import {
  BiblePassage,
  fetchPassage,
  todayKey,
  verseOfTheDayReference,
} from '../../lib/bible';
import { useBibleReader } from './BibleReader';

const STORAGE_KEY = 'selah.verseOfTheDay';

interface CachedVerse {
  day: string;
  reference: string;
  translation: string;
  text: string;
}

function readCache(): CachedVerse | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as CachedVerse;
  } catch {
    return null;
  }
}

function writeCache(entry: CachedVerse) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(entry));
  } catch {
    // localStorage may be unavailable (private mode, quota). Cache miss is fine.
  }
}

/**
 * Home-screen card showing today's verse. Picks the reference from the daily
 * rotation in lib/bible.ts, fetches the text from bible-api.com, and caches
 * the result in localStorage so we only hit the network once per day.
 */
export function VerseOfTheDay() {
  const reference = verseOfTheDayReference();
  const day = todayKey();
  const { openScripture, translation } = useBibleReader();

  const [passage, setPassage] = useState<BiblePassage | null>(() => {
    const cached = readCache();
    if (
      cached &&
      cached.day === day &&
      cached.reference === reference &&
      cached.translation === translation
    ) {
      return { reference: cached.reference, text: cached.text, verses: [] };
    }
    return null;
  });
  const [loading, setLoading] = useState(!passage);
  const [error, setError] = useState<string | null>(null);

  // Switching translations invalidates the cached text — drop it so the
  // effect below fetches the new translation for today's reference.
  useEffect(() => {
    setPassage((prev) => {
      const cached = readCache();
      if (
        cached &&
        cached.day === day &&
        cached.reference === reference &&
        cached.translation === translation
      ) {
        return { reference: cached.reference, text: cached.text, verses: [] };
      }
      return prev && cached && cached.translation === translation ? prev : null;
    });
  }, [translation, day, reference]);

  useEffect(() => {
    if (passage) return;
    let cancelled = false;
    setLoading(true);
    setError(null);
    fetchPassage(reference, translation)
      .then((p) => {
        if (cancelled) return;
        setPassage(p);
        writeCache({ day, reference, translation, text: p.text });
      })
      .catch((err: Error) => {
        if (cancelled) return;
        setError(err.message || 'Could not load verse');
      })
      .finally(() => {
        if (cancelled) return;
        setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [day, reference, translation, passage]);

  const cardClasses = 'rounded-2xl bg-card border border-border p-4';

  const body = (
    <>
      <div className="flex items-center gap-1.5 mb-1.5">
        <BookOpen className="w-3.5 h-3.5 text-primary" />
        <p className="text-[11px] uppercase tracking-[0.15em] text-primary">
          Verse of the Day
        </p>
      </div>
      {loading && (
        <div className="flex items-center gap-2 text-sm text-muted-foreground py-2">
          <Loader2 className="w-3.5 h-3.5 animate-spin" />
          Loading today's verse…
        </div>
      )}
      {error && !passage && (
        <p className="text-sm text-muted-foreground py-1">
          Could not load today's verse. Check your connection and try again later.
        </p>
      )}
      {passage && (
        <>
          <p className="text-sm text-foreground italic leading-relaxed mb-1.5">
            "{passage.text}"
          </p>
          <p className="text-xs text-muted-foreground">— {reference}</p>
        </>
      )}
    </>
  );

  if (!passage) {
    return <div className={cardClasses}>{body}</div>;
  }

  return (
    <button
      type="button"
      onClick={() => openScripture(reference)}
      aria-label={`Read ${reference} in the Bible`}
      className={`${cardClasses} w-full text-left active:opacity-80 transition-opacity`}
    >
      {body}
    </button>
  );
}
