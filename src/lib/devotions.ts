import {
  addDoc,
  arrayRemove,
  arrayUnion,
  collection,
  deleteDoc,
  doc,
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
  await deleteDoc(doc(db, 'devotions', devotionId))
}

/**
 * Subscribe to all devotions whose author is in the provided list.
 * Firestore's `in` operator supports up to 30 values; if the caller has more,
 * we just take the first 30. (Sharding is left for later.)
 */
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
