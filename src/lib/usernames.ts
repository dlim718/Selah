/**
 * Username uniqueness, backed by the /usernames collection.
 *
 * Firestore can't enforce uniqueness on a field, so we use the well-known
 * pattern of putting the username in the document ID. Reservation runs in a
 * transaction so two users racing for the same name can't both win.
 *
 * Schema: /usernames/{lowercased-username} = { userId }
 * Rules (firestore.rules): create only if not present and userId == auth.uid;
 *                         delete only if userId == auth.uid.
 */

import { deleteDoc, doc, runTransaction } from 'firebase/firestore'
import { db } from './firebase'

export class UsernameTakenError extends Error {
  constructor(username: string) {
    super(`The username "${username}" is already taken.`)
    this.name = 'UsernameTakenError'
  }
}

function key(username: string): string {
  return username.trim().toLowerCase()
}

/**
 * Atomically claim `username` for `uid`. If the same user already owns it,
 * this is a no-op. If another user owns it, throws UsernameTakenError.
 */
export async function reserveUsername(uid: string, username: string): Promise<void> {
  const k = key(username)
  if (!k) throw new Error('Username cannot be empty.')
  const ref = doc(db, 'usernames', k)
  await runTransaction(db, async (tx) => {
    const snap = await tx.get(ref)
    if (snap.exists()) {
      const data = snap.data() as { userId?: string }
      if (data.userId === uid) return
      throw new UsernameTakenError(username)
    }
    tx.set(ref, { userId: uid })
  })
}

/** Best-effort release of a previous reservation (idempotent). */
export async function releaseUsername(username: string): Promise<void> {
  const k = key(username)
  if (!k) return
  try {
    await deleteDoc(doc(db, 'usernames', k))
  } catch (err) {
    console.warn('Could not release username:', err)
  }
}

/**
 * Ensure the username reservation is correct after a profile save. Reserves
 * the new name first so a collision leaves the old reservation intact and
 * the user can retry. Always runs the reservation step — even when the
 * username hasn't changed — so users created before this system existed
 * retroactively claim their handle the next time they save.
 */
export async function changeUsername(
  uid: string,
  oldUsername: string,
  newUsername: string,
): Promise<void> {
  await reserveUsername(uid, newUsername)
  if (oldUsername && key(oldUsername) !== key(newUsername)) {
    await releaseUsername(oldUsername)
  }
}
