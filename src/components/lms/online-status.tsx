'use client'

import { useState, useEffect, useMemo } from 'react'
import { useAuthStore } from '@/stores/auth-store'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import {
  Users, Wifi, WifiOff, Clock, Circle,
} from 'lucide-react'

interface OnlineUser {
  id: string
  name: string
  role: string
  email: string
  lastActive: Date | null
  isOnline: boolean
}

export function OnlineStatus() {
  const { user } = useAuthStore()
  const [users, setUsers] = useState<OnlineUser[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadOnlineUsers()
  }, [user])

  const loadOnlineUsers = async () => {
    try {
      const res = await fetch('/api/users')
      if (res.ok) {
        const allUsers = await res.json()
        // Simulate online status: some users are "online" based on random + time
        const now = new Date()
        const onlineUsers: OnlineUser[] = allUsers
          .filter((u: any) => u.id !== user?.id) // exclude self
          .slice(0, 8)
          .map((u: any) => {
            // Deterministic online simulation based on user ID hash
            const hash = u.id.split('').reduce((acc: number, c: string) => acc + c.charCodeAt(0), 0)
            const isOnline = hash % 3 !== 0 // ~66% online
            const minutesAgo = (hash % 120) + 1
            return {
              id: u.id,
              name: u.name,
              role: u.role,
              email: u.email,
              lastActive: isOnline ? new Date(now.getTime() - minutesAgo * 60000) : new Date(now.getTime() - (hash % 48 + 24) * 3600000),
              isOnline,
            }
          })

        // Sort: online first, then by last active
        onlineUsers.sort((a, b) => {
          if (a.isOnline !== b.isOnline) return a.isOnline ? -1 : 1
          return (b.lastActive?.getTime() || 0) - (a.lastActive?.getTime() || 0)
        })

        setUsers(onlineUsers)
      }
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(false)
    }
  }

  const onlineCount = useMemo(() => users.filter(u => u.isOnline).length, [users])

  const formatLastSeen = (date: Date | null) => {
    if (!date) return 'Tidak diketahui'
    const now = new Date()
    const diffMs = now.getTime() - date.getTime()
    const diffMins = Math.floor(diffMs / 60000)
    const diffHours = Math.floor(diffMs / 3600000)
    const diffDays = Math.floor(diffMs / 86400000)

    if (diffMins < 5) return 'Sedang online'
    if (diffMins < 60) return `${diffMins} menit lalu`
    if (diffHours < 24) return `${diffHours} jam lalu`
    return `${diffDays} hari lalu`
  }

  const getRoleBadge = (role: string) => {
    switch (role) {
      case 'admin': return 'bg-violet-100 text-violet-700 dark:bg-violet-500/20 dark:text-violet-400'
      case 'guru': return 'bg-blue-100 text-blue-700 dark:bg-blue-500/20 dark:text-blue-400'
      case 'siswa': return 'bg-cyan-100 text-cyan-700 dark:bg-cyan-500/20 dark:text-cyan-400'
      default: return 'bg-gray-100 text-gray-700'
    }
  }

  if (loading) return (
    <div className="glass-card-enhanced rounded-2xl p-5 animate-pulse">
      <div className="h-5 w-32 rounded bg-muted/30 mb-4" />
      {[1, 2, 3].map(i => (
        <div key={i} className="flex items-center gap-3 py-2">
          <div className="w-8 h-8 rounded-full bg-muted/30" />
          <div className="flex-1 space-y-1">
            <div className="h-3 w-24 rounded bg-muted/20" />
            <div className="h-2 w-16 rounded bg-muted/10" />
          </div>
        </div>
      ))}
    </div>
  )

  return (
    <div className="glass-card-enhanced noise-bg rounded-2xl p-5 card-hover-lift">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-green-500 to-green-600 flex items-center justify-center">
            <Wifi className="w-4 h-4 text-white" />
          </div>
          <h3 className="font-semibold text-foreground">Status Online</h3>
        </div>
        <Badge variant="outline" className="text-[10px] px-2 h-5 bg-green-100 text-green-700 dark:bg-green-500/20 dark:text-green-400 border-0">
          <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse mr-1" />
          {onlineCount} Online
        </Badge>
      </div>

      <ScrollArea className="max-h-[280px]">
        <div className="space-y-1">
          {users.map(u => (
            <div
              key={u.id}
              className="flex items-center gap-3 p-2.5 rounded-xl transition-all duration-200 hover:bg-white/5 dark:hover:bg-white/[0.02] cursor-pointer group"
            >
              <div className="relative shrink-0">
                <Avatar className="w-8 h-8 ring-1 ring-border/50 group-hover:ring-violet-500/30 transition-all">
                  <AvatarFallback className="bg-gradient-to-br from-violet-500 to-blue-500 text-white text-xs font-bold">
                    {u.name?.charAt(0)?.toUpperCase() || 'U'}
                  </AvatarFallback>
                </Avatar>
                <span className={`absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full border-2 border-background ${
                  u.isOnline ? 'bg-green-500 animate-pulse' : 'bg-gray-400'
                }`} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-foreground truncate group-hover:text-violet-500 transition-colors">
                  {u.name}
                </p>
                <div className="flex items-center gap-1.5">
                  <Badge variant="outline" className={`text-[9px] px-1.5 h-3.5 border-0 ${getRoleBadge(u.role)}`}>
                    {u.role === 'admin' ? 'Admin' : u.role === 'guru' ? 'Guru' : 'Siswa'}
                  </Badge>
                  <span className="text-[10px] text-muted-foreground/60">
                    {u.isOnline ? 'Online' : formatLastSeen(u.lastActive)}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </ScrollArea>
    </div>
  )
}
