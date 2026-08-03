import { useEffect, useState, type ReactNode } from 'react'
import type { User } from 'firebase/auth'
import { subscribeToAuth } from '@/services/firebase/auth'
import { getUserPreferences, createUserProfile, getUserProfile } from '@/services/firestore'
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
            photoURL: firebaseUser.photoURL,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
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
