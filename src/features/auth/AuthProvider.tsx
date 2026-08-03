import { useEffect, useState, type ReactNode } from 'react'
import type { User } from 'firebase/auth'
import { subscribeToAuth } from '@/services/firebase/auth'
import { createUserProfile, getUserProfile, getUserPreferences } from '@/services/firestore'
import { generateUsername } from '@/services/firestore/users'
import { AuthContext } from './AuthContext'
import type { UserPreferences } from '@/types'

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [preferences, setPreferences] = useState<UserPreferences | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const unsubscribe = subscribeToAuth(async (firebaseUser) => {
      setUser(firebaseUser)

      if (firebaseUser) {
        const existing = await getUserProfile(firebaseUser.uid)
        if (!existing) {
          await createUserProfile({
            uid: firebaseUser.uid,
            name: firebaseUser.displayName || 'User',
            email: firebaseUser.email || '',
            username: generateUsername(firebaseUser.displayName || 'user', firebaseUser.uid),
            photoURL: firebaseUser.photoURL,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          })
        } else if (!existing.username) {
          const { updateDoc, doc } = await import('firebase/firestore')
          const { db } = await import('@/services/firebase/config')
          await updateDoc(doc(db, 'users', firebaseUser.uid), {
            username: generateUsername(existing.name, firebaseUser.uid),
          })
        }

        const prefs = await getUserPreferences(firebaseUser.uid)
        setPreferences(prefs)
      } else {
        setPreferences(null)
      }

      setLoading(false)
    })

    return unsubscribe
  }, [])

  return (
    <AuthContext.Provider value={{ user, preferences, loading, setPreferences }}>
      {children}
    </AuthContext.Provider>
  )
}
