import { Settings, BookOpen, Calendar, MapPin, Instagram, Flame, ChevronDown } from 'lucide-react';
import { useState } from 'react';
import { UserProfile } from './EditProfile';
import { DevotionFeed } from './DevotionFeed';
import { Devotion, formatPostDate } from './DevotionCard';
import { getLogType } from './logTypes';
import { BIBLE_BOOKS } from './bibleBooks';

/**
 * Extract the Bible book from a scripture reference, e.g.
 * "1 John 2:3" -> "1 John", "Song of Solomon 1:1" -> "Song of Solomon",
 * "Philippians 4:13" -> "Philippians".
 */
function getBibleBook(reference: string): string {
  const tokens = reference.trim().split(/\s+/);
  if (tokens.length === 0) return reference.trim();
  const parts: string[] = [];
  let i = 0;
  if (/^[1-3]$/.test(tokens[0])) {
    parts.push(tokens[0]);
    i = 1;
  }
  for (; i < tokens.length; i++) {
    if (/\d/.test(tokens[i])) break; // chapter/verse begins
    parts.push(tokens[i]);
  }
  return parts.join(' ') || reference.trim();
}

/**
 * Extract chapter and verse from a scripture reference for sorting, e.g.
 * "John 3:16" -> { chapter: 3, verse: 16 }, "Matthew 5-7" -> { chapter: 5, verse: 0 },
 * "1 John 2:3" -> { chapter: 2, verse: 3 }.
 */
function getChapterVerse(reference: string): { chapter: number; verse: number } {
  const tokens = reference.trim().split(/\s+/);
  let i = 0;
  if (/^[1-3]$/.test(tokens[0])) i = 1; // skip ordinal book prefix
  for (; i < tokens.length; i++) {
    if (/\d/.test(tokens[i])) break; // first token with chapter/verse
  }
  const cv = tokens[i] || '';
  const chapter = parseInt(cv.match(/\d+/)?.[0] ?? '0', 10);
  const verse = parseInt(cv.match(/:(\d+)/)?.[1] ?? '0', 10);
  return { chapter, verse };
}

interface ProfileTabProps {
  profile: UserProfile;
  onEditProfile: () => void;
  devotions: Devotion[];
  onOpenPost: (devotionId: string) => void;
  onDeletePost: (devotionId: string) => void;
  onViewProfile: (userId: string) => void;
  onViewFollowList: (type: 'followers' | 'following') => void;
  onToggleLike?: (devotionId: string) => void;
}

export function ProfileTab({
  profile,
  onEditProfile,
  devotions,
  onOpenPost,
  onDeletePost,
  onViewProfile,
  onViewFollowList,
  onToggleLike,
}: ProfileTabProps) {
  const social = {
    followers: profile.followers?.length ?? 0,
    following: profile.following?.length ?? 0,
  };

  const [selectedBook, setSelectedBook] = useState('');
  const [browseOpen, setBrowseOpen] = useState(false);

  const bookCounts = devotions.reduce<Record<string, number>>((acc, d) => {
    const book = getBibleBook(d.scripture);
    if (book) acc[book] = (acc[book] || 0) + 1;
    return acc;
  }, {});
  const bookOrder = new Map(BIBLE_BOOKS.map((b, i) => [b, i] as const));
  const books = Object.keys(bookCounts).sort((a, b) => {
    const ia = bookOrder.get(a);
    const ib = bookOrder.get(b);
    if (ia !== undefined && ib !== undefined) return ia - ib;
    if (ia !== undefined) return -1;
    if (ib !== undefined) return 1;
    return a.localeCompare(b);
  });
  const bookLogs = selectedBook
    ? devotions
        .filter((d) => getBibleBook(d.scripture) === selectedBook)
        .sort((a, b) => {
          const ca = getChapterVerse(a.scripture);
          const cb = getChapterVerse(b.scripture);
          return ca.chapter - cb.chapter || ca.verse - cb.verse;
        })
    : [];

  const toLocalISO = (d: Date) => {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  };

  const uniqueDates = new Set(
    devotions.map((d) => d.date).filter((d): d is string => !!d)
  );
  const daysActive = uniqueDates.size;

  let currentStreak = 0;
  let longestStreak = 0;
  if (uniqueDates.size > 0) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    let cursor: Date | null = null;
    if (uniqueDates.has(toLocalISO(today))) cursor = today;
    else if (uniqueDates.has(toLocalISO(yesterday))) cursor = yesterday;

    while (cursor && uniqueDates.has(toLocalISO(cursor))) {
      currentStreak++;
      cursor.setDate(cursor.getDate() - 1);
    }

    const sorted = Array.from(uniqueDates).sort();
    let run = 1;
    longestStreak = 1;
    for (let i = 1; i < sorted.length; i++) {
      const prev = new Date(sorted[i - 1]);
      const curr = new Date(sorted[i]);
      const diff = (curr.getTime() - prev.getTime()) / (1000 * 60 * 60 * 24);
      if (Math.round(diff) === 1) {
        run++;
        if (run > longestStreak) longestStreak = run;
      } else {
        run = 1;
      }
    }
  }

  const stats = [
    { label: 'Total Logs', value: devotions.length, icon: BookOpen },
    { label: 'Days Active', value: daysActive, icon: Calendar },
  ];

  return (
    <div className="space-y-4">
      {/* Profile Header */}
      <div className="bg-gradient-to-b from-primary/10 to-transparent px-4 pt-6 pb-4">
        <div className="flex items-center gap-4 mb-3">
          {profile.photo ? (
            <img
              src={profile.photo}
              alt={profile.name}
              className="w-20 h-20 rounded-full object-cover border-2 border-card shadow-sm flex-shrink-0"
            />
          ) : (
            <div className="w-20 h-20 rounded-full bg-primary/20 flex items-center justify-center text-2xl font-medium text-primary border-2 border-card shadow-sm flex-shrink-0">
              {profile.avatar}
            </div>
          )}

          <div className="flex-1 grid grid-cols-3 gap-1 text-center">
            <div>
              <p className="text-base font-semibold text-foreground leading-tight">{devotions.length}</p>
              <p className="text-[10px] uppercase tracking-wide text-muted-foreground mt-0.5">Posts</p>
            </div>
            <button
              type="button"
              onClick={() => onViewFollowList('followers')}
              className="active:opacity-60 transition-opacity"
            >
              <p className="text-base font-semibold text-foreground leading-tight">{social.followers}</p>
              <p className="text-[10px] uppercase tracking-wide text-muted-foreground mt-0.5">Followers</p>
            </button>
            <button
              type="button"
              onClick={() => onViewFollowList('following')}
              className="active:opacity-60 transition-opacity"
            >
              <p className="text-base font-semibold text-foreground leading-tight">{social.following}</p>
              <p className="text-[10px] uppercase tracking-wide text-muted-foreground mt-0.5">Following</p>
            </button>
          </div>
        </div>

        <div className="mb-2">
          <h2 className="text-base font-semibold text-foreground leading-tight">{profile.name}</h2>
          <p className="text-xs text-muted-foreground">@{profile.username}</p>
        </div>

        {profile.bio && (
          <p
            className="text-sm text-foreground leading-snug mb-3"
            style={{ whiteSpace: 'pre-wrap' }}
          >
            {profile.bio}
          </p>
        )}

        <div className="flex items-center gap-1.5 flex-wrap">
          {profile.city && (
            <div className="flex items-center gap-1 text-xs text-muted-foreground bg-card/70 backdrop-blur-sm border border-border rounded-full px-2.5 py-1">
              <MapPin className="w-3 h-3 text-primary" />
              <span className="max-w-[140px] truncate">{profile.city}</span>
            </div>
          )}
          {profile.instagram && (
            <a
              href={`https://instagram.com/${profile.instagram}`}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Instagram @${profile.instagram}`}
              className="w-7 h-7 rounded-full bg-card/70 backdrop-blur-sm border border-border flex items-center justify-center text-primary active:opacity-70 transition-opacity"
            >
              <Instagram className="w-3.5 h-3.5" />
            </a>
          )}
          <button
            onClick={onEditProfile}
            className="ml-auto flex items-center gap-1 text-xs font-medium bg-secondary text-secondary-foreground rounded-full px-3 py-1 active:opacity-80 transition-opacity"
          >
            <Settings className="w-3 h-3" />
            Edit
          </button>
        </div>

        {profile.favoriteVerse && (
          <div className="mt-3 pt-3 border-t border-border/60 flex items-start gap-2">
            <BookOpen className="w-3.5 h-3.5 text-primary flex-shrink-0 mt-0.5" />
            <p className="text-xs italic text-muted-foreground leading-snug">{profile.favoriteVerse}</p>
          </div>
        )}
      </div>

      <div className="px-4 space-y-4">
        {/* Stats Grid */}
        <div className="grid grid-cols-2 gap-3">
          {stats.map((stat, i) => {
            const Icon = stat.icon;
            return (
              <div
                key={i}
                className="bg-gradient-to-br from-card to-secondary/30 border border-border rounded-xl p-3.5 flex items-center gap-3"
              >
                <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                  <Icon className="w-5 h-5 text-primary" />
                </div>
                <div className="min-w-0">
                  <p className="text-xl font-semibold text-foreground leading-none">{stat.value}</p>
                  <p className="text-[11px] text-muted-foreground mt-1 leading-tight">{stat.label}</p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Browse logs by Bible book */}
        <div className="bg-card border border-border rounded-xl">
          <button
            type="button"
            onClick={() => {
              if (books.length === 0) return;
              setBrowseOpen((v) => !v);
            }}
            disabled={books.length === 0}
            className="w-full flex items-center justify-between p-4 disabled:cursor-default"
          >
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                <BookOpen className="w-4 h-4 text-primary" />
              </div>
              <h3 className="text-foreground">Browse by Book</h3>
            </div>
            <div className="flex items-center gap-2">
              {books.length > 0 ? (
                <>
                  <span className="text-xs text-muted-foreground">
                    {books.length} {books.length === 1 ? 'book' : 'books'}
                  </span>
                  <ChevronDown
                    className={`w-4 h-4 text-muted-foreground transition-transform ${
                      browseOpen ? 'rotate-180' : ''
                    }`}
                  />
                </>
              ) : (
                <span className="text-xs text-muted-foreground italic">no logs yet</span>
              )}
            </div>
          </button>

          {browseOpen && books.length > 0 && (
            <div className="px-4 pb-4 border-t border-border/60 pt-3">
              <div className="-mx-4 px-4">
                <div
                  className="flex gap-1.5 overflow-x-auto pb-1 [&::-webkit-scrollbar]:hidden"
                  style={{ scrollbarWidth: 'none' }}
                >
                  {books.map((book) => {
                    const isSel = selectedBook === book;
                    return (
                      <button
                        key={book}
                        type="button"
                        onClick={() => setSelectedBook(isSel ? '' : book)}
                        className={`flex items-center gap-1.5 pl-3 pr-2 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-colors flex-shrink-0 border ${
                          isSel
                            ? 'bg-primary text-primary-foreground border-primary'
                            : 'bg-secondary/40 text-card-foreground border-border active:bg-secondary/70'
                        }`}
                      >
                        <span>{book}</span>
                        <span
                          className={`text-[10px] min-w-[18px] text-center px-1 py-0.5 rounded-full ${
                            isSel ? 'bg-primary-foreground/25' : 'bg-card'
                          }`}
                        >
                          {bookCounts[book]}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {selectedBook ? (
                <div className="mt-3 space-y-1 max-h-56 overflow-y-auto">
                  {bookLogs.map((d) => {
                    const lt = getLogType(d.logType);
                    const LtIcon = lt.icon;
                    return (
                      <button
                        key={d.id}
                        onClick={() => onOpenPost(d.id)}
                        className="w-full text-left flex items-center gap-3 p-2 rounded-lg active:bg-secondary/50 transition-colors"
                      >
                        <div
                          className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
                          style={{
                            backgroundColor: `${lt.color}1f`,
                            color: lt.color,
                          }}
                        >
                          <LtIcon className="w-4 h-4" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-sm text-foreground truncate">{d.scripture}</p>
                          <p className="text-xs text-muted-foreground truncate">{lt.label}</p>
                        </div>
                        <span className="text-xs text-muted-foreground flex-shrink-0 ml-2">
                          {formatPostDate(d.date) ?? d.timestamp}
                        </span>
                      </button>
                    );
                  })}
                </div>
              ) : (
                <p className="text-xs text-muted-foreground italic mt-3 text-center">
                  Tap a book to see your logs
                </p>
              )}
            </div>
          )}
        </div>

        {/* Weekly Progress */}
        {(() => {
          const today = new Date();
          today.setHours(0, 0, 0, 0);
          const dayOfWeek = today.getDay(); // 0=Sun, 1=Mon, ..., 6=Sat
          const daysFromMonday = (dayOfWeek + 6) % 7;
          const monday = new Date(today);
          monday.setDate(monday.getDate() - daysFromMonday);
          const labels = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
          const week = labels.map((label, i) => {
            const date = new Date(monday);
            date.setDate(monday.getDate() + i);
            const iso = toLocalISO(date);
            return {
              label,
              completed: uniqueDates.has(iso),
              isToday: iso === toLocalISO(today),
              isFuture: date > today,
            };
          });
          const completedCount = week.filter((d) => d.completed).length;
          return (
            <div className="bg-card border border-border rounded-xl p-4">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-foreground">This Week</h3>
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-1.5">
                    <Flame className="w-4 h-4 text-primary" />
                    <div className="text-right leading-tight">
                      <p className="text-sm font-semibold text-foreground">{currentStreak}</p>
                      <p className="text-[9px] uppercase tracking-wide text-muted-foreground">Current</p>
                    </div>
                  </div>
                  <div className="w-px h-7 bg-border" />
                  <div className="flex items-center gap-1.5">
                    <Flame className="w-4 h-4 text-muted-foreground" />
                    <div className="text-right leading-tight">
                      <p className="text-sm font-semibold text-foreground">{longestStreak}</p>
                      <p className="text-[9px] uppercase tracking-wide text-muted-foreground">Longest</p>
                    </div>
                  </div>
                </div>
              </div>
              <div className="flex gap-2 mb-2">
                {week.map((d, i) => (
                  <div key={i} className="flex-1 text-center">
                    <div
                      className={`h-12 rounded-md mb-1 ${
                        d.completed ? 'bg-primary' : d.isFuture ? 'bg-muted/50' : 'bg-muted'
                      } ${d.isToday ? 'ring-2 ring-primary/40' : ''}`}
                    />
                    <p className="text-xs text-muted-foreground">{d.label}</p>
                  </div>
                ))}
              </div>
              <p className="text-sm text-muted-foreground text-center mt-3">
                {completedCount} of 7 days completed
              </p>
            </div>
          );
        })()}

        {/* Your Feed */}
        <div>
          <h3 className="text-foreground mb-1">Your Feed</h3>
          {devotions.length === 0 ? (
            <div className="bg-card border border-border rounded-lg p-8 text-center">
              <BookOpen className="w-10 h-10 text-muted-foreground mx-auto mb-3" />
              <p className="text-foreground mb-1">No logs yet</p>
              <p className="text-sm text-muted-foreground">
                Your devotions, sermon notes, and other logs will appear here
              </p>
            </div>
          ) : (
            <DevotionFeed
              devotions={devotions}
              onOpenPost={onOpenPost}
              currentUserName={profile.name}
              onDeletePost={onDeletePost}
              onViewProfile={onViewProfile}
              onToggleLike={onToggleLike}
            />
          )}
        </div>
      </div>
    </div>
  );
}
