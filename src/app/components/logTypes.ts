import { BookOpen, Coffee, Church, Book, Users } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

export type LogType =
  | 'daily-devotion'
  | 'quiet-time'
  | 'sermon-notes'
  | 'bible-study'
  | 'prayer-time';

export interface LogTypeMeta {
  id: LogType;
  label: string;
  icon: LucideIcon;
  color: string;
}

// Quiet Time is intentionally first — the app prioritizes quiet times.
export const LOG_TYPES: LogTypeMeta[] = [
  { id: 'quiet-time', label: 'Quiet Time', icon: Coffee, color: '#f59e0b' },
  { id: 'daily-devotion', label: 'Daily Devotion', icon: BookOpen, color: '#7c3aed' },
  { id: 'sermon-notes', label: 'Sermon Notes', icon: Church, color: '#0ea5e9' },
  { id: 'bible-study', label: 'Bible Study', icon: Book, color: '#10b981' },
  { id: 'prayer-time', label: 'Prayer Time', icon: Users, color: '#ec4899' },
];

/** Resolve a log type's display metadata, defaulting to Daily Devotion. */
export function getLogType(id?: LogType): LogTypeMeta {
  return LOG_TYPES.find((t) => t.id === id) ?? LOG_TYPES[0];
}
