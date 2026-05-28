/**
 * Firebase Storage helpers for devotion photos.
 *
 * Photos are uploaded immediately when the user picks them so that the form
 * holds plain download URLs in its state — same shape as before, just no
 * longer base64. If the user cancels the form after selecting photos, the
 * orphaned uploads can be cleaned up by a scheduled function later; the
 * waste per cancelled draft is small (one resized image ≈ 100-200 KB).
 */

import {
  deleteObject,
  getDownloadURL,
  ref,
  uploadBytes,
} from 'firebase/storage'
import { storage } from './firebase'
import { fileToResizedBlob } from './images'

const STORAGE_PREFIX = 'devotions'

/** Resize the file, upload to Storage, return the public download URL. */
export async function uploadDevotionPhoto(file: File, uid: string): Promise<string> {
  const blob = await fileToResizedBlob(file)
  const path = `${STORAGE_PREFIX}/${uid}/${Date.now()}-${randomId()}.jpg`
  const objectRef = ref(storage, path)
  await uploadBytes(objectRef, blob, { contentType: 'image/jpeg' })
  return getDownloadURL(objectRef)
}

/**
 * Best-effort delete for a previously-uploaded photo. Used when a user removes
 * a photo from a draft before submitting. Swallows errors — a leftover blob is
 * cheaper to ignore than to fail the user's flow.
 */
export async function deleteDevotionPhoto(url: string): Promise<void> {
  if (!isStorageUrl(url)) return
  try {
    await deleteObject(ref(storage, url))
  } catch (err) {
    console.warn('Could not delete photo from storage:', err)
  }
}

/** True if the URL points at our Firebase Storage bucket. */
export function isStorageUrl(url: string): boolean {
  return url.startsWith('https://firebasestorage.googleapis.com/')
    || url.startsWith('https://storage.googleapis.com/')
}

function randomId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID()
  }
  return Math.random().toString(36).slice(2) + Math.random().toString(36).slice(2)
}
