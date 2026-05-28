import { useEffect, useMemo, useRef, useState } from 'react';
import { BookOpen, Check, ChevronDown, ChevronRight, Loader2, Search } from 'lucide-react';
import { BIBLE_BOOKS } from './bibleBooks';
import {
  BOOK_CHAPTERS,
  BiblePassage,
  buildReference,
  fetchChapter,
  fetchPassage,
  TRANSLATIONS,
} from '../../lib/bible';
import { useBibleReader } from './BibleReader';

type Tab = 'book' | 'chapter' | 'verse';

interface ScriptureSelectorProps {
  /** Currently selected reference, e.g. "John 3:16". */
  value: string;
  /** Called with a normalized reference once a verse (or range) is chosen. */
  onChange: (reference: string) => void;
}

/**
 * Book → Chapter → Verse picker backed by bible-api.com. Selecting a chapter
 * fetches the chapter so we know its verse count and can preview verse text
 * inline. Supports an optional end-verse for ranges (e.g. John 3:16-18).
 */
export function ScriptureSelector({ value, onChange }: ScriptureSelectorProps) {
  const { translation, setTranslation } = useBibleReader();
  const [tab, setTab] = useState<Tab>('book');
  const [translationPickerOpen, setTranslationPickerOpen] = useState(false);
  const currentTranslation = useMemo(
    () => TRANSLATIONS.find((t) => t.id === translation) ?? TRANSLATIONS[0],
    [translation],
  );
  const [book, setBook] = useState<string | null>(null);
  const [chapter, setChapter] = useState<number | null>(null);
  const [verse, setVerse] = useState<number | null>(null);
  const [verseEnd, setVerseEnd] = useState<number | null>(null);
  const [bookQuery, setBookQuery] = useState('');

  const [chapterData, setChapterData] = useState<BiblePassage | null>(null);
  const [loadingChapter, setLoadingChapter] = useState(false);
  const [chapterError, setChapterError] = useState<string | null>(null);

  const [preview, setPreview] = useState<BiblePassage | null>(null);
  const [loadingPreview, setLoadingPreview] = useState(false);
  const [previewError, setPreviewError] = useState<string | null>(null);
  const [previewExpanded, setPreviewExpanded] = useState(false);

  // Track the latest in-flight requests so stale responses don't overwrite
  // newer state when the user clicks quickly through chapters/verses.
  const chapterReq = useRef(0);
  const previewReq = useRef(0);

  const filteredBooks = useMemo(() => {
    const q = bookQuery.trim().toLowerCase();
    if (!q) return BIBLE_BOOKS;
    return BIBLE_BOOKS.filter((b) => b.toLowerCase().includes(q));
  }, [bookQuery]);

  const chapterCount = book ? BOOK_CHAPTERS[book as keyof typeof BOOK_CHAPTERS] : 0;
  const verseCount = chapterData?.verses.length ?? 0;

  // When a chapter is selected, fetch it to learn verse counts + show previews.
  useEffect(() => {
    if (!book || !chapter) {
      setChapterData(null);
      return;
    }
    const reqId = ++chapterReq.current;
    setLoadingChapter(true);
    setChapterError(null);
    fetchChapter(book, chapter, translation)
      .then((p) => {
        if (chapterReq.current !== reqId) return;
        setChapterData(p);
      })
      .catch((err: Error) => {
        if (chapterReq.current !== reqId) return;
        setChapterError(err.message || 'Could not load chapter');
      })
      .finally(() => {
        if (chapterReq.current !== reqId) return;
        setLoadingChapter(false);
      });
  }, [book, chapter, translation]);

  // When a verse (or range) is selected, fetch just that passage for preview
  // and bubble the canonical reference up to the parent form.
  useEffect(() => {
    if (!book || !chapter || !verse) {
      setPreview(null);
      return;
    }
    const reference = buildReference(book, chapter, verse, verseEnd ?? undefined);
    onChange(reference);
    setPreviewExpanded(false);

    const reqId = ++previewReq.current;
    setLoadingPreview(true);
    setPreviewError(null);
    fetchPassage(reference, translation)
      .then((p) => {
        if (previewReq.current !== reqId) return;
        setPreview(p);
      })
      .catch((err: Error) => {
        if (previewReq.current !== reqId) return;
        setPreviewError(err.message || 'Could not load passage');
      })
      .finally(() => {
        if (previewReq.current !== reqId) return;
        setLoadingPreview(false);
      });
    // onChange is intentionally not in deps — caller passes a fresh function
    // each render, which would re-fetch on every parent re-render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [book, chapter, verse, verseEnd, translation]);

  const pickBook = (b: string) => {
    setBook(b);
    setChapter(null);
    setVerse(null);
    setVerseEnd(null);
    setPreview(null);
    setTab('chapter');
  };

  const pickChapter = (c: number) => {
    setChapter(c);
    setVerse(null);
    setVerseEnd(null);
    setPreview(null);
    setTab('verse');
  };

  const pickVerse = (v: number) => {
    // Clicking the start verse twice clears the end of a range. Clicking
    // a verse after the start sets the end (if it's later than the start).
    if (verse !== null && verseEnd === null && v > verse) {
      setVerseEnd(v);
      return;
    }
    setVerse(v);
    setVerseEnd(null);
  };

  const tabLabel: Record<Tab, string> = {
    book: book ?? 'Book',
    chapter: chapter ? String(chapter) : 'Chapter',
    verse: verse
      ? verseEnd
        ? `${verse}-${verseEnd}`
        : String(verse)
      : 'Verse',
  };

  return (
    <div className="rounded-xl border border-border bg-card overflow-hidden">
      <div className="flex border-b border-border">
        <TabButton
          label="Book"
          value={tabLabel.book}
          active={tab === 'book'}
          done={!!book}
          onClick={() => setTab('book')}
        />
        <TabButton
          label="Chapter"
          value={tabLabel.chapter}
          active={tab === 'chapter'}
          done={!!chapter}
          disabled={!book}
          onClick={() => setTab('chapter')}
        />
        <TabButton
          label="Verse"
          value={tabLabel.verse}
          active={tab === 'verse'}
          done={!!verse}
          disabled={!chapter}
          onClick={() => setTab('verse')}
        />
      </div>

      <div className="p-3">
        {tab === 'book' && (
          <div>
            <div className="relative mb-2">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
              <input
                type="text"
                value={bookQuery}
                onChange={(e) => setBookQuery(e.target.value)}
                placeholder="Search books"
                className="w-full pl-8 pr-3 py-2 bg-input-background border border-border rounded-md focus:outline-none focus:ring-2 focus:ring-primary text-sm"
              />
            </div>
            <div className="max-h-56 overflow-y-auto pr-1 -mr-1">
              {filteredBooks.length === 0 ? (
                <p className="text-xs text-muted-foreground text-center py-4">
                  No books match "{bookQuery}"
                </p>
              ) : (
                <ul className="grid grid-cols-2 gap-1">
                  {filteredBooks.map((b) => (
                    <li key={b}>
                      <button
                        type="button"
                        onClick={() => pickBook(b)}
                        className={`w-full text-left px-2.5 py-1.5 rounded-md text-sm transition-colors ${
                          book === b
                            ? 'bg-primary/15 text-primary font-medium'
                            : 'text-card-foreground hover:bg-secondary/40 active:bg-secondary/60'
                        }`}
                      >
                        {b}
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        )}

        {tab === 'chapter' && book && (
          <div>
            <p className="text-xs text-muted-foreground mb-2">
              {book} has {chapterCount} {chapterCount === 1 ? 'chapter' : 'chapters'}.
            </p>
            <div className="max-h-56 overflow-y-auto pr-1 -mr-1">
              <div className="grid grid-cols-6 sm:grid-cols-8 gap-1.5">
                {Array.from({ length: chapterCount }, (_, i) => i + 1).map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => pickChapter(c)}
                    className={`aspect-square rounded-md text-sm transition-colors ${
                      chapter === c
                        ? 'bg-primary text-primary-foreground font-medium'
                        : 'bg-secondary/40 text-card-foreground hover:bg-secondary active:bg-secondary/80'
                    }`}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {tab === 'verse' && book && chapter && (
          <div>
            {loadingChapter && (
              <div className="flex items-center gap-2 text-sm text-muted-foreground py-3">
                <Loader2 className="w-4 h-4 animate-spin" />
                Loading {book} {chapter}…
              </div>
            )}
            {chapterError && (
              <p className="text-sm text-destructive py-2">{chapterError}</p>
            )}
            {chapterData && !loadingChapter && (
              <>
                <p className="text-xs text-muted-foreground mb-2">
                  Tap a verse to select. Tap a second, later verse to make a range.
                </p>
                <div className="max-h-40 overflow-y-auto pr-1 -mr-1">
                  <div className="grid grid-cols-6 sm:grid-cols-8 gap-1.5">
                    {Array.from({ length: verseCount }, (_, i) => i + 1).map((v) => {
                      const inRange =
                        verse !== null &&
                        ((verseEnd !== null && v >= verse && v <= verseEnd) ||
                          v === verse);
                      return (
                        <button
                          key={v}
                          type="button"
                          onClick={() => pickVerse(v)}
                          className={`aspect-square rounded-md text-sm transition-colors ${
                            inRange
                              ? 'bg-primary text-primary-foreground font-medium'
                              : 'bg-secondary/40 text-card-foreground hover:bg-secondary active:bg-secondary/80'
                          }`}
                        >
                          {v}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </>
            )}
          </div>
        )}
      </div>

      {(loadingPreview || preview || previewError) && (
        <div className="border-t border-border bg-primary/5 p-3">
          <div className="flex items-center gap-1.5 mb-1.5">
            <BookOpen className="w-3.5 h-3.5 text-primary" />
            <span className="text-xs font-medium text-primary">
              {value || 'Preview'}
            </span>
            {preview && !loadingPreview && (
              <Check className="w-3.5 h-3.5 text-primary" aria-label="Verse confirmed" />
            )}
            <div className="relative ml-auto">
              <button
                type="button"
                onClick={() => setTranslationPickerOpen((v) => !v)}
                className="flex items-center gap-0.5 text-[10px] uppercase tracking-wide text-muted-foreground active:text-foreground"
                aria-label="Change Bible translation"
              >
                <span>{currentTranslation.shortLabel}</span>
                <ChevronDown
                  className={`w-3 h-3 transition-transform ${
                    translationPickerOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>
              {translationPickerOpen && (
                <>
                  <div
                    className="fixed inset-0 z-[55]"
                    onClick={() => setTranslationPickerOpen(false)}
                  />
                  <div className="absolute right-0 top-full mt-1 z-[56] bg-card border border-border rounded-lg shadow-lg max-h-72 overflow-y-auto min-w-[220px] text-left">
                    {TRANSLATIONS.map((t) => (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => {
                          setTranslation(t.id);
                          setTranslationPickerOpen(false);
                        }}
                        className={`w-full flex items-center justify-between gap-3 px-3 py-2 text-sm active:bg-secondary/40 ${
                          t.id === translation
                            ? 'text-primary font-medium'
                            : 'text-card-foreground'
                        }`}
                      >
                        <span className="truncate">{t.fullLabel}</span>
                        <span className="text-[10px] uppercase tracking-wide text-muted-foreground flex-shrink-0">
                          {t.shortLabel}
                        </span>
                      </button>
                    ))}
                  </div>
                </>
              )}
            </div>
          </div>
          {loadingPreview && (
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <Loader2 className="w-3 h-3 animate-spin" />
              Loading verse…
            </div>
          )}
          {previewError && (
            <p className="text-xs text-destructive">{previewError}</p>
          )}
          {preview && !loadingPreview && (() => {
            const PREVIEW_CHAR_LIMIT = 280;
            const tooLong = preview.text.length > PREVIEW_CHAR_LIMIT;
            const shown =
              !tooLong || previewExpanded
                ? preview.text
                : preview.text.slice(0, PREVIEW_CHAR_LIMIT).trimEnd() + '…';
            return (
              <>
                <p className="text-sm text-card-foreground leading-relaxed">{shown}</p>
                {tooLong && (
                  <button
                    type="button"
                    onClick={() => setPreviewExpanded((v) => !v)}
                    className="mt-1 text-xs font-medium text-primary active:opacity-70"
                  >
                    {previewExpanded ? 'See less' : 'See more'}
                  </button>
                )}
              </>
            );
          })()}
        </div>
      )}
    </div>
  );
}

function TabButton({
  label,
  value,
  active,
  done,
  disabled,
  onClick,
}: {
  label: string;
  value: string;
  active: boolean;
  done: boolean;
  disabled?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={`flex-1 flex flex-col items-start gap-0.5 px-3 py-2.5 text-left transition-colors border-b-2 ${
        active
          ? 'border-primary bg-primary/5'
          : 'border-transparent hover:bg-secondary/30'
      } ${disabled ? 'opacity-40 cursor-not-allowed' : ''}`}
    >
      <span className="flex items-center gap-1 text-[10px] uppercase tracking-wide text-muted-foreground">
        {label}
        {done && <Check className="w-2.5 h-2.5 text-primary" />}
      </span>
      <span className="flex items-center gap-1 text-sm text-card-foreground truncate w-full">
        <span className="truncate">{value}</span>
        {active && !done && <ChevronRight className="w-3 h-3 text-muted-foreground" />}
      </span>
    </button>
  );
}
