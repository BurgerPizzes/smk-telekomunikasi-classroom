'use client'

import { useState, useEffect, useCallback } from 'react'
import { useAuthStore } from '@/stores/auth-store'
import { useLMSStore, ViewType } from '@/stores/lms-store'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import {
  Megaphone,
  ClipboardList,
  MessageSquare,
  GraduationCap,
  FileText,
  Users,
  School,
  BookOpen,
  ArrowRight,
  Activity,
} from 'lucide-react'

/* ─────────────────── Types ─────────────────── */

interface TimelineItem {
  id: string
  type: 'announcement' | 'assignment' | 'discussion' | 'grade' | 'material' | 'user' | 'class' | 'subject'
  title: string
  description: string
  timestamp: string
  icon: any
  dotColor: string
  iconBg: string
  link: ViewType
}

/* ─────────────────── Config ─────────────────── */

const TYPE_CONFIG = {
  announcement: {
    icon: Megaphone,
    dotColor: 'bg-violet-500',
    iconBg: 'bg-gradient-to-br from-violet-500 to-purple-600',
    label: 'Pengumuman',
  },
  assignment: {
    icon: ClipboardList,
    dotColor: 'bg-blue-500',
    iconBg: 'bg-gradient-to-br from-blue-500 to-indigo-600',
    label: 'Tugas',
  },
  discussion: {
    icon: MessageSquare,
    dotColor: 'bg-cyan-500',
    iconBg: 'bg-gradient-to-br from-cyan-500 to-blue-500',
    label: 'Diskusi',
  },
  grade: {
    icon: GraduationCap,
    dotColor: 'bg-green-500',
    iconBg: 'bg-gradient-to-br from-green-500 to-green-600',
    label: 'Nilai',
  },
  material: {
    icon: FileText,
    dotColor: 'bg-amber-500',
    iconBg: 'bg-gradient-to-br from-amber-500 to-orange-500',
    label: 'Materi',
  },
  user: {
    icon: Users,
    dotColor: 'bg-rose-500',
    iconBg: 'bg-gradient-to-br from-rose-500 to-pink-600',
    label: 'Pengguna',
  },
  class: {
    icon: School,
    dotColor: 'bg-purple-500',
    iconBg: 'bg-gradient-to-br from-purple-500 to-violet-600',
    label: 'Kelas',
  },
  subject: {
    icon: BookOpen,
    dotColor: 'bg-indigo-500',
    iconBg: 'bg-gradient-to-br from-indigo-500 to-blue-600',
    label: 'Mapel',
  },
} as const

/* ─────────────────── Helpers ─────────────────── */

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
  if (days < 30) return `${Math.floor(days / 7)} minggu lalu`
  return new Date(dateStr).toLocaleDateString('id-ID')
}

/* ─────────────────── Component ─────────────────── */

export function ActivityTimeline() {
  const { user } = useAuthStore()
  const { setView } = useLMSStore()
  const [items, setItems] = useState<TimelineItem[]>([])
  const [loading, setLoading] = useState(true)

  const fetchTimeline = useCallback(async () => {
    if (!user) return
    setLoading(true)
    try {
      const [annRes, assignRes, discRes, gradeRes, matRes] = await Promise.all([
        fetch('/api/announcements'),
        fetch('/api/assignments'),
        fetch('/api/discussions'),
        user.role === 'siswa' ? fetch(`/api/grades?studentId=${user.id}`) : Promise.resolve(null),
        fetch('/api/materials'),
      ])

      const announcements = annRes.ok ? await annRes.json() : []
      const assignments = assignRes.ok ? await assignRes.json() : []
      const discussions = discRes.ok ? await discRes.json() : []
      const grades = gradeRes && gradeRes.ok ? await gradeRes.json() : []
      const materials = matRes.ok ? await matRes.json() : []

      const timelineItems: TimelineItem[] = []

      // Announcements
      announcements.slice(0, 3).forEach((a: any) => {
        timelineItems.push({
          id: `ann-${a.id}`,
          type: 'announcement',
          title: a.title,
          description: a.author?.name ? `Oleh ${a.author.name}` : 'Pengumuman baru',
          timestamp: a.createdAt,
          icon: TYPE_CONFIG.announcement.icon,
          dotColor: TYPE_CONFIG.announcement.dotColor,
          iconBg: TYPE_CONFIG.announcement.iconBg,
          link: 'announcements',
        })
      })

      // Assignments
      assignments.slice(0, 3).forEach((a: any) => {
        const isUpcoming = new Date(a.deadline) > new Date()
        timelineItems.push({
          id: `assign-${a.id}`,
          type: 'assignment',
          title: a.title,
          description: isUpcoming ? `Deadline: ${new Date(a.deadline).toLocaleDateString('id-ID')}` : 'Tugas ditambahkan',
          timestamp: a.createdAt,
          icon: TYPE_CONFIG.assignment.icon,
          dotColor: TYPE_CONFIG.assignment.dotColor,
          iconBg: TYPE_CONFIG.assignment.iconBg,
          link: 'assignments',
        })
      })

      // Discussions
      discussions.slice(0, 3).forEach((d: any) => {
        timelineItems.push({
          id: `disc-${d.id}`,
          type: 'discussion',
          title: d.title,
          description: d.author?.name ? `Oleh ${d.author.name}` : 'Diskusi baru',
          timestamp: d.createdAt,
          icon: TYPE_CONFIG.discussion.icon,
          dotColor: TYPE_CONFIG.discussion.dotColor,
          iconBg: TYPE_CONFIG.discussion.iconBg,
          link: 'discussions',
        })
      })

      // Grades (siswa only)
      if (user.role === 'siswa') {
        grades.slice(0, 3).forEach((g: any) => {
          timelineItems.push({
            id: `grade-${g.id}`,
            type: 'grade',
            title: g.assignment?.title || 'Tugas',
            description: `Nilai: ${g.score}/100`,
            timestamp: g.createdAt,
            icon: TYPE_CONFIG.grade.icon,
            dotColor: TYPE_CONFIG.grade.dotColor,
            iconBg: TYPE_CONFIG.grade.iconBg,
            link: 'grades',
          })
        })
      }

      // Materials
      materials.slice(0, 3).forEach((m: any) => {
        timelineItems.push({
          id: `mat-${m.id}`,
          type: 'material',
          title: m.title,
          description: m.subject?.name || 'Materi baru',
          timestamp: m.createdAt,
          icon: TYPE_CONFIG.material.icon,
          dotColor: TYPE_CONFIG.material.dotColor,
          iconBg: TYPE_CONFIG.material.iconBg,
          link: 'materials',
        })
      })

      // Sort by timestamp descending and take top 10
      timelineItems.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
      setItems(timelineItems.slice(0, 10))
    } catch (err) {
      console.error('Failed to fetch timeline:', err)
    } finally {
      setLoading(false)
    }
  }, [user])

  useEffect(() => {
    fetchTimeline()
  }, [fetchTimeline])

  return (
    <div className="glass-card rounded-2xl p-0 overflow-hidden animate-slide-up" style={{ animationDelay: '0.5s', animationFillMode: 'forwards', opacity: 0 }}>
      {/* Header */}
      <div className="p-5 pb-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-500 to-cyan-500 flex items-center justify-center">
            <Activity className="w-4 h-4 text-white" />
          </div>
          <h3 className="font-semibold text-foreground">Aktivitas Terbaru</h3>
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setView('announcements')}
          className="text-primary hover:text-primary/80 btn-press"
        >
          Lihat Semua <ArrowRight className="w-4 h-4 ml-1" />
        </Button>
      </div>

      {/* Timeline Content */}
      <div className="px-5 pb-5">
        {loading ? (
          <div className="space-y-4">
            {[1, 2, 3, 4].map(i => (
              <div key={i} className="flex items-start gap-3 animate-pulse">
                <div className="w-8 h-8 rounded-lg bg-muted/30 shrink-0" />
                <div className="flex-1 space-y-1.5">
                  <div className="h-3.5 w-3/4 rounded bg-muted/30" />
                  <div className="h-2.5 w-1/2 rounded bg-muted/20" />
                </div>
              </div>
            ))}
          </div>
        ) : items.length === 0 ? (
          <div className="text-center py-8">
            <Activity className="w-10 h-10 mx-auto text-muted-foreground/40 mb-2" />
            <p className="text-sm text-muted-foreground">Belum ada aktivitas</p>
          </div>
        ) : (
          <ScrollArea className="max-h-[420px]">
            <div className="relative">
              {/* Vertical line */}
              <div className="absolute left-[15px] top-2 bottom-2 w-px bg-gradient-to-b from-violet-500/30 via-blue-500/20 to-transparent" />

              <div className="space-y-0">
                {items.map((item, idx) => {
                  const Icon = item.icon
                  return (
                    <button
                      key={item.id}
                      onClick={() => setView(item.link)}
                      className="relative flex items-start gap-3 py-2.5 w-full text-left group transition-all duration-200 hover:translate-x-1"
                    >
                      {/* Timeline dot + icon */}
                      <div className="relative shrink-0 z-10">
                        <div className={`w-[30px] h-[30px] rounded-lg ${item.iconBg} flex items-center justify-center shadow-md group-hover:scale-110 transition-transform`}>
                          <Icon className="w-3.5 h-3.5 text-white" />
                        </div>
                        {/* Glow dot */}
                        <div className={`absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full ${item.dotColor} ring-2 ring-background`} />
                      </div>

                      {/* Content */}
                      <div className="flex-1 min-w-0 pt-0.5">
                        <p className="text-sm font-medium text-foreground truncate group-hover:text-primary transition-colors">
                          {item.title}
                        </p>
                        <div className="flex items-center gap-2 mt-0.5">
                          <p className="text-xs text-muted-foreground truncate">
                            {item.description}
                          </p>
                          <span className="text-[10px] text-muted-foreground/60 shrink-0">
                            {formatRelativeTime(item.timestamp)}
                          </span>
                        </div>
                      </div>
                    </button>
                  )
                })}
              </div>
            </div>
          </ScrollArea>
        )}
      </div>
    </div>
  )
}
