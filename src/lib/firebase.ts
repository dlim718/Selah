import { initializeApp } from 'firebase/app'
import { getAuth, GoogleAuthProvider, OAuthProvider } from 'firebase/auth'
import { getFirestore } from 'firebase/firestore'
import { getStorage } from 'firebase/storage'

const firebaseConfig = {
  apiKey: "AIzaSyDwtvdVeHv32mJhkcY6slN5B7OMvpjBWRk",
  authDomain: "selah-3887a.firebaseapp.com",
  projectId: "selah-3887a",
  storageBucket: "selah-3887a.firebasestorage.app",
  messagingSenderId: "339201786319",
  appId: "1:339201786319:web:583975b155cc7a8ec312ba",
}

const app = initializeApp(firebaseConfig)

export const auth = getAuth(app)
export const db = getFirestore(app)
export const storage = getStorage(app)

export const googleProvider = new GoogleAuthProvider()
export const appleProvider = new OAuthProvider('apple.com')