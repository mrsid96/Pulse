import { createContext, useContext } from 'react'
import type { User } from 'firebase/auth'
import type { UserPreferences } from '@/types'

interface AuthContextType {
  user: User | null
  preferences: UserPreferences | null
  loading: boolean
  setPreferences: (prefs: UserPreferences) => void
}

export const AuthContext = createContext<AuthContextType>({
  user: null,
  preferences: null,
  loading: true,
  setPreferences: () => {},
})

export function useAuth() {
  return useContext(AuthContext)
}
