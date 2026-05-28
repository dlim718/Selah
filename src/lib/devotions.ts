import {
  addDoc,
  arrayRemove,
  arrayUnion,
  collection,
  deleteDoc,
  deleteField,
  doc,
  getDoc,
  increment,
  onSnapshot,
  query,
  serverTimestamp,
  Timestamp,
  updateDoc,
  where,
} from 'firebase/firestore'
import { db } from './firebase'

export interface StoredDevotion {
  id: string
  authorId: string
  author: string
  authorAvatar: string
  authorPhoto?: string
  scripture: string
  reflection: string
  logType?: string
  date?: string
  location?: string
  resources?: string
  taggedFriends?: { id: string; name: string }[]
  photos?: string[]
  likedBy: string[]
  commentCount: number
  createdAt: Timestamp | null
}

export interface StoredComment {
  id: string
  authorId: string
  author: string
  authorAvatar: string
  authorPhoto?: string
  text: string
  parentId?: string
  likedBy: string[]
  createdAt: Timestamp | null
}

export interface CreateDevotionInput {
  authorId: string
  author: string
  authorAvatar: string
  authorPhoto?: string
  scripture: string
  reflection: string
  logType?: string
  date?: string
  location?: string
  resources?: string
  taggedFriends?: { id: string; name: string }[]
  photos?: string[]
}

export async function createDevotion(input: CreateDevotionInput) {
  const data: Record<string, unknown> = {
    authorId: input.authorId,
    author: input.author,
    authorAvatar: input.authorAvatar,
    scripture: input.scripture,
    reflection: input.reflection,
    likedBy: [],
    commentCount: 0,
    createdAt: serverTimestamp(),
  }
  if (input.authorPhoto) data.authorPhoto = input.authorPhoto
  if (input.logType) data.logType = input.logType
  if (input.date) data.date = input.date
  if (input.location) data.location = input.location
  if (input.resources) data.resources = input.resources
  if (input.taggedFriends && input.taggedFriends.length > 0)
    data.taggedFriends = input.taggedFriends
  if (input.photos && input.photos.length > 0) data.photos = input.photos

  const ref = await addDoc(collection(db, 'devotions'), data)

  if (input.taggedFriends && input.taggedFriends.length > 0) {
    const { createNotification } = await import('./notifications')
    await Promise.all(
      input.taggedFriends
        .filter((f) => f.id && f.id !== input.authorId)
        .map((f) =>
          createNotification({
            userId: f.id,
            actorId: input.authorId,
            type: 'tag',
            title: `${input.author} tagged you in a post`,
            message: input.scripture,
            postId: ref.id,
          })
        )
    )
  }

  return ref.id
}

export async function deleteDevotion(devotionId: string) {
  const ref = doc(db, 'devotions', devotionId)
  const snap = await getDoc(ref)
  const photos: string[] = snap.exists() && Array.isArray((snap.data() as any).photos)
    ? (snap.data() as any).photos
    : []
  await deleteDoc(ref)
  if (photos.length > 0) {
    const { deleteDevotionPhoto } = await import('./photos')
    await Promise.all(photos.map((url) => deleteDevotionPhoto(url)))
  }
}

export interface UpdateDevotionInput {
  scripture: string
  reflection: string
  logType?: string
  date?: string
  location?: string
  resources?: string
  taggedFriends?: { id: string; name: string }[]
  photos?: string[]
}

export async function updateDevotion(args: {
  devotionId: string
  authorId: string
  author: string
  input: UpdateDevotionInput
}) {
  const ref = doc(db, 'devotions', args.devotionId)
  const snap = await getDoc(ref)
  if (!snap.exists()) throw new Error('Post no longer exists.')
  const existing = snap.data() as any
  if (existing.authorId !== args.authorId) {
    throw new Error('You can only edit your own posts.')
  }

  // For optional fields, write the new value or clear the field entirely
  // (deleteField) so empty strings don't linger in Firestore.
  const patch: Record<string, unknown> = {
    scripture: args.input.scripture,
    reflection: args.input.reflection,
    logType: args.input.logType ?? deleteField(),
    date: args.input.date ?? deleteField(),
    location: args.input.location ?? deleteField(),
    resources: args.input.resources ?? deleteField(),
    taggedFriends:
      args.input.taggedFriends && args.input.taggedFriends.length > 0
        ? args.input.taggedFriends
        : deleteField(),
    photos:
      args.input.photos && args.input.photos.length > 0 ? args.input.photos : deleteField(),
    editedAt: serverTimestamp(),
  }

  await updateDoc(ref, patch)

  // Notify anyone newly tagged in this edit (skip people who were already
  // tagged on the original post — they got their notification at create time).
  const previousTagIds = new Set<string>(
    Array.isArray(existing.taggedFriends)
      ? existing.taggedFriends.map((f: any) => f.id).filter(Boolean)
      : []
  )
  const newlyTagged = (args.input.taggedFriends ?? []).filter(
    (f) => f.id && f.id !== args.authorId && !previousTagIds.has(f.id)
  )
  if (newlyTagged.length > 0) {
    const { createNotification } = await import('./notifications')
    await Promise.all(
      newlyTagged.map((f) =>
        createNotification({
          userId: f.id,
          actorId: args.authorId,
          type: 'tag',
          title: `${args.author} tagged you in a post`,
          message: args.input.scripture,
          postId: args.devotionId,
        })
      )
    )
  }
}

/**
 * Subscribe to all devotions whose author is in the provided list.
 * Firestore's `in` operator supports up to 30 values; if the caller has more,
 * we just take the first 30. (Sharding is left for later.)
 */
export async function getDevotion(id: string): Promise<StoredDevotion | null> {
  const snap = await getDoc(doc(db, 'devotions', id))
  if (!snap.exists()) return null
  const data = snap.data() as any
  return {
    id: snap.id,
    authorId: data.authorId,
    author: data.author ?? '',
    authorAvatar: data.authorAvatar ?? '',
    authorPhoto: data.authorPhoto,
    scripture: data.scripture ?? '',
    reflection: data.reflection ?? '',
    logType: data.logType,
    date: data.date,
    location: data.location,
    resources: data.resources,
    taggedFriends: data.taggedFriends,
    photos: data.photos,
    likedBy: Array.isArray(data.likedBy) ? data.likedBy : [],
    commentCount: typeof data.commentCount === 'number' ? data.commentCount : 0,
    createdAt: data.createdAt ?? null,
  }
}

export function subscribeFeed(
  authorIds: string[],
  onChange: (devotions: StoredDevotion[]) => void
) {
  if (authorIds.length === 0) {
    onChange([])
    return () => {}
  }
  const ids = authorIds.slice(0, 30)
  const q = query(collection(db, 'devotions'), where('authorId', 'in', ids))
  return onSnapshot(
    q,
    (snap) => {
      const list: StoredDevotion[] = snap.docs.map((d) => {
        const data = d.data() as any
        return {
          id: d.id,
          authorId: data.authorId,
          author: data.author ?? '',
          authorAvatar: data.authorAvatar ?? '',
          authorPhoto: data.authorPhoto,
          scripture: data.scripture ?? '',
          reflection: data.reflection ?? '',
          logType: data.logType,
          date: data.date,
          location: data.location,
          resources: data.resources,
          taggedFriends: data.taggedFriends,
          photos: data.photos,
          likedBy: Array.isArray(data.likedBy) ? data.likedBy : [],
          commentCount: typeof data.commentCount === 'number' ? data.commentCount : 0,
          createdAt: data.createdAt ?? null,
        }
      })
      list.sort((a, b) => {
        const aMs = a.createdAt?.toMillis() ?? 0
        const bMs = b.createdAt?.toMillis() ?? 0
        return bMs - aMs
      })
      onChange(list)
    },
    (err) => {
      console.error('Feed subscription error:', err)
    }
  )
}

export async function toggleLike(args: {
  devotionId: string
  uid: string
  liked: boolean
  postAuthorId: string
  actorName: string
}) {
  await updateDoc(doc(db, 'devotions', args.devotionId), {
    likedBy: args.liked ? arrayUnion(args.uid) : arrayRemove(args.uid),
  })
  if (args.liked && args.uid !== args.postAuthorId) {
    const { createNotification } = await import('./notifications')
    await createNotification({
      userId: args.postAuthorId,
      actorId: args.uid,
      type: 'like',
      title: `${args.actorName} liked your post`,
      message: '',
      postId: args.devotionId,
    })
  }
}

export async function addComment(args: {
  devotionId: string
  authorId: string
  author: string
  authorAvatar: string
  authorPhoto?: string
  text: string
  postAuthorId: string
  parentId?: string
  parentAuthorId?: string
}) {
  const data: Record<string, unknown> = {
    authorId: args.authorId,
    author: args.author,
    authorAvatar: args.authorAvatar,
    text: args.text,
    likedBy: [],
    createdAt: serverTimestamp(),
  }
  if (args.authorPhoto) data.authorPhoto = args.authorPhoto
  if (args.parentId) data.parentId = args.parentId
  await addDoc(collection(db, 'devotions', args.devotionId, 'comments'), data)
  await updateDoc(doc(db, 'devotions', args.devotionId), {
    commentCount: increment(1),
  })

  const { createNotification } = await import('./notifications')
  const snippet = args.text.length > 80 ? `${args.text.slice(0, 80)}…` : args.text

  if (args.parentId && args.parentAuthorId && args.parentAuthorId !== args.authorId) {
    await createNotification({
      userId: args.parentAuthorId,
      actorId: args.authorId,
      type: 'reply',
      title: `${args.author} replied to your comment`,
      message: snippet,
      postId: args.devotionId,
    })
  } else if (!args.parentId && args.authorId !== args.postAuthorId) {
    await createNotification({
      userId: args.postAuthorId,
      actorId: args.authorId,
      type: 'comment',
      title: `${args.author} commented on your post`,
      message: snippet,
      postId: args.devotionId,
    })
  }

  // Notify anyone tagged on the post (other than the actor, the post author,
  // and the parent comment author — they've already been notified above).
  try {
    const postSnap = await getDoc(doc(db, 'devotions', args.devotionId))
    const taggedFriends = (postSnap.data() as any)?.taggedFriends
    if (Array.isArray(taggedFriends) && taggedFriends.length > 0) {
      const skip = new Set([args.authorId, args.postAuthorId])
      if (args.parentAuthorId) skip.add(args.parentAuthorId)
      const recipients = taggedFriends
        .map((f: any) => f?.id)
        .filter((id: unknown): id is string => typeof id === 'string' && id.length > 0 && !skip.has(id))
      const uniqueRecipients = Array.from(new Set(recipients))
      await Promise.all(
        uniqueRecipients.map((uid) =>
          createNotification({
            userId: uid,
            actorId: args.authorId,
            type: 'tagged_post_comment',
            title: `${args.author} commented on a post you're tagged in`,
            message: snippet,
            postId: args.devotionId,
          })
        )
      )
    }
  } catch (err) {
    console.error('Failed to notify tagged friends:', err)
  }
}

export async function toggleCommentLike(args: {
  devotionId: string
  commentId: string
  uid: string
  liked: boolean
  commentAuthorId: string
  actorName: string
}) {
  await updateDoc(
    doc(db, 'devotions', args.devotionId, 'comments', args.commentId),
    {
      likedBy: args.liked ? arrayUnion(args.uid) : arrayRemove(args.uid),
    }
  )
  if (args.liked && args.uid !== args.commentAuthorId) {
    const { createNotification } = await import('./notifications')
    await createNotification({
      userId: args.commentAuthorId,
      actorId: args.uid,
      type: 'like',
      title: `${args.actorName} liked your comment`,
      message: '',
      postId: args.devotionId,
    })
  }
}

export async function deleteComment(devotionId: string, commentId: string) {
  await deleteDoc(doc(db, 'devotions', devotionId, 'comments', commentId))
  await updateDoc(doc(db, 'devotions', devotionId), {
    commentCount: increment(-1),
  })
}

export function subscribeComments(
  devotionId: string,
  onChange: (comments: StoredComment[]) => void
) {
  const q = query(collection(db, 'devotions', devotionId, 'comments'))
  return onSnapshot(
    q,
    (snap) => {
      const list: StoredComment[] = snap.docs.map((d) => {
        const data = d.data() as any
        return {
          id: d.id,
          authorId: data.authorId,
          author: data.author ?? '',
          authorAvatar: data.authorAvatar ?? '',
          authorPhoto: data.authorPhoto,
          text: data.text ?? '',
          parentId: data.parentId,
          likedBy: Array.isArray(data.likedBy) ? data.likedBy : [],
          createdAt: data.createdAt ?? null,
        }
      })
      list.sort((a, b) => {
        const aMs = a.createdAt?.toMillis() ?? 0
        const bMs = b.createdAt?.toMillis() ?? 0
        return aMs - bMs
      })
      onChange(list)
    },
    (err) => console.error('Comments subscription error:', err)
  )
}

/**
 * Compute the current consecutive-day streak from a list of local-ISO
 * (yyyy-mm-dd) devotion dates. A streak is "current" if today or yesterday
 * has an entry — that way a user looking at their profile after midnight
 * but before logging hasn't lost their streak yet.
 */
export function computeStreak(dates: (string | undefined)[]): number {
  const unique = new Set(dates.filter((d): d is string => !!d))
  if (unique.size === 0) return 0

  const toLocalISO = (d: Date) => {
    const y = d.getFullYear()
    const m = String(d.getMonth() + 1).padStart(2, '0')
    const day = String(d.getDate()).padStart(2, '0')
    return `${y}-${m}-${day}`
  }

  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const yesterday = new Date(today)
  yesterday.setDate(yesterday.getDate() - 1)

  let cursor: Date | null = null
  if (unique.has(toLocalISO(today))) cursor = today
  else if (unique.has(toLocalISO(yesterday))) cursor = yesterday

  let streak = 0
  while (cursor && unique.has(toLocalISO(cursor))) {
    streak++
    cursor.setDate(cursor.getDate() - 1)
  }
  return streak
}

export function formatDevotionTime(ts: Timestamp | null): string {
  if (!ts) return 'Just now'
  const date = ts.toDate()
  const diffMs = Date.now() - date.getTime()
  const minutes = Math.floor(diffMs / 60000)
  if (minutes < 1) return 'Just now'
  if (minutes < 60) return `${minutes}m ago`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours}h ago`
  const days = Math.floor(hours / 24)
  if (days < 7) return `${days}d ago`
  return date.toLocaleDateString()
}
