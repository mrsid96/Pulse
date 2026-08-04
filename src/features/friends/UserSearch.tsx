import { useEffect, useState, useRef } from 'react'
import { UserPlus } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { useDebounce } from '@/hooks/useDebounce'
import { searchUsers } from '@/services/firestore/users'
import type { UserProfile } from '@/types'

interface UserSearchProps {
  currentUserId: string
  excludeIds?: string[]
  onSendRequest: (userId: string) => Promise<void>
}

export function UserSearch({ currentUserId, excludeIds = [], onSendRequest }: UserSearchProps) {
  const [searchTerm, setSearchTerm] = useState('')
  const [results, setResults] = useState<UserProfile[]>([])
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')
  const [open, setOpen] = useState(false)
  const debouncedTerm = useDebounce(searchTerm, 350)
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!debouncedTerm.trim() || debouncedTerm.trim().length < 2) {
      setResults([])
      setOpen(false)
      return
    }

    let cancelled = false
    setLoading(true)
    searchUsers(debouncedTerm, currentUserId)
      .then((users) => {
        if (cancelled) return
        const filtered = users.filter((u) => !excludeIds.includes(u.uid))
        setResults(filtered)
        setOpen(filtered.length > 0)
        if (filtered.length === 0) setMessage('No users found')
        else setMessage('')
      })
      .catch(() => {
        if (!cancelled) setMessage('Search failed')
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => { cancelled = true }
  }, [debouncedTerm, currentUserId, excludeIds])

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  return (
    <div ref={containerRef} className="relative space-y-2">
      <Input
        placeholder="Search by name, @username, or email"
        value={searchTerm}
        onChange={(e) => { setSearchTerm(e.target.value); setMessage('') }}
        onFocus={() => results.length > 0 && setOpen(true)}
        autoComplete="off"
      />
      <p className="text-xs text-muted-foreground">
        Search by display name, @username, or full email address
      </p>
      {loading && <p className="text-xs text-muted-foreground">Searching...</p>}
      {message && !loading && <p className="text-sm text-muted-foreground">{message}</p>}

      {open && results.length > 0 && (
        <div className="absolute z-10 w-full rounded-lg border bg-card shadow-lg max-h-64 overflow-y-auto">
          {results.map((profile) => (
            <div
              key={profile.uid}
              className="flex items-center justify-between gap-3 border-b border-border p-3 last:border-0 hover:bg-accent/50"
            >
              <div className="flex items-center gap-3 min-w-0">
                {profile.photoURL ? (
                  <img src={profile.photoURL} alt="" className="h-9 w-9 rounded-full shrink-0" />
                ) : (
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground text-sm font-bold">
                    {profile.name[0]}
                  </div>
                )}
                <div className="min-w-0">
                  <p className="font-medium truncate">{profile.name}</p>
                  <p className="text-xs text-muted-foreground">@{profile.username}</p>
                </div>
              </div>
              <Button
                size="sm"
                disabled={loading}
                onClick={async () => {
                  setLoading(true)
                  setMessage('')
                  try {
                    await onSendRequest(profile.uid)
                    setResults((prev) => prev.filter((r) => r.uid !== profile.uid))
                    setMessage('Friend request sent!')
                    setOpen(false)
                  } catch (err) {
                    setMessage(err instanceof Error ? err.message : 'Failed to send request')
                  } finally {
                    setLoading(false)
                  }
                }}
              >
                <UserPlus className="h-4 w-4" />
              </Button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
