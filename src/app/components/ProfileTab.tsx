import { BookOpen, ChevronDown, Flame, Instagram, LogOut, MapPin, Settings, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { UserProfile } from './EditProfile';
import { DevotionFeed } from './DevotionFeed';
import { Devotion } from './DevotionCard';
import { LOG_TYPES, LogType } from './logTypes';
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

interface ProfileTabProps {
  profile: UserProfile;
  onEditProfile: () => void;
  onSignOut: () => void;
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
  onSignOut,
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

  const INITIAL_FEED_COUNT = 3;
  const FEED_LOAD_STEP = 5;
  const [visibleFeedCount, setVisibleFeedCount] = useState(INITIAL_FEED_COUNT);
  const [bookFilter, setBookFilter] = useState<string | null>(null);
  const [typeFilter, setTypeFilter] = useState<LogType | null>(null);
  const [bookFilterOpen, setBookFilterOpen] = useState(false);
  const [typeFilterOpen, setTypeFilterOpen] = useState(false);

  // Each facet's counts respect the OTHER active filter so the dropdown only
  // offers options that will actually return results.
  const devotionsForBookFacet = typeFilter
    ? devotions.filter((d) => d.logType === typeFilter)
    : devotions;
  const bookCounts = devotionsForBookFacet.reduce<Record<string, number>>((acc, d) => {
    const book = getBibleBook(d.scripture);
    if (book) acc[book] = (acc[book] || 0) + 1;
    return acc;
  }, {});
  // Canonical Bible ordering for the books dropdown (Genesis → Revelation),
  // falling back to alphabetical for anything unrecognized.
  const bookOrder = new Map(BIBLE_BOOKS.map((b, i) => [b, i] as const));
  const books = Object.keys(bookCounts).sort((a, b) => {
    const ia = bookOrder.get(a as (typeof BIBLE_BOOKS)[number]);
    const ib = bookOrder.get(b as (typeof BIBLE_BOOKS)[number]);
    if (ia !== undefined && ib !== undefined) return ia - ib;
    if (ia !== undefined) return -1;
    if (ib !== undefined) return 1;
    return a.localeCompare(b);
  });

  const devotionsForTypeFacet = bookFilter
    ? devotions.filter((d) => getBibleBook(d.scripture) === bookFilter)
    : devotions;
  const typeCounts = devotionsForTypeFacet.reduce<Partial<Record<LogType, number>>>(
    (acc, d) => {
      if (d.logType) acc[d.logType] = (acc[d.logType] ?? 0) + 1;
      return acc;
    },
    {},
  );
  const availableTypes = LOG_TYPES.filter((t) => (typeCounts[t.id] ?? 0) > 0);

  const filteredDevotions = devotions.filter(
    (d) =>
      (!bookFilter || getBibleBook(d.scripture) === bookFilter) &&
      (!typeFilter || d.logType === typeFilter),
  );

  // Reset pagination whenever a filter changes so a long original feed
  // doesn't leave "Show more" pre-tapped for a small filtered list.
  useEffect(() => {
    setVisibleFeedCount(INITIAL_FEED_COUNT);
  }, [bookFilter, typeFilter]);

  const typeLabel = typeFilter
    ? LOG_TYPES.find((t) => t.id === typeFilter)?.label ?? 'All types'
    : 'All types';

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
          <div className="flex items-center justify-between gap-2 mb-2 flex-wrap">
            <h3 className="text-foreground">
              Your Feed
              {daysActive > 0 && (
                <span className="text-sm font-normal text-muted-foreground ml-1.5">
                  · {daysActive} {daysActive === 1 ? 'day' : 'days'} active
                </span>
              )}
            </h3>
            {devotions.length > 0 && (
              <div className="flex items-center gap-1.5">
                {books.length > 0 && (
                  <div className="relative">
                    <button
                      type="button"
                      onClick={() => {
                        setBookFilterOpen((v) => !v);
                        setTypeFilterOpen(false);
                      }}
                      className="flex items-center gap-1.5 px-3 py-1.5 bg-secondary/50 border border-border rounded-full text-xs font-medium text-card-foreground active:bg-secondary/70 transition-colors"
                    >
                      <span>{bookFilter ?? 'All books'}</span>
                      <ChevronDown
                        className={`w-3 h-3 transition-transform ${
                          bookFilterOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </button>
                    {bookFilterOpen && (
                      <>
                        <div
                          className="fixed inset-0 z-20"
                          onClick={() => setBookFilterOpen(false)}
                        />
                        <div className="absolute right-0 top-full mt-1 z-30 bg-card border border-border rounded-lg shadow-lg max-h-64 overflow-y-auto min-w-[180px]">
                          <button
                            type="button"
                            onClick={() => {
                              setBookFilter(null);
                              setBookFilterOpen(false);
                            }}
                            className={`w-full text-left px-3 py-2 text-sm flex items-center justify-between active:bg-secondary/40 ${
                              bookFilter === null
                                ? 'text-primary font-medium'
                                : 'text-card-foreground'
                            }`}
                          >
                            <span>All books</span>
                            <span className="text-xs text-muted-foreground ml-2">
                              {devotionsForBookFacet.length}
                            </span>
                          </button>
                          <div className="h-px bg-border" />
                          {books.map((b) => (
                            <button
                              key={b}
                              type="button"
                              onClick={() => {
                                setBookFilter(b);
                                setBookFilterOpen(false);
                              }}
                              className={`w-full text-left px-3 py-2 text-sm flex items-center justify-between active:bg-secondary/40 ${
                                bookFilter === b
                                  ? 'text-primary font-medium'
                                  : 'text-card-foreground'
                              }`}
                            >
                              <span>{b}</span>
                              <span className="text-xs text-muted-foreground ml-2">
                                {bookCounts[b]}
                              </span>
                            </button>
                          ))}
                        </div>
                      </>
                    )}
                  </div>
                )}
                {availableTypes.length > 0 && (
                  <div className="relative">
                    <button
                      type="button"
                      onClick={() => {
                        setTypeFilterOpen((v) => !v);
                        setBookFilterOpen(false);
                      }}
                      className="flex items-center gap-1.5 px-3 py-1.5 bg-secondary/50 border border-border rounded-full text-xs font-medium text-card-foreground active:bg-secondary/70 transition-colors"
                    >
                      <span>{typeLabel}</span>
                      <ChevronDown
                        className={`w-3 h-3 transition-transform ${
                          typeFilterOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </button>
                    {typeFilterOpen && (
                      <>
                        <div
                          className="fixed inset-0 z-20"
                          onClick={() => setTypeFilterOpen(false)}
                        />
                        <div className="absolute right-0 top-full mt-1 z-30 bg-card border border-border rounded-lg shadow-lg max-h-64 overflow-y-auto min-w-[180px]">
                          <button
                            type="button"
                            onClick={() => {
                              setTypeFilter(null);
                              setTypeFilterOpen(false);
                            }}
                            className={`w-full text-left px-3 py-2 text-sm flex items-center justify-between active:bg-secondary/40 ${
                              typeFilter === null
                                ? 'text-primary font-medium'
                                : 'text-card-foreground'
                            }`}
                          >
                            <span>All types</span>
                            <span className="text-xs text-muted-foreground ml-2">
                              {devotionsForTypeFacet.length}
                            </span>
                          </button>
                          <div className="h-px bg-border" />
                          {availableTypes.map((t) => (
                            <button
                              key={t.id}
                              type="button"
                              onClick={() => {
                                setTypeFilter(t.id);
                                setTypeFilterOpen(false);
                              }}
                              className={`w-full text-left px-3 py-2 text-sm flex items-center justify-between active:bg-secondary/40 ${
                                typeFilter === t.id
                                  ? 'text-primary font-medium'
                                  : 'text-card-foreground'
                              }`}
                            >
                              <span className="flex items-center gap-2">
                                <span
                                  className="w-1.5 h-1.5 rounded-full"
                                  style={{ backgroundColor: t.color }}
                                />
                                {t.label}
                              </span>
                              <span className="text-xs text-muted-foreground ml-2">
                                {typeCounts[t.id]}
                              </span>
                            </button>
                          ))}
                        </div>
                      </>
                    )}
                  </div>
                )}
                {(bookFilter || typeFilter) && (
                  <button
                    type="button"
                    onClick={() => {
                      setBookFilter(null);
                      setTypeFilter(null);
                      setBookFilterOpen(false);
                      setTypeFilterOpen(false);
                    }}
                    aria-label="Clear filters"
                    className="flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-muted-foreground active:text-foreground transition-colors"
                  >
                    <X className="w-3 h-3" />
                    Clear
                  </button>
                )}
              </div>
            )}
          </div>
          {devotions.length === 0 ? (
            <div className="bg-card border border-border rounded-lg p-8 text-center">
              <BookOpen className="w-10 h-10 text-muted-foreground mx-auto mb-3" />
              <p className="text-foreground mb-1">No logs yet</p>
              <p className="text-sm text-muted-foreground">
                Your devotions, sermon notes, and other logs will appear here
              </p>
            </div>
          ) : filteredDevotions.length === 0 ? (
            <div className="bg-card border border-border rounded-lg p-6 text-center">
              <p className="text-sm text-muted-foreground">
                No logs match these filters.
              </p>
              <button
                type="button"
                onClick={() => {
                  setBookFilter(null);
                  setTypeFilter(null);
                }}
                className="text-xs text-primary mt-1 active:opacity-70"
              >
                Clear filters
              </button>
            </div>
          ) : (
            <>
              <DevotionFeed
                devotions={filteredDevotions.slice(0, visibleFeedCount)}
                onOpenPost={onOpenPost}
                currentUserName={profile.name}
                onDeletePost={onDeletePost}
                onViewProfile={onViewProfile}
                onToggleLike={onToggleLike}
              />
              {visibleFeedCount < filteredDevotions.length && (
                <button
                  type="button"
                  onClick={() =>
                    setVisibleFeedCount((n) =>
                      Math.min(n + FEED_LOAD_STEP, filteredDevotions.length),
                    )
                  }
                  className="w-full mt-3 px-4 py-2.5 text-sm font-medium text-primary bg-card border border-border rounded-lg active:opacity-70 transition-opacity"
                >
                  Show more ({filteredDevotions.length - visibleFeedCount} remaining)
                </button>
              )}
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => {
            if (window.confirm('Sign out of Selah?')) onSignOut();
          }}
          className="w-full flex items-center justify-center gap-2 px-4 py-3 mt-2 text-sm text-muted-foreground active:text-destructive transition-colors"
        >
          <LogOut className="w-4 h-4" />
          Sign Out
        </button>
      </div>
    </div>
  );
}
