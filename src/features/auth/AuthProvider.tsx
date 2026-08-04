import { useEffect, useState, type ReactNode } from 'react'
import type { User } from 'firebase/auth'
import { subscribeToAuth } from '@/services/firebase/auth'
import { createUserProfile, getUserProfile, getUserPreferences } from '@/services/firestore'
import { buildProfileSearchFields, ensureUserSearchFields } from '@/services/firestore/users'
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
        const displayName = firebaseUser.displayName || existing?.name || 'User'
        const email = firebaseUser.email || existing?.email || ''

        if (!existing) {
          const searchFields = buildProfileSearchFields(displayName, email, firebaseUser.uid)
          await createUserProfile({
            uid: firebaseUser.uid,
            name: displayName,
            email,
            photoURL: firebaseUser.photoURL,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            ...searchFields,
          })
        } else {
          await ensureUserSearchFields({
            ...existing,
            name: existing.name || displayName,
            email: existing.email || email,
            photoURL: existing.photoURL ?? firebaseUser.photoURL,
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
