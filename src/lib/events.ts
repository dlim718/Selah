import {
  addDoc,
  arrayRemove,
  arrayUnion,
  collection,
  deleteDoc,
  doc,
  getDoc,
  onSnapshot,
  query,
  serverTimestamp,
  Timestamp,
  updateDoc,
  where,
} from 'firebase/firestore'
import { db } from './firebase'

export interface StoredEvent {
  id: string
  title: string
  description: string
  date: string
  time: string
  location: string
  address: string
  hostId: string
  hostName: string
  hostAvatar: string
  maxAttendees?: number
  attendees: string[]
  invitedUsers: string[]
  memberIds: string[]
  scripture?: string
  isRecurring: boolean
  recurrence?: 'weekly' | 'biweekly' | 'monthly'
  notifyBefore?: number
  createdAt: Timestamp | null
}

export interface CreateEventInput {
  hostId: string
  hostName: string
  hostAvatar: string
  title: string
  description: string
  date: string
  time: string
  location: string
  address: string
  scripture?: string
  maxAttendees?: number
  invitedUsers: string[]
  isRecurring: boolean
  recurrence?: 'weekly' | 'biweekly' | 'monthly'
  notifyBefore?: number
}

export async function createEvent(input: CreateEventInput) {
  const memberIds = Array.from(new Set([input.hostId, ...input.invitedUsers]))
  const data: Record<string, unknown> = {
    title: input.title,
    description: input.description,
    date: input.date,
    time: input.time,
    location: input.location,
    address: input.address,
    hostId: input.hostId,
    hostName: input.hostName,
    hostAvatar: input.hostAvatar,
    attendees: [input.hostId],
    invitedUsers: input.invitedUsers,
    memberIds,
    isRecurring: input.isRecurring,
    createdAt: serverTimestamp(),
  }
  if (input.scripture) data.scripture = input.scripture
  if (typeof input.maxAttendees === 'number') data.maxAttendees = input.maxAttendees
  if (input.recurrence) data.recurrence = input.recurrence
  if (typeof input.notifyBefore === 'number') data.notifyBefore = input.notifyBefore

  const ref = await addDoc(collection(db, 'events'), data)

  if (input.invitedUsers.length > 0) {
    const { createNotification } = await import('./notifications')
    await Promise.all(
      input.invitedUsers
        .filter((uid) => uid && uid !== input.hostId)
        .map((uid) =>
          createNotification({
            userId: uid,
            actorId: input.hostId,
            type: 'event_invite',
            title: 'Event Invitation',
            message: `${input.hostName} invited you to ${input.title}`,
            eventId: ref.id,
          })
        )
    )
  }

  return ref.id
}

export function subscribeEvents(
  uid: string,
  onChange: (events: StoredEvent[]) => void
) {
  const q = query(collection(db, 'events'), where('memberIds', 'array-contains', uid))
  return onSnapshot(
    q,
    (snap) => {
      const list: StoredEvent[] = snap.docs.map((d) => {
        const data = d.data() as any
        return {
          id: d.id,
          title: data.title ?? '',
          description: data.description ?? '',
          date: data.date ?? '',
          time: data.time ?? '',
          location: data.location ?? '',
          address: data.address ?? '',
          hostId: data.hostId ?? '',
          hostName: data.hostName ?? '',
          hostAvatar: data.hostAvatar ?? '',
          maxAttendees: data.maxAttendees,
          attendees: Array.isArray(data.attendees) ? data.attendees : [],
          invitedUsers: Array.isArray(data.invitedUsers) ? data.invitedUsers : [],
          memberIds: Array.isArray(data.memberIds) ? data.memberIds : [],
          scripture: data.scripture,
          isRecurring: !!data.isRecurring,
          recurrence: data.recurrence,
          notifyBefore: data.notifyBefore,
          createdAt: data.createdAt ?? null,
        }
      })
      list.sort((a, b) => a.date.localeCompare(b.date))
      onChange(list)
    },
    (err) => console.error('Events subscription error:', err)
  )
}

export async function joinEvent(eventId: string, uid: string) {
  await updateDoc(doc(db, 'events', eventId), {
    attendees: arrayUnion(uid),
    memberIds: arrayUnion(uid),
  })
}

export async function leaveEvent(eventId: string, uid: string) {
  await updateDoc(doc(db, 'events', eventId), {
    attendees: arrayRemove(uid),
  })
}

export interface UpdateEventInput {
  title: string
  description: string
  date: string
  time: string
  location: string
  address: string
  scripture?: string
  maxAttendees?: number
  isRecurring: boolean
  recurrence?: 'weekly' | 'biweekly' | 'monthly'
  notifyBefore?: number
}

export async function updateEvent(args: {
  eventId: string
  hostUid: string
  hostName: string
  input: UpdateEventInput
}) {
  const eventRef = doc(db, 'events', args.eventId)
  const snap = await getDoc(eventRef)
  if (!snap.exists()) throw new Error('Event no longer exists.')
  const existing = snap.data() as any

  const patch: Record<string, unknown> = {
    title: args.input.title,
    description: args.input.description,
    date: args.input.date,
    time: args.input.time,
    location: args.input.location,
    address: args.input.address,
    isRecurring: args.input.isRecurring,
  }
  patch.scripture = args.input.scripture ?? ''
  patch.maxAttendees =
    typeof args.input.maxAttendees === 'number' ? args.input.maxAttendees : null
  patch.recurrence = args.input.isRecurring && args.input.recurrence ? args.input.recurrence : null
  patch.notifyBefore =
    typeof args.input.notifyBefore === 'number' ? args.input.notifyBefore : null

  await updateDoc(eventRef, patch)

  const memberIds: string[] = Array.isArray(existing.memberIds) ? existing.memberIds : []
  const recipients = memberIds.filter((uid) => uid && uid !== args.hostUid)
  if (recipients.length > 0) {
    const { createNotification } = await import('./notifications')
    await Promise.all(
      recipients.map((uid) =>
        createNotification({
          userId: uid,
          actorId: args.hostUid,
          type: 'event_update',
          title: `${args.hostName} updated ${args.input.title}`,
          message: 'Check the event for the latest details.',
          eventId: args.eventId,
        })
      )
    )
  }
}

export async function deleteEvent(args: {
  eventId: string
  hostUid: string
  hostName: string
}) {
  const eventRef = doc(db, 'events', args.eventId)
  const snap = await getDoc(eventRef)
  const existing = snap.exists() ? (snap.data() as any) : null
  const title = existing?.title ?? 'an event'
  const memberIds: string[] = existing && Array.isArray(existing.memberIds) ? existing.memberIds : []
  const recipients = memberIds.filter((uid) => uid && uid !== args.hostUid)

  if (recipients.length > 0) {
    const { createNotification } = await import('./notifications')
    await Promise.all(
      recipients.map((uid) =>
        createNotification({
          userId: uid,
          actorId: args.hostUid,
          type: 'event_cancelled',
          title: `${args.hostName} cancelled ${title}`,
          message: 'This event has been removed.',
        })
      )
    )
  }

  await deleteDoc(eventRef)
}
