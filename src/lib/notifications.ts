import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  serverTimestamp,
  Timestamp,
  updateDoc,
  where,
} from 'firebase/firestore'
import { db } from './firebase'

export type StoredNotificationType =
  | 'follow'
  | 'follow_back'
  | 'follow_request'
  | 'follow_accepted'
  | 'event_invite'
  | 'event_reminder'
  | 'event_update'
  | 'event_cancelled'
  | 'like'
  | 'comment'
  | 'reply'
  | 'tagged_post_comment'
  | 'friend_request'
  | 'tag'

export interface StoredNotification {
  id: string
  userId: string
  type: StoredNotificationType
  title: string
  message: string
  read: boolean
  actorId?: string
  eventId?: string
  postId?: string
  createdAt: Timestamp | null
}

export async function createNotification(input: {
  userId: string
  type: StoredNotificationType
  title: string
  message: string
  actorId?: string
  eventId?: string
  postId?: string
}) {
  await addDoc(collection(db, 'notifications'), {
    ...input,
    read: false,
    createdAt: serverTimestamp(),
  })
}

export function subscribeToNotifications(
  uid: string,
  onChange: (notifications: StoredNotification[]) => void
) {
  const q = query(collection(db, 'notifications'), where('userId', '==', uid))
  return onSnapshot(
    q,
    (snap) => {
      const list: StoredNotification[] = snap.docs.map((d) => {
        const data = d.data() as any
        return {
          id: d.id,
          userId: data.userId,
          type: data.type,
          title: data.title,
          message: data.message,
          read: !!data.read,
          actorId: data.actorId,
          eventId: data.eventId,
          postId: data.postId,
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
      console.error('Notifications subscription error:', err)
    }
  )
}

export async function markNotificationRead(notificationId: string) {
  await updateDoc(doc(db, 'notifications', notificationId), { read: true })
}

export async function deleteNotification(notificationId: string) {
  await deleteDoc(doc(db, 'notifications', notificationId))
}

export function formatNotificationTime(ts: Timestamp | null): string {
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
