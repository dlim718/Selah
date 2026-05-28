import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut as firebaseSignOut,
  onAuthStateChanged,
  sendPasswordResetEmail,
  User,
} from 'firebase/auth'
import {
  doc,
  getDoc,
  setDoc,
  serverTimestamp,
  collection,
  getDocs,
  writeBatch,
  arrayUnion,
  arrayRemove,
  onSnapshot,
  deleteDoc,
} from 'firebase/firestore'
import { useEffect, useState } from 'react'
import { auth, db, googleProvider, appleProvider } from './firebase'

type UserProfile = {
  name: string
  username: string
  avatar: string
  photo?: string
  city?: string
  instagram?: string
  favoriteVerse?: string
  bio?: string
  isPrivate: boolean
}

function makeDefaultProfile(user: User): UserProfile {
  const name = user.displayName || 'New User'
  const emailPrefix = user.email?.split('@')[0] || 'user'
  return {
    name,
    username: emailPrefix.toLowerCase(),
    avatar: name.slice(0, 1).toUpperCase(),
    photo: '',
    city: '',
    instagram: '',
    favoriteVerse: '',
    bio: '',
    isPrivate: false,
  }
}

export async function signUpWithEmail(email: string, password: string, name: string) {
  const cred = await createUserWithEmailAndPassword(auth, email, password)

  await setDoc(doc(db, 'users', cred.user.uid), {
    uid: cred.user.uid,
    email: cred.user.email,
    ...makeDefaultProfile({ ...cred.user, displayName: name } as User),
    createdAt: serverTimestamp(),
    followers: [],
    following: [],
  })

  return cred.user
}

export async function signInWithEmail(email: string, password: string) {
  const cred = await signInWithEmailAndPassword(auth, email, password)
  return cred.user
}

export async function sendPasswordReset(email: string) {
  await sendPasswordResetEmail(auth, email.trim())
}

export async function signInWithGoogle() {
  const cred = await signInWithPopup(auth, googleProvider)
  const ref = doc(db, 'users', cred.user.uid)
  const snap = await getDoc(ref)

  if (!snap.exists()) {
    await setDoc(ref, {
      uid: cred.user.uid,
      email: cred.user.email,
      ...makeDefaultProfile(cred.user),
      createdAt: serverTimestamp(),
      followers: [],
      following: [],
    })
  }

  return cred.user
}

export async function signInWithApple() {
  const cred = await signInWithPopup(auth, appleProvider)
  const ref = doc(db, 'users', cred.user.uid)
  const snap = await getDoc(ref)

  if (!snap.exists()) {
    await setDoc(ref, {
      uid: cred.user.uid,
      email: cred.user.email,
      ...makeDefaultProfile(cred.user),
      createdAt: serverTimestamp(),
      followers: [],
      following: [],
    })
  }

  return cred.user
}

export async function signOut() {
  await firebaseSignOut(auth)
}

export async function listAllUsers() {
  const snap = await getDocs(collection(db, 'users'))
  return snap.docs.map((d) => ({ uid: d.id, ...(d.data() as any) }))
}

/**
 * Live subscription to every user doc. Callback fires whenever any user's
 * profile changes — bio, photo, etc. Used by Community/profile views so
 * edits propagate without waiting for the next sign-in.
 */
export function subscribeAllUsers(onChange: (users: any[]) => void) {
  return onSnapshot(
    collection(db, 'users'),
    (snap) => onChange(snap.docs.map((d) => ({ uid: d.id, ...(d.data() as any) }))),
    (err) => console.error('User list subscription error:', err),
  )
}

export async function getUserProfile(uid: string) {
  const snap = await getDoc(doc(db, 'users', uid))
  return snap.exists() ? { uid: snap.id, ...(snap.data() as any) } : null
}

export async function followUser(currentUid: string, targetUid: string) {
  if (currentUid === targetUid) return

  const [currentSnap, targetSnap] = await Promise.all([
    getDoc(doc(db, 'users', currentUid)),
    getDoc(doc(db, 'users', targetUid)),
  ])
  const currentData = (currentSnap.data() ?? {}) as any
  const targetData = (targetSnap.data() ?? {}) as any
  const isFollowBack = Array.isArray(targetData.following) && targetData.following.includes(currentUid)
  const actorName = currentData.name || 'Someone'

  const batch = writeBatch(db)
  batch.update(doc(db, 'users', currentUid), { following: arrayUnion(targetUid) })
  batch.update(doc(db, 'users', targetUid), { followers: arrayUnion(currentUid) })
  await batch.commit()

  const { createNotification } = await import('./notifications')
  await createNotification({
    userId: targetUid,
    actorId: currentUid,
    type: isFollowBack ? 'follow_back' : 'follow',
    title: isFollowBack ? `${actorName} followed you back` : `${actorName} started following you`,
    message: isFollowBack
      ? `You're now mutual followers.`
      : `Say hi or follow them back to keep up.`,
  })
}

export async function unfollowUser(currentUid: string, targetUid: string) {
  if (currentUid === targetUid) return
  const batch = writeBatch(db)
  batch.update(doc(db, 'users', currentUid), { following: arrayRemove(targetUid) })
  batch.update(doc(db, 'users', targetUid), { followers: arrayRemove(currentUid) })
  await batch.commit()
}

function followRequestId(fromUid: string, toUid: string) {
  return `${fromUid}_${toUid}`
}

export async function requestFollow(args: {
  fromUid: string
  fromName: string
  fromAvatar: string
  toUid: string
}) {
  if (args.fromUid === args.toUid) return
  const reqId = followRequestId(args.fromUid, args.toUid)
  const reqRef = doc(db, 'followRequests', reqId)
  const existing = await getDoc(reqRef)
  if (existing.exists()) return // already requested

  await setDoc(reqRef, {
    fromUid: args.fromUid,
    fromName: args.fromName,
    fromAvatar: args.fromAvatar,
    toUid: args.toUid,
    createdAt: serverTimestamp(),
  })

  const { createNotification } = await import('./notifications')
  await createNotification({
    userId: args.toUid,
    actorId: args.fromUid,
    type: 'follow_request',
    title: `${args.fromName} wants to follow you`,
    message: 'Tap to accept or decline.',
  })
}

export async function acceptFollowRequest(args: {
  requestId: string
  currentUid: string
}) {
  const reqRef = doc(db, 'followRequests', args.requestId)
  const reqSnap = await getDoc(reqRef)
  if (!reqSnap.exists()) return
  const req = reqSnap.data() as any
  if (req.toUid !== args.currentUid) return

  const batch = writeBatch(db)
  batch.update(doc(db, 'users', args.currentUid), {
    followers: arrayUnion(req.fromUid),
  })
  batch.update(doc(db, 'users', req.fromUid), {
    following: arrayUnion(args.currentUid),
  })
  batch.delete(reqRef)
  await batch.commit()

  const targetSnap = await getDoc(doc(db, 'users', args.currentUid))
  const targetName = (targetSnap.data() as any)?.name || 'Someone'
  const { createNotification } = await import('./notifications')
  await createNotification({
    userId: req.fromUid,
    actorId: args.currentUid,
    type: 'follow_accepted',
    title: `${targetName} accepted your follow request`,
    message: '',
  })
}

export async function denyFollowRequest(requestId: string) {
  await deleteDoc(doc(db, 'followRequests', requestId))
}

export function useAuthUser() {
  const [user, setUser] = useState<User | null>(null)
  const [profile, setProfile] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let unsubProfile: (() => void) | null = null
    const unsubAuth = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser)
      if (unsubProfile) {
        unsubProfile()
        unsubProfile = null
      }
      if (!firebaseUser) {
        setProfile(null)
        setLoading(false)
        return
      }
      unsubProfile = onSnapshot(
        doc(db, 'users', firebaseUser.uid),
        (snap) => {
          setProfile(snap.exists() ? snap.data() : null)
          setLoading(false)
        },
        (err) => {
          console.error('Profile subscription error:', err)
          setLoading(false)
        }
      )
    })
    return () => {
      unsubAuth()
      if (unsubProfile) unsubProfile()
    }
  }, [])

  return { user, profile, loading }
}