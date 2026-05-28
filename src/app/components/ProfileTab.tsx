import { Settings, BookOpen, Calendar, MapPin, Instagram, Flame, Coffee } from 'lucide-react';
import { useState } from 'react';
import { UserProfile } from './EditProfile';
import { DevotionFeed } from './DevotionFeed';
import { Devotion, formatPostDate } from './DevotionCard';
import { getLogType } from './logTypes';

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
  onEditPost?: (devotionId: string) => void;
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
  onEditPost,
  onViewProfile,
  onViewFollowList,
  onToggleLike,
}: ProfileTabProps) {
  const social = {
    followers: profile.followers?.length ?? 0,
    following: profile.following?.length ?? 0,
  };

  const [selectedBook, setSelectedBook] = useState('');

  const bookCounts = devotions.reduce<Record<string, number>>((acc, d) => {
    const book = getBibleBook(d.scripture);
    if (book) acc[book] = (acc[book] || 0) + 1;
    return acc;
  }, {});
  const books = Object.keys(bookCounts).sort((a, b) => a.localeCompare(b));
  const bookLogs = selectedBook
    ? devotions
        .filter((d) => getBibleBook(d.scripture) === selectedBook)
        .sort((a, b) => {
          const ca = getChapterVerse(a.scripture);
          const cb = getChapterVerse(b.scripture);
          return ca.chapter - cb.chapter || ca.verse - cb.verse;
        })
    : [];

  const quietTimes = devotions.filter((d) => d.logType === 'quiet-time').length;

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
  }

  const stats = [
    { label: 'Quiet Times', value: quietTimes, icon: Coffee },
    { label: 'Total Logs', value: devotions.length, icon: BookOpen },
    { label: 'Current Streak', value: currentStreak, icon: Flame },
    { label: 'Days Active', value: daysActive, icon: Calendar },
  ];

  return (
    <div className="space-y-4">
      {/* Profile Header */}
      <div className="bg-gradient-to-br from-primary/20 to-primary/10 px-4 pt-8 pb-6">
        <div className="flex flex-col items-center">
          {profile.photo ? (
            <img
              src={profile.photo}
              alt={profile.name}
              className="w-24 h-24 rounded-full object-cover mb-3 border-4 border-card"
            />
          ) : (
            <div className="w-24 h-24 rounded-full bg-primary/20 flex items-center justify-center text-3xl text-primary mb-3 border-4 border-card">
              {profile.avatar}
            </div>
          )}
          <h2 className="text-xl text-foreground mb-1">{profile.name}</h2>
          <p className="text-sm text-muted-foreground">@{profile.username}</p>

          {profile.bio && (
            <p className="text-sm text-foreground text-center max-w-xs mt-2">
              {profile.bio}
            </p>
          )}

          {/* Followers / Following */}
          <div className="flex items-stretch gap-8 mt-4 mb-5">
            <button
              type="button"
              onClick={() => onViewFollowList('followers')}
              className="text-center active:opacity-70 transition-opacity"
            >
              <p className="text-lg font-medium text-foreground">{social.followers}</p>
              <p className="text-xs text-muted-foreground">Followers</p>
            </button>
            <div className="w-px bg-border" />
            <button
              type="button"
              onClick={() => onViewFollowList('following')}
              className="text-center active:opacity-70 transition-opacity"
            >
              <p className="text-lg font-medium text-foreground">{social.following}</p>
              <p className="text-xs text-muted-foreground">Following</p>
            </button>
          </div>

          {/* Consolidated details */}
          <div className="w-full max-w-xs bg-card/60 backdrop-blur-sm rounded-xl border border-border p-4 space-y-3">
            {(profile.city || profile.instagram) && (
              <div className="space-y-2">
                {profile.city && (
                  <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
                    <MapPin className="w-4 h-4 text-primary flex-shrink-0" />
                    <span className="truncate">{profile.city}</span>
                  </div>
                )}
                {profile.instagram && (
                  <a
                    href={`https://instagram.com/${profile.instagram}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-center gap-2 text-sm text-primary"
                  >
                    <Instagram className="w-4 h-4 flex-shrink-0" />
                    <span className="truncate">@{profile.instagram}</span>
                  </a>
                )}
              </div>
            )}

            {profile.favoriteVerse && (
              <div
                className={
                  profile.city || profile.instagram
                    ? 'pt-3 border-t border-border'
                    : ''
                }
              >
                <p className="text-[10px] uppercase tracking-wide text-muted-foreground mb-1">
                  Favorite Verse
                </p>
                <p className="text-sm text-foreground font-medium">
                  {profile.favoriteVerse}
                </p>
              </div>
            )}

            <button
              onClick={onEditProfile}
              className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-secondary text-secondary-foreground rounded-lg active:opacity-80 transition-opacity"
            >
              <Settings className="w-4 h-4" />
              Edit Profile
            </button>
          </div>
        </div>
      </div>

      <div className="px-4 space-y-4">
        {/* Stats Grid */}
        <div className="grid grid-cols-2 gap-3">
          {stats.map((stat, i) => {
            const Icon = stat.icon;
            return (
              <div
                key={i}
                className="bg-card border border-border rounded-lg p-3 text-center"
              >
                <Icon className="w-5 h-5 text-primary mx-auto mb-1.5" />
                <p className="text-xl font-medium text-foreground mb-0.5">{stat.value}</p>
                <p className="text-xs text-muted-foreground leading-tight">{stat.label}</p>
              </div>
            );
          })}
        </div>

        {/* Browse logs by Bible book */}
        <div className="bg-card border border-border rounded-lg p-4">
          <h3 className="text-foreground mb-3">Browse by Book</h3>
          {books.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              Log a devotion to browse it here by book.
            </p>
          ) : (
            <>
              <select
                value={selectedBook}
                onChange={(e) => setSelectedBook(e.target.value)}
                className="w-full px-3 py-2 bg-input-background border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary"
              >
                <option value="">Choose a book…</option>
                {books.map((book) => (
                  <option key={book} value={book}>
                    {book} ({bookCounts[book]})
                  </option>
                ))}
              </select>

              {selectedBook && (
                <div className="mt-3 space-y-1 max-h-64 overflow-y-auto">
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
                          <p className="text-sm text-foreground truncate">
                            {d.scripture}
                          </p>
                          <p className="text-xs text-muted-foreground truncate">
                            {lt.label}
                          </p>
                        </div>
                        <span className="text-xs text-muted-foreground flex-shrink-0 ml-2">
                          {formatPostDate(d.date) ?? d.timestamp}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </>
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
            <div className="bg-card border border-border rounded-lg p-4">
              <h3 className="text-foreground mb-3">This Week</h3>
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
              onEditPost={onEditPost}
              onViewProfile={onViewProfile}
              onToggleLike={onToggleLike}
            />
          )}
        </div>
      </div>
    </div>
  );
}
