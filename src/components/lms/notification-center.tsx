'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import { useLMSStore, ViewType } from '@/stores/lms-store'
import { useAuthStore } from '@/stores/auth-store'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
import {
  Bell,
  Megaphone,
  ClipboardList,
  MessageSquare,
  GraduationCap,
  CheckCheck,
  X,
  Inbox,
} from 'lucide-react'

/* ─────────────────── Types ─────────────────── */

export interface Notification {
  id: string
  type: 'announcement' | 'assignment' | 'discussion' | 'grade'
  title: string
  description: string
  timestamp: string
  read: boolean
  link?: ViewType
}

/* ─────────────────── Config ─────────────────── */

const NOTIFICATION_CONFIG = {
  announcement: {
    icon: Megaphone,
    label: 'Pengumuman',
    color: 'violet',
    iconBg: 'bg-gradient-to-br from-violet-500 to-purple-600',
    dotColor: 'bg-violet-500',
    badgeLight: 'bg-violet-100 text-violet-700',
    badgeDark: 'dark:bg-violet-500/20 dark:text-violet-400',
  },
  assignment: {
    icon: ClipboardList,
    label: 'Tugas',
    color: 'blue',
    iconBg: 'bg-gradient-to-br from-blue-500 to-indigo-600',
    dotColor: 'bg-blue-500',
    badgeLight: 'bg-blue-100 text-blue-700',
    badgeDark: 'dark:bg-blue-500/20 dark:text-blue-400',
  },
  discussion: {
    icon: MessageSquare,
    label: 'Diskusi',
    color: 'cyan',
    iconBg: 'bg-gradient-to-br from-cyan-500 to-blue-500',
    dotColor: 'bg-cyan-500',
    badgeLight: 'bg-cyan-100 text-cyan-700',
    badgeDark: 'dark:bg-cyan-500/20 dark:text-cyan-400',
  },
  grade: {
    icon: GraduationCap,
    label: 'Nilai',
    color: 'green',
    iconBg: 'bg-gradient-to-br from-green-500 to-green-600',
    dotColor: 'bg-green-500',
    badgeLight: 'bg-green-100 text-green-700',
    badgeDark: 'dark:bg-green-500/20 dark:text-green-400',
  },
} as const

type NotifType = keyof typeof NOTIFICATION_CONFIG

/* ─────────────────── Helpers ─────────────────── */

function getReadIds(): Set<string> {
  if (typeof window === 'undefined') return new Set()
  try {
    const stored = localStorage.getItem('lms_notifications_read')
    return stored ? new Set(JSON.parse(stored)) : new Set()
  } catch {
    return new Set()
  }
}

function saveReadIds(ids: Set<string>) {
  if (typeof window === 'undefined') return
  localStorage.setItem('lms_notifications_read', JSON.stringify([...ids]))
}

function formatRelativeTime(dateStr: string): string {
  const now = Date.now()
  const then = new Date(dateStr).getTime()
  const diff = now - then

  const minutes = Math.floor(diff / 60000)
  const hours = Math.floor(diff / 3600000)
  const days = Math.floor(diff / 86400000)

  if (minutes < 1) return 'Baru saja'
  if (minutes < 60) return `${minutes} menit lalu`
  if (hours < 24) return `${hours} jam lalu`
  if (days < 7) return `${days} hari lalu`
  return new Date(dateStr).toLocaleDateString('id-ID')
}

/* ─────────────────── Component ─────────────────── */

export function NotificationCenter() {
  const { user } = useAuthStore()
  const { setView } = useLMSStore()
  const [open, setOpen] = useState(false)
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [readIds, setReadIds] = useState<Set<string>>(getReadIds)
  const [loading, setLoading] = useState(false)
  const fetchedRef = useRef(false)

  // Fetch and build notifications from API data
  const fetchNotifications = useCallback(async () => {
    if (!user) return
    setLoading(true)
    try {
      const [annRes, assignRes, discRes, gradeRes] = await Promise.all([
        fetch('/api/announcements'),
        fetch('/api/assignments'),
        fetch('/api/discussions'),
        user.role === 'siswa' ? fetch(`/api/grades?studentId=${user.id}`) : Promise.resolve(null),
      ])

      const announcements = annRes.ok ? await annRes.json() : []
      const assignments = assignRes.ok ? await assignRes.json() : []
      const discussions = discRes.ok ? await discRes.json() : []
      const grades = gradeRes && gradeRes.ok ? await gradeRes.json() : []

      const notifs: Notification[] = []

      // Announcements
      announcements.slice(0, 5).forEach((a: any) => {
        notifs.push({
          id: `ann-${a.id}`,
          type: 'announcement',
          title: a.title,
          description: a.content?.substring(0, 80) || 'Pengumuman baru',
          timestamp: a.createdAt,
          read: readIds.has(`ann-${a.id}`),
          link: 'announcements',
        })
      })

      // Upcoming assignments (deadline in the future)
      assignments
        .filter((a: any) => new Date(a.deadline) > new Date())
        .slice(0, 5)
        .forEach((a: any) => {
          const daysLeft = Math.ceil((new Date(a.deadline).getTime() - Date.now()) / 86400000)
          notifs.push({
            id: `assign-${a.id}`,
            type: 'assignment',
            title: a.title,
            description: daysLeft <= 3 ? `Deadline ${daysLeft} hari lagi!` : `Deadline: ${new Date(a.deadline).toLocaleDateString('id-ID')}`,
            timestamp: a.createdAt,
            read: readIds.has(`assign-${a.id}`),
            link: 'assignments',
          })
        })

      // Discussions
      discussions.slice(0, 3).forEach((d: any) => {
        notifs.push({
          id: `disc-${d.id}`,
          type: 'discussion',
          title: d.title,
          description: d.content?.substring(0, 80) || 'Diskusi baru',
          timestamp: d.createdAt,
          read: readIds.has(`disc-${d.id}`),
          link: 'discussions',
        })
      })

      // Grades (siswa only)
      if (user.role === 'siswa') {
        grades.slice(0, 3).forEach((g: any) => {
          notifs.push({
            id: `grade-${g.id}`,
            type: 'grade',
            title: `Nilai: ${g.assignment?.title || 'Tugas'}`,
            description: `Skor: ${g.score}/100${g.feedback ? ` — ${g.feedback.substring(0, 40)}` : ''}`,
            timestamp: g.createdAt,
            read: readIds.has(`grade-${g.id}`),
            link: 'grades',
          })
        })
      }

      // Sort by timestamp descending
      notifs.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())

      setNotifications(notifs)
    } catch (err) {
      console.error('Failed to fetch notifications:', err)
    } finally {
      setLoading(false)
    }
  }, [user, readIds])

  // Fetch on mount and when opened
  useEffect(() => {
    if (!fetchedRef.current && user) {
      fetchNotifications()
      fetchedRef.current = true
    }
  }, [user, fetchNotifications])

  useEffect(() => {
    if (open) {
      fetchNotifications()
    }
  }, [open, fetchNotifications])

  const unreadCount = notifications.filter(n => !readIds.has(n.id)).length

  const markAsRead = (id: string) => {
    const newReadIds = new Set(readIds)
    newReadIds.add(id)
    setReadIds(newReadIds)
    saveReadIds(newReadIds)
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n))
  }

  const markAllAsRead = () => {
    const newReadIds = new Set(readIds)
    notifications.forEach(n => newReadIds.add(n.id))
    setReadIds(newReadIds)
    saveReadIds(newReadIds)
    setNotifications(prev => prev.map(n => ({ ...n, read: true })))
  }

  const handleNotifClick = (notif: Notification) => {
    markAsRead(notif.id)
    if (notif.link) {
      setView(notif.link)
    }
    setOpen(false)
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button className="relative h-9 w-9 rounded-xl flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-white/10 dark:hover:bg-white/5 sidebar-transition btn-press">
          <Bell className="w-4 h-4" />
          {/* Unread count badge */}
          {unreadCount > 0 && (
            <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] rounded-full gradient-primary flex items-center justify-center animate-scale-in">
              <span className="text-[10px] font-bold text-white leading-none">
                {unreadCount > 9 ? '9+' : unreadCount}
              </span>
            </span>
          )}
        </button>
      </PopoverTrigger>
      <PopoverContent
        align="end"
        className="w-[360px] sm:w-[400px] p-0 glass-strong rounded-2xl border-white/20 dark:border-white/10 shadow-2xl animate-scale-in"
        sideOffset={8}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-4 pb-3">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg gradient-primary flex items-center justify-center shadow-md">
              <Bell className="w-4 h-4 text-white" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-foreground">Notifikasi</h3>
              {unreadCount > 0 && (
                <p className="text-[11px] text-muted-foreground">{unreadCount} belum dibaca</p>
              )}
            </div>
          </div>
          <div className="flex items-center gap-1">
            {unreadCount > 0 && (
              <Button
                variant="ghost"
                size="sm"
                onClick={markAllAsRead}
                className="text-xs text-primary hover:text-primary/80 h-7 px-2 btn-press"
              >
                <CheckCheck className="w-3.5 h-3.5 mr-1" />
                Tandai dibaca
              </Button>
            )}
          </div>
        </div>

        <Separator className="bg-border/50" />

        {/* Notification List */}
        <ScrollArea className="max-h-[400px]">
          {loading ? (
            <div className="p-6 text-center">
              <div className="w-8 h-8 rounded-lg gradient-primary animate-pulse mx-auto mb-2" />
              <p className="text-xs text-muted-foreground">Memuat notifikasi...</p>
            </div>
          ) : notifications.length === 0 ? (
            <div className="p-8 text-center">
              <div className="w-14 h-14 rounded-2xl glass-card flex items-center justify-center mx-auto mb-3">
                <Inbox className="w-6 h-6 text-muted-foreground/50" />
              </div>
              <p className="text-sm font-medium text-muted-foreground">Tidak ada notifikasi</p>
              <p className="text-xs text-muted-foreground/60 mt-1">Notifikasi baru akan muncul di sini</p>
            </div>
          ) : (
            <div className="py-1">
              {notifications.map((notif, idx) => {
                const config = NOTIFICATION_CONFIG[notif.type as NotifType]
                const Icon = config.icon
                const isUnread = !readIds.has(notif.id)

                return (
                  <button
                    key={notif.id}
                    onClick={() => handleNotifClick(notif)}
                    className={`
                      w-full flex items-start gap-3 px-4 py-3 text-left
                      transition-all duration-200 hover:bg-white/10 dark:hover:bg-white/5
                      ${isUnread ? 'bg-violet-500/5 dark:bg-violet-500/10' : ''}
                    `}
                  >
                    {/* Icon */}
                    <div className={`w-9 h-9 rounded-xl ${config.iconBg} flex items-center justify-center shrink-0 shadow-md`}>
                      <Icon className="w-4 h-4 text-white" />
                    </div>

                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <p className={`text-sm truncate ${isUnread ? 'font-semibold text-foreground' : 'font-medium text-foreground/80'}`}>
                          {notif.title}
                        </p>
                        {isUnread && (
                          <span className={`w-2 h-2 rounded-full ${config.dotColor} shrink-0 animate-pulse`} />
                        )}
                      </div>
                      <p className="text-xs text-muted-foreground line-clamp-2 mt-0.5">
                        {notif.description}
                      </p>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-[10px] text-muted-foreground/70">
                          {formatRelativeTime(notif.timestamp)}
                        </span>
                        <Badge
                          variant="outline"
                          className={`text-[9px] px-1.5 py-0 h-4 border-0 ${config.badgeLight} ${config.badgeDark}`}
                        >
                          {config.label}
                        </Badge>
                      </div>
                    </div>
                  </button>
                )
              })}
            </div>
          )}
        </ScrollArea>

        {/* Footer */}
        {notifications.length > 0 && (
          <>
            <Separator className="bg-border/50" />
            <div className="p-3 text-center">
              <Button
                variant="ghost"
                size="sm"
                className="text-xs text-primary hover:text-primary/80 btn-press w-full"
                onClick={() => {
                  setOpen(false)
                  setView('announcements')
                }}
              >
                Lihat Semua Notifikasi
              </Button>
            </div>
          </>
        )}
      </PopoverContent>
    </Popover>
  )
}
