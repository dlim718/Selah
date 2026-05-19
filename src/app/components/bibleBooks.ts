/**
 * Canonical 66-book Protestant canon, in proper capitalization. Used to
 * validate and normalize the scripture reference on a log.
 */
export const BIBLE_BOOKS = [
  'Genesis', 'Exodus', 'Leviticus', 'Numbers', 'Deuteronomy', 'Joshua',
  'Judges', 'Ruth', '1 Samuel', '2 Samuel', '1 Kings', '2 Kings',
  '1 Chronicles', '2 Chronicles', 'Ezra', 'Nehemiah', 'Esther', 'Job',
  'Psalms', 'Proverbs', 'Ecclesiastes', 'Song of Solomon', 'Isaiah',
  'Jeremiah', 'Lamentations', 'Ezekiel', 'Daniel', 'Hosea', 'Joel', 'Amos',
  'Obadiah', 'Jonah', 'Micah', 'Nahum', 'Habakkuk', 'Zephaniah', 'Haggai',
  'Zechariah', 'Malachi', 'Matthew', 'Mark', 'Luke', 'John', 'Acts',
  'Romans', '1 Corinthians', '2 Corinthians', 'Galatians', 'Ephesians',
  'Philippians', 'Colossians', '1 Thessalonians', '2 Thessalonians',
  '1 Timothy', '2 Timothy', 'Titus', 'Philemon', 'Hebrews', 'James',
  '1 Peter', '2 Peter', '1 John', '2 John', '3 John', 'Jude', 'Revelation',
] as const;

// Common abbreviations / alternate spellings → canonical name.
const ALIASES: Record<string, string> = {
  gen: 'Genesis', ex: 'Exodus', exod: 'Exodus', lev: 'Leviticus',
  num: 'Numbers', deut: 'Deuteronomy', dt: 'Deuteronomy', josh: 'Joshua',
  judg: 'Judges', jdg: 'Judges', ru: 'Ruth', '1 sam': '1 Samuel',
  '2 sam': '2 Samuel', '1 kgs': '1 Kings', '2 kgs': '2 Kings',
  '1 chr': '1 Chronicles', '2 chr': '2 Chronicles', neh: 'Nehemiah',
  est: 'Esther', ps: 'Psalms', psa: 'Psalms', psalm: 'Psalms',
  prov: 'Proverbs', prv: 'Proverbs', eccl: 'Ecclesiastes',
  'song of songs': 'Song of Solomon', song: 'Song of Solomon',
  sos: 'Song of Solomon', isa: 'Isaiah', jer: 'Jeremiah',
  lam: 'Lamentations', ezek: 'Ezekiel', eze: 'Ezekiel', dan: 'Daniel',
  hos: 'Hosea', obad: 'Obadiah', jon: 'Jonah', mic: 'Micah',
  nah: 'Nahum', hab: 'Habakkuk', zeph: 'Zephaniah', hag: 'Haggai',
  zech: 'Zechariah', mal: 'Malachi', matt: 'Matthew', mt: 'Matthew',
  mk: 'Mark', mrk: 'Mark', lk: 'Luke', jn: 'John', rom: 'Romans',
  '1 cor': '1 Corinthians', '2 cor': '2 Corinthians', gal: 'Galatians',
  eph: 'Ephesians', phil: 'Philippians', php: 'Philippians',
  col: 'Colossians', '1 thess': '1 Thessalonians',
  '2 thess': '2 Thessalonians', '1 tim': '1 Timothy', '2 tim': '2 Timothy',
  tit: 'Titus', phlm: 'Philemon', philem: 'Philemon', heb: 'Hebrews',
  jas: 'James', '1 pet': '1 Peter', '2 pet': '2 Peter', '1 jn': '1 John',
  '2 jn': '2 John', '3 jn': '3 John', rev: 'Revelation',
};

const CANONICAL_BY_KEY: Record<string, string> = {};
for (const book of BIBLE_BOOKS) CANONICAL_BY_KEY[book.toLowerCase()] = book;

// Reference body: chapter, optional verse, optional range. e.g.
// "3", "3:16", "3:16-18", "5-7", "3:5-6"
const REF_BODY = /^\d+(?:[:.]\d+)?(?:-\d+(?:[:.]\d+)?)?$/;

type NormalizeResult =
  | { ok: true; value: string }
  | { ok: false; message: string };

/**
 * Validate that `input` is a real Bible passage and return it with the book
 * name in canonical capitalization (e.g. "john 3:16" -> "John 3:16").
 */
export function normalizeScripture(input: string): NormalizeResult {
  const trimmed = input.trim().replace(/\s+/g, ' ');
  if (!trimmed) return { ok: false, message: 'Please enter a scripture reference' };

  const tokens = trimmed.split(' ');
  const bookParts: string[] = [];
  let i = 0;
  if (/^[1-3]$/.test(tokens[0])) {
    bookParts.push(tokens[0]);
    i = 1;
  }
  for (; i < tokens.length; i++) {
    if (/^\d/.test(tokens[i])) break; // chapter/verse begins
    bookParts.push(tokens[i]);
  }

  const rawBook = bookParts.join(' ');
  const key = rawBook.toLowerCase();
  const canonical = CANONICAL_BY_KEY[key] || ALIASES[key];
  if (!canonical) {
    return {
      ok: false,
      message: rawBook
        ? `"${rawBook}" isn't a book of the Bible`
        : 'Start with a Bible book, e.g. John 3:16',
    };
  }

  const body = tokens.slice(i).join('').replace(/\s+/g, '');
  if (!body) {
    return {
      ok: false,
      message: `Add a chapter and verse, e.g. ${canonical} 3:16`,
    };
  }
  if (!REF_BODY.test(body)) {
    return {
      ok: false,
      message: `"${trimmed}" isn't a valid passage — try ${canonical} 3:16`,
    };
  }

  return { ok: true, value: `${canonical} ${body}` };
}
