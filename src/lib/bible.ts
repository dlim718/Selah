/**
 * Bible API integration. Uses bible-api.com (KJV public domain, no key).
 *
 * Two pieces of data are kept here:
 *   - BOOK_CHAPTERS: chapter counts per book, so the Chapter picker can render
 *     without a network round-trip.
 *   - fetchChapter / fetchPassage: live calls to bible-api.com. fetchChapter is
 *     used to discover verse counts (and seed the verse-preview cache) once a
 *     chapter is selected. fetchPassage gets the text for a final reference.
 */

import { BIBLE_BOOKS } from '../app/components/bibleBooks';

export const BOOK_CHAPTERS: Record<(typeof BIBLE_BOOKS)[number], number> = {
  Genesis: 50, Exodus: 40, Leviticus: 27, Numbers: 36, Deuteronomy: 34,
  Joshua: 24, Judges: 21, Ruth: 4, '1 Samuel': 31, '2 Samuel': 24,
  '1 Kings': 22, '2 Kings': 25, '1 Chronicles': 29, '2 Chronicles': 36,
  Ezra: 10, Nehemiah: 13, Esther: 10, Job: 42, Psalms: 150, Proverbs: 31,
  Ecclesiastes: 12, 'Song of Solomon': 8, Isaiah: 66, Jeremiah: 52,
  Lamentations: 5, Ezekiel: 48, Daniel: 12, Hosea: 14, Joel: 3, Amos: 9,
  Obadiah: 1, Jonah: 4, Micah: 7, Nahum: 3, Habakkuk: 3, Zephaniah: 3,
  Haggai: 2, Zechariah: 14, Malachi: 4, Matthew: 28, Mark: 16, Luke: 24,
  John: 21, Acts: 28, Romans: 16, '1 Corinthians': 16, '2 Corinthians': 13,
  Galatians: 6, Ephesians: 6, Philippians: 4, Colossians: 4,
  '1 Thessalonians': 5, '2 Thessalonians': 3, '1 Timothy': 6, '2 Timothy': 4,
  Titus: 3, Philemon: 1, Hebrews: 13, James: 5, '1 Peter': 5, '2 Peter': 3,
  '1 John': 5, '2 John': 1, '3 John': 1, Jude: 1, Revelation: 22,
};

export interface BibleVerse {
  book_name: string;
  chapter: number;
  verse: number;
  text: string;
}

export interface BiblePassage {
  reference: string;
  text: string;
  verses: BibleVerse[];
}

const API_BASE = 'https://bible-api.com';
const chapterCache = new Map<string, BiblePassage>();
const passageCache = new Map<string, BiblePassage>();

export interface BibleTranslation {
  /** bible-api.com translation code (used as the `translation` query param). */
  id: string;
  /** Short label for the picker chip, e.g. "KJV". */
  shortLabel: string;
  /** Full descriptive label, e.g. "King James Version". */
  fullLabel: string;
}

/**
 * English-language public-domain translations available through bible-api.com.
 * ESV is *not* listed here because it's copyrighted by Crossway and requires
 * api.esv.org with a separate API key — a future integration if wanted.
 */
export const TRANSLATIONS: BibleTranslation[] = [
  { id: 'kjv', shortLabel: 'KJV', fullLabel: 'King James Version' },
  { id: 'web', shortLabel: 'WEB', fullLabel: 'World English Bible' },
  { id: 'webbe', shortLabel: 'WEBBE', fullLabel: 'WEB British Edition' },
  { id: 'asv', shortLabel: 'ASV', fullLabel: 'American Standard Version' },
  { id: 'bbe', shortLabel: 'BBE', fullLabel: 'Bible in Basic English' },
  { id: 'ylt', shortLabel: 'YLT', fullLabel: "Young's Literal Translation" },
];

export const DEFAULT_TRANSLATION = 'web';

async function callApi(reference: string, translation: string): Promise<BiblePassage> {
  const url =
    `${API_BASE}/${encodeURIComponent(reference)}?translation=${encodeURIComponent(translation)}`;
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`Passage not found: ${reference}`);
  }
  const data = (await res.json()) as {
    reference: string;
    text: string;
    verses: BibleVerse[];
    error?: string;
  };
  if (data.error) throw new Error(data.error);
  return { reference: data.reference, text: data.text.trim(), verses: data.verses };
}

/** Fetch an entire chapter. Used to discover verse counts. */
export async function fetchChapter(
  book: string,
  chapter: number,
  translation: string = DEFAULT_TRANSLATION,
): Promise<BiblePassage> {
  const key = `${translation}::${book} ${chapter}`;
  const cached = chapterCache.get(key);
  if (cached) return cached;
  const passage = await callApi(`${book} ${chapter}`, translation);
  chapterCache.set(key, passage);
  return passage;
}

/** Fetch a specific verse or verse range, e.g. "John 3:16" or "John 3:16-18". */
export async function fetchPassage(
  reference: string,
  translation: string = DEFAULT_TRANSLATION,
): Promise<BiblePassage> {
  const key = `${translation}::${reference}`;
  const cached = passageCache.get(key);
  if (cached) return cached;
  const passage = await callApi(reference, translation);
  passageCache.set(key, passage);
  return passage;
}

export function buildReference(
  book: string,
  chapter: number,
  verse: number,
  verseEnd?: number,
): string {
  if (verseEnd && verseEnd > verse) return `${book} ${chapter}:${verse}-${verseEnd}`;
  return `${book} ${chapter}:${verse}`;
}

export interface ParsedReference {
  book: (typeof BIBLE_BOOKS)[number];
  chapter: number;
  /** Start of the verse range, if the reference includes a verse. */
  verseStart?: number;
  /** End of the verse range, if a range was specified. */
  verseEnd?: number;
}

/**
 * Parse a canonical reference like "John 3:16", "John 3:16-18", "1 John 2:3",
 * or "Matthew 5" into its parts. Returns null if it doesn't match a known
 * book. The book name is matched against BIBLE_BOOKS (canonical capitalization).
 */
export function parseReference(reference: string): ParsedReference | null {
  const trimmed = reference.trim().replace(/\s+/g, ' ');
  // Greedy book match: everything before the first chapter number.
  const m = trimmed.match(/^(.+?)\s+(\d+)(?:[:.](\d+)(?:-(\d+))?)?$/);
  if (!m) return null;
  const book = m[1];
  if (!(BIBLE_BOOKS as readonly string[]).includes(book)) return null;
  return {
    book: book as (typeof BIBLE_BOOKS)[number],
    chapter: parseInt(m[2], 10),
    verseStart: m[3] ? parseInt(m[3], 10) : undefined,
    verseEnd: m[4] ? parseInt(m[4], 10) : undefined,
  };
}

/** Step to the next chapter, wrapping to the next book at the end of one. */
export function nextChapter(
  book: (typeof BIBLE_BOOKS)[number],
  chapter: number,
): { book: (typeof BIBLE_BOOKS)[number]; chapter: number } | null {
  const max = BOOK_CHAPTERS[book];
  if (chapter < max) return { book, chapter: chapter + 1 };
  const idx = BIBLE_BOOKS.indexOf(book);
  if (idx === -1 || idx === BIBLE_BOOKS.length - 1) return null;
  return { book: BIBLE_BOOKS[idx + 1], chapter: 1 };
}

/** Step to the previous chapter, wrapping to the last chapter of the prior book. */
export function prevChapter(
  book: (typeof BIBLE_BOOKS)[number],
  chapter: number,
): { book: (typeof BIBLE_BOOKS)[number]; chapter: number } | null {
  if (chapter > 1) return { book, chapter: chapter - 1 };
  const idx = BIBLE_BOOKS.indexOf(book);
  if (idx <= 0) return null;
  const prev = BIBLE_BOOKS[idx - 1];
  return { book: prev, chapter: BOOK_CHAPTERS[prev] };
}

/**
 * Curated rotation of well-known passages for the home-screen "Verse of the
 * Day". We pick by day-of-year so every user sees the same verse on the same
 * day, but the rotation feels fresh across the year.
 */
const DAILY_VERSES: readonly string[] = [
  'Jeremiah 29:11', 'John 3:16', 'Psalm 23:1-4', 'Philippians 4:13',
  'Romans 8:28', 'Proverbs 3:5-6', 'Isaiah 41:10', 'Joshua 1:9',
  'Psalm 46:10', 'Matthew 11:28-30', '2 Corinthians 5:17', 'Galatians 5:22-23',
  'Ephesians 2:8-9', '1 Corinthians 13:4-7', 'Romans 12:2', 'Psalm 19:14',
  'Isaiah 40:31', 'Hebrews 11:1', 'James 1:2-4', '1 Peter 5:7',
  'Matthew 6:33', 'John 14:6', 'Romans 5:8', 'Psalm 27:1',
  'Proverbs 16:3', 'Lamentations 3:22-23', '1 John 4:7-8', 'Philippians 4:6-7',
  'Psalm 119:105', 'Matthew 5:14-16', 'Colossians 3:23', '2 Timothy 1:7',
  'Hebrews 12:1-2', 'Psalm 139:14', 'John 15:5', 'Romans 15:13',
  'Micah 6:8', 'Zephaniah 3:17', '1 Thessalonians 5:16-18', 'Psalm 34:8',
  'Isaiah 53:5', 'Matthew 28:19-20', 'Acts 1:8', 'Ephesians 6:10-11',
  '2 Corinthians 12:9', 'Psalm 51:10', 'Proverbs 27:17', 'Mark 12:30-31',
  'Luke 6:31', 'James 4:7-8', 'Revelation 21:4', 'Psalm 91:1-2',
];

function dayOfYear(date: Date): number {
  const start = Date.UTC(date.getUTCFullYear(), 0, 0);
  const now = Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate());
  return Math.floor((now - start) / 86_400_000);
}

export function verseOfTheDayReference(date: Date = new Date()): string {
  return DAILY_VERSES[dayOfYear(date) % DAILY_VERSES.length];
}

/** ISO date key (YYYY-MM-DD in local time), used to cache today's verse. */
export function todayKey(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}
