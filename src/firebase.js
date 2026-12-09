import { initializeApp } from 'firebase/app'
import { getDatabase } from 'firebase/database'
import { getAuth } from 'firebase/auth'
import { getAnalytics, isSupported } from 'firebase/analytics'

export const firebaseConfig = {
  apiKey: 'AIzaSyBZSvi_zAKzUuMSvGWz9093s7_77V5HTfk',
  authDomain: 'ph47-a39c8.firebaseapp.com',
  databaseURL: 'https://ph47-a39c8-default-rtdb.asia-southeast1.firebasedatabase.app',
  projectId: 'ph47-a39c8',
  storageBucket: 'ph47-a39c8.firebasestorage.app',
  messagingSenderId: '534835390351',
  appId: '1:534835390351:web:ef920ab7c90f6626448dfa',
  measurementId: 'G-9T9DZDFP3N',
}

export const app = initializeApp(firebaseConfig)
export const db = getDatabase(app)
export const auth = getAuth(app)

let analyticsInstance = null
if (typeof window !== 'undefined') {
  isSupported()
    .then((ok) => {
      if (ok) analyticsInstance = getAnalytics(app)
    })
    .catch(() => {})
}

export { analyticsInstance }
