'use client'

import { useState, useEffect, useCallback } from 'react'
import { useAuthStore } from '@/stores/auth-store'
import { useLMSStore } from '@/stores/lms-store'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import {
  Users, School, BookOpen, FileText, ClipboardList, Megaphone,
  MessageSquare, GraduationCap, TrendingUp, Calendar, Clock, AlertCircle,
  ArrowRight, BookMarked, Trophy, CheckCircle2, Zap, Activity, Sparkles,
} from 'lucide-react'
import { ActivityTimeline } from '@/components/lms/activity-timeline'
import { GradeChart } from '@/components/lms/grade-chart'
import { QuickStatsWidget } from '@/components/lms/quick-stats-widget'
import { ProgressTracker } from '@/components/lms/progress-tracker'
import { OnlineStatus } from '@/components/lms/online-status'

interface DashboardStats {
  totalUsers: number
  totalClasses: number
  totalSubjects: number
  totalMaterials: number
  totalAssignments: number
  totalSubmissions: number
  totalAnnouncements: number
  totalDiscussions: number
  totalGrades: number
}

// ── Animated counter hook ──────────────────────────────────────────────
function useAnimatedCounter(target: number, duration = 1200) {
  const [count, setCount] = useState(0)
  const [hasStarted, setHasStarted] = useState(false)

  const start = useCallback(() => {
    if (hasStarted) return
    setHasStarted(true)
    const startTime = performance.now()
    const step = (now: number) => {
      const elapsed = now - startTime
      const progress = Math.min(elapsed / duration, 1)
      // Ease-out cubic
      const eased = 1 - Math.pow(1 - progress, 3)
      setCount(Math.round(eased * target))
      if (progress < 1) {
        requestAnimationFrame(step)
      }
    }
    requestAnimationFrame(step)
  }, [target, duration, hasStarted])

  return { count, start }
}

// ── StatCard Component ─────────────────────────────────────────────────
function StatCard({
  icon: Icon,
  label,
  value,
  accent = 'purple',
  onClick,
  staggerIndex = 1,
}: {
  icon: any
  label: string
  value: number | string
  accent?: 'purple' | 'blue' | 'cyan' | 'amber' | 'rose' | 'violet'
  onClick?: () => void
  staggerIndex?: number
}) {
  const numericValue = typeof value === 'number' ? value : parseInt(String(value)) || 0
  const { count, start } = useAnimatedCounter(numericValue)

  useEffect(() => {
    const timer = setTimeout(start, staggerIndex * 80)
    return () => clearTimeout(timer)
  }, [start, staggerIndex])

  const accentMap: Record<string, { gradient: string; glow: string; bgLight: string; bgDark: string; iconBg: string }> = {
    purple: {
      gradient: 'from-purple-500 to-violet-600',
      glow: 'glow-purple-soft',
      bgLight: 'bg-purple-50',
      bgDark: 'dark:bg-purple-500/10',
      iconBg: 'bg-gradient-to-br from-purple-500 to-violet-600',
    },
    blue: {
      gradient: 'from-blue-500 to-indigo-600',
      glow: 'glow-blue-soft',
      bgLight: 'bg-blue-50',
      bgDark: 'dark:bg-blue-500/10',
      iconBg: 'bg-gradient-to-br from-blue-500 to-indigo-600',
    },
    cyan: {
      gradient: 'from-cyan-500 to-blue-500',
      glow: 'glow-cyan-soft',
      bgLight: 'bg-cyan-50',
      bgDark: 'dark:bg-cyan-500/10',
      iconBg: 'bg-gradient-to-br from-cyan-500 to-blue-500',
    },
    amber: {
      gradient: 'from-amber-500 to-orange-500',
      glow: 'glow-amber-soft',
      bgLight: 'bg-amber-50',
      bgDark: 'dark:bg-amber-500/10',
      iconBg: 'bg-gradient-to-br from-amber-500 to-orange-500',
    },
    rose: {
      gradient: 'from-rose-500 to-pink-600',
      glow: 'glow-rose-soft',
      bgLight: 'bg-rose-50',
      bgDark: 'dark:bg-rose-500/10',
      iconBg: 'bg-gradient-to-br from-rose-500 to-pink-600',
    },
    violet: {
      gradient: 'from-violet-500 to-purple-600',
      glow: 'glow-violet-soft',
      bgLight: 'bg-violet-50',
      bgDark: 'dark:bg-violet-500/10',
      iconBg: 'bg-gradient-to-br from-violet-500 to-purple-600',
    },
  }

  const a = accentMap[accent] || accentMap.purple

  return (
    <div
      className={`gradient-border-wrap animate-slide-up stagger-${staggerIndex} opacity-0`}
      style={{ animationFillMode: 'forwards' }}
      onClick={onClick}
    >
      <div
        className={`
          gradient-border-inner glass-card rounded-2xl p-5 cursor-pointer
          hover-lift ${a.glow}
          transition-all duration-300
        `}
      >
        <div className="flex items-center gap-4">
          <div
            className={`
              w-12 h-12 rounded-xl flex items-center justify-center
              ${a.iconBg} shadow-lg
            `}
          >
            <Icon className="w-5 h-5 text-white" />
          </div>
          <div className="min-w-0">
            <p className="text-2xl font-bold tabular-nums text-foreground">
              {typeof value === 'number' ? count : value}
            </p>
            <p className="text-sm text-muted-foreground truncate">{label}</p>
          </div>
        </div>
      </div>
    </div>
  )
}

// ── Time-of-day greeting helper ──────────────────────────────────────
function getTimeGreeting() {
  const hour = new Date().getHours()
  if (hour < 5) return { greeting: 'Selamat Malam', emoji: '🌙', color: 'from-indigo-500 via-purple-600 to-violet-700' }
  if (hour < 11) return { greeting: 'Selamat Pagi', emoji: '🌅', color: 'from-amber-500 via-orange-500 to-rose-500' }
  if (hour < 15) return { greeting: 'Selamat Siang', emoji: '☀️', color: 'from-violet-600 via-blue-600 to-cyan-500' }
  if (hour < 18) return { greeting: 'Selamat Sore', emoji: '🌤️', color: 'from-orange-500 via-rose-500 to-purple-600' }
  return { greeting: 'Selamat Malam', emoji: '🌙', color: 'from-violet-700 via-purple-600 to-indigo-600' }
}

// ── Hero Section ───────────────────────────────────────────────────────
function HeroSection({
  title,
  subtitle,
  icon: Icon,
}: {
  title: string
  subtitle: string
  icon: any
}) {
  const { greeting, emoji, color } = getTimeGreeting()
  const name = title.replace(/^(Selamat Datang,?\s*|Welcome,?\s*)/i, '').replace(/!$/, '')
  
  return (
    <div className={`relative overflow-hidden rounded-2xl bg-gradient-to-r ${color} p-6 sm:p-8`}>
      {/* Animated wave at bottom */}
      <div className="absolute bottom-0 left-0 right-0">
        <svg viewBox="0 0 1440 80" className="w-full h-8 sm:h-12" preserveAspectRatio="none">
          <path d="M0,40 C360,80 720,0 1080,40 C1260,60 1380,20 1440,40 L1440,80 L0,80 Z" className="fill-background/10" />
          <path d="M0,50 C360,90 720,10 1080,50 C1260,70 1380,30 1440,50 L1440,80 L0,80 Z" className="fill-background/5" />
        </svg>
      </div>

      {/* Decorative floating orbs */}
      <div className="absolute top-4 right-8 w-20 h-20 rounded-full bg-white/10 blur-xl animate-float" />
      <div className="absolute bottom-4 right-24 w-16 h-16 rounded-full bg-white/10 blur-xl animate-float" style={{ animationDelay: '2s' }} />
      <div className="absolute top-8 left-1/2 w-12 h-12 rounded-full bg-white/10 blur-lg animate-float" style={{ animationDelay: '4s' }} />

      {/* Grid pattern overlay */}
      <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,.03)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.03)_1px,transparent_1px)] bg-[size:40px_40px] pointer-events-none" />

      <div className="relative z-10 flex items-center gap-4">
        <div className="w-14 h-14 rounded-2xl bg-white/20 backdrop-blur-sm flex items-center justify-center shadow-lg border border-white/20 animate-pulse-glow">
          <Icon className="w-7 h-7 text-white" />
        </div>
        <div>
          <p className="text-xs font-medium text-white/60 uppercase tracking-wider mb-0.5">{greeting} {emoji}</p>
          <h2 className="text-2xl sm:text-3xl font-bold text-white">{name}</h2>
          <p className="text-sm sm:text-base text-white/70 mt-1">{subtitle}</p>
        </div>
      </div>

      {/* Sparkle decorations */}
      <Sparkles className="absolute top-6 right-6 w-5 h-5 text-white/30 animate-pulse" />
      <Sparkles className="absolute bottom-12 right-16 w-4 h-4 text-white/20 animate-pulse" style={{ animationDelay: '1s' }} />
      <Sparkles className="absolute top-12 right-20 w-3 h-3 text-white/25 animate-pulse" style={{ animationDelay: '2s' }} />
    </div>
  )
}

// ── Glass List Item ────────────────────────────────────────────────────
function GlassListItem({
  children,
  className = '',
}: {
  children: React.ReactNode
  className?: string
}) {
  return (
    <div className={`glass-card rounded-xl p-3 transition-all duration-200 hover:scale-[1.01] ${className}`}>
      {children}
    </div>
  )
}

// ── Main Dashboard Page ────────────────────────────────────────────────
export function DashboardPage() {
  const { user } = useAuthStore()
  const { setView } = useLMSStore()
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [recentAnnouncements, setRecentAnnouncements] = useState<any[]>([])
  const [recentAssignments, setRecentAssignments] = useState<any[]>([])
  const [userClasses, setUserClasses] = useState<any[]>([])
  const [grades, setGrades] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadDashboardData()
  }, [user])

  const loadDashboardData = async () => {
    try {
      const [usersRes, classesRes, subjectsRes, materialsRes, assignmentsRes, announcementsRes, discussionsRes] = await Promise.all([
        fetch('/api/users'),
        fetch(user?.role === 'admin' ? '/api/classes' : `/api/classes?userId=${user?.id}`),
        fetch('/api/subjects'),
        fetch('/api/materials'),
        fetch('/api/assignments'),
        fetch('/api/announcements'),
        fetch('/api/discussions'),
      ])

      const users = usersRes.ok ? await usersRes.json() : []
      const classes = classesRes.ok ? await classesRes.json() : []
      const subjects = subjectsRes.ok ? await subjectsRes.json() : []
      const materials = materialsRes.ok ? await materialsRes.json() : []
      const assignments = assignmentsRes.ok ? await assignmentsRes.json() : []
      const announcements = announcementsRes.ok ? await announcementsRes.json() : []
      const discussions = discussionsRes.ok ? await discussionsRes.json() : []

      setUserClasses(classes)
      setRecentAnnouncements(announcements.slice(0, 5))
      setRecentAssignments(assignments.filter((a: any) => new Date(a.deadline) > new Date()).slice(0, 5))

      // Load grades for siswa
      let gradesData: any[] = []
      if (user?.role === 'siswa') {
        const gradesRes = await fetch(`/api/grades?studentId=${user.id}`)
        if (gradesRes.ok) {
          gradesData = await gradesRes.json()
          setGrades(gradesData)
        }
      }

      setStats({
        totalUsers: Array.isArray(users) ? users.length : 0,
        totalClasses: Array.isArray(classes) ? classes.length : 0,
        totalSubjects: Array.isArray(subjects) ? subjects.length : 0,
        totalMaterials: Array.isArray(materials) ? materials.length : 0,
        totalAssignments: Array.isArray(assignments) ? assignments.length : 0,
        totalSubmissions: 0,
        totalAnnouncements: Array.isArray(announcements) ? announcements.length : 0,
        totalDiscussions: Array.isArray(discussions) ? discussions.length : 0,
        totalGrades: gradesData.length,
      })
    } catch (error) {
      console.error('Failed to load dashboard data:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return <DashboardSkeleton />
  }

  if (user?.role === 'admin') return <AdminDashboard stats={stats} recentAnnouncements={recentAnnouncements} recentAssignments={recentAssignments} userClasses={userClasses} grades={grades} setView={setView} user={user} />
  if (user?.role === 'guru') return <GuruDashboard stats={stats} userClasses={userClasses} recentAssignments={recentAssignments} recentAnnouncements={recentAnnouncements} setView={setView} user={user} />
  return <SiswaDashboard stats={stats} userClasses={userClasses} recentAssignments={recentAssignments} recentAnnouncements={recentAnnouncements} grades={grades} setView={setView} user={user} />
}

// ═══════════════════════════════════════════════════════════════════════
// ADMIN DASHBOARD
// ═══════════════════════════════════════════════════════════════════════
function AdminDashboard({
  stats,
  recentAnnouncements,
  recentAssignments,
  userClasses,
  grades,
  setView,
  user,
}: {
  stats: DashboardStats | null
  recentAnnouncements: any[]
  recentAssignments: any[]
  userClasses: any[]
  grades: any[]
  setView: (v: any) => void
  user: any
}) {
  return (
    <div className="space-y-6">
      {/* Hero */}
      <HeroSection
        title={`Selamat Datang, ${user?.name || 'Administrator'}!`}
        subtitle="Kelola sistem pembelajaran SMK Telekomunikasi Tunas Harapan"
        icon={Zap}
      />

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={Users} label="Total Pengguna" value={stats?.totalUsers || 0} accent="purple" onClick={() => setView('users')} staggerIndex={1} />
        <StatCard icon={School} label="Total Kelas" value={stats?.totalClasses || 0} accent="blue" onClick={() => setView('classes')} staggerIndex={2} />
        <StatCard icon={BookOpen} label="Mata Pelajaran" value={stats?.totalSubjects || 0} accent="cyan" onClick={() => setView('subjects')} staggerIndex={3} />
        <StatCard icon={FileText} label="Total Materi" value={stats?.totalMaterials || 0} accent="amber" onClick={() => setView('materials')} staggerIndex={4} />
        <StatCard icon={ClipboardList} label="Total Tugas" value={stats?.totalAssignments || 0} accent="violet" onClick={() => setView('assignments')} staggerIndex={5} />
        <StatCard icon={Megaphone} label="Pengumuman" value={stats?.totalAnnouncements || 0} accent="rose" onClick={() => setView('announcements')} staggerIndex={6} />
        <StatCard icon={MessageSquare} label="Diskusi" value={stats?.totalDiscussions || 0} accent="blue" onClick={() => setView('discussions')} staggerIndex={7} />
        <StatCard icon={GraduationCap} label="Nilai" value={stats?.totalGrades || 0} accent="purple" onClick={() => setView('grades')} staggerIndex={8} />
      </div>

      {/* Quick Stats Widget */}
      <QuickStatsWidget grades={grades} assignments={recentAssignments} userClasses={userClasses} />

      {/* Recent Announcements & Quick Actions + Activity Timeline */}
      <div className="grid md:grid-cols-3 gap-6">
        <div className="md:col-span-2 space-y-6">
        {/* Recent Announcements */}
        <div>
          <div className="glass-card rounded-2xl p-0 overflow-hidden animate-slide-up" style={{ animationDelay: '0.4s', animationFillMode: 'forwards', opacity: 0 }}>
            <div className="p-5 pb-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-rose-500 to-pink-600 flex items-center justify-center">
                  <Megaphone className="w-4 h-4 text-white" />
                </div>
                <h3 className="font-semibold text-foreground">Pengumuman Terbaru</h3>
              </div>
              <Button variant="ghost" size="sm" onClick={() => setView('announcements')} className="text-primary hover:text-primary/80 btn-press">
                Lihat Semua <ArrowRight className="w-4 h-4 ml-1" />
              </Button>
            </div>
            <div className="px-5 pb-5">
              {recentAnnouncements.length === 0 ? (
                <div className="text-center py-8">
                  <Megaphone className="w-10 h-10 mx-auto text-muted-foreground/40 mb-2" />
                  <p className="text-sm text-muted-foreground">Belum ada pengumuman</p>
                </div>
              ) : (
                <div className="space-y-2 max-h-80 overflow-y-auto">
                  {recentAnnouncements.map((a: any, idx: number) => (
                    <GlassListItem key={a.id}>
                      <div className="flex items-start gap-3">
                        <div className={`w-2.5 h-2.5 rounded-full mt-1.5 shrink-0 ${a.priority === 'urgent' ? 'bg-red-500 animate-pulse' : a.priority === 'important' ? 'bg-amber-500' : 'bg-green-500'}`} />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-foreground truncate">{a.title}</p>
                          <p className="text-xs text-muted-foreground mt-0.5">
                            {a.author?.name} &bull; {new Date(a.createdAt).toLocaleDateString('id-ID')}
                          </p>
                        </div>
                        <Badge variant="outline" className="text-[10px] shrink-0">
                          {a.priority === 'urgent' ? 'Mendesak' : a.priority === 'important' ? 'Penting' : 'Normal'}
                        </Badge>
                      </div>
                    </GlassListItem>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        </div>

        {/* Right Column: Quick Actions + Activity Timeline */}
        <div className="space-y-6">
        {/* Quick Actions */}
        <div className="glass-card rounded-2xl p-5 animate-slide-up" style={{ animationDelay: '0.5s', animationFillMode: 'forwards', opacity: 0 }}>
          <div className="flex items-center gap-2 mb-4">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center">
              <Zap className="w-4 h-4 text-white" />
            </div>
            <h3 className="font-semibold text-foreground">Aksi Cepat</h3>
          </div>
          <div className="space-y-2">
            {[
              { label: 'Kelola Pengguna', icon: Users, view: 'users', accent: 'purple' },
              { label: 'Kelola Kelas', icon: School, view: 'classes', accent: 'blue' },
              { label: 'Mata Pelajaran', icon: BookOpen, view: 'subjects', accent: 'cyan' },
              { label: 'Buat Pengumuman', icon: Megaphone, view: 'announcements', accent: 'rose' },
            ].map((action) => (
              <button
                key={action.view}
                onClick={() => setView(action.view)}
                className="w-full flex items-center gap-3 p-3 rounded-xl transition-all duration-200 hover:bg-white/10 dark:hover:bg-white/5 btn-press text-left"
              >
                <div className={`w-9 h-9 rounded-lg bg-gradient-to-br ${
                  action.accent === 'purple' ? 'from-purple-500 to-violet-600' :
                  action.accent === 'blue' ? 'from-blue-500 to-indigo-600' :
                  action.accent === 'cyan' ? 'from-cyan-500 to-blue-500' :
                  'from-rose-500 to-pink-600'
                } flex items-center justify-center shrink-0`}>
                  <action.icon className="w-4 h-4 text-white" />
                </div>
                <span className="text-sm font-medium text-foreground">{action.label}</span>
                <ArrowRight className="w-4 h-4 text-muted-foreground ml-auto" />
              </button>
            ))}
          </div>
        </div>

        {/* Activity Timeline */}
        <ActivityTimeline />

        {/* Online Status */}
        <OnlineStatus />
        </div>
      </div>
    </div>
  )
}

// ═══════════════════════════════════════════════════════════════════════
// GURU DASHBOARD
// ═══════════════════════════════════════════════════════════════════════
function GuruDashboard({
  stats,
  userClasses,
  recentAssignments,
  recentAnnouncements,
  setView,
  user,
}: any) {
  return (
    <div className="space-y-6">
      {/* Hero */}
      <HeroSection
        title={`Selamat Datang, ${user?.name || 'Guru'}!`}
        subtitle="Kelola kelas dan materi pembelajaran Anda"
        icon={BookMarked}
      />

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={School} label="Kelas Saya" value={userClasses?.length || 0} accent="purple" onClick={() => setView('classes')} staggerIndex={1} />
        <StatCard icon={FileText} label="Materi" value={stats?.totalMaterials || 0} accent="blue" onClick={() => setView('materials')} staggerIndex={2} />
        <StatCard icon={ClipboardList} label="Tugas Aktif" value={recentAssignments?.length || 0} accent="cyan" onClick={() => setView('assignments')} staggerIndex={3} />
        <StatCard icon={Megaphone} label="Pengumuman" value={stats?.totalAnnouncements || 0} accent="amber" onClick={() => setView('announcements')} staggerIndex={4} />
      </div>

      {/* Quick Stats Widget */}
      <QuickStatsWidget grades={[]} assignments={recentAssignments} userClasses={userClasses} />

      {/* My Classes & Upcoming Assignments */}
      <div className="grid md:grid-cols-3 gap-6">
        {/* My Classes */}
        <div className="md:col-span-1 glass-card rounded-2xl p-0 overflow-hidden animate-slide-up" style={{ animationDelay: '0.3s', animationFillMode: 'forwards', opacity: 0 }}>
          <div className="p-5 pb-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-purple-500 to-violet-600 flex items-center justify-center">
                <School className="w-4 h-4 text-white" />
              </div>
              <h3 className="font-semibold text-foreground">Kelas Saya</h3>
            </div>
            <Button variant="ghost" size="sm" onClick={() => setView('classes')} className="text-primary hover:text-primary/80 btn-press">
              Lihat Semua <ArrowRight className="w-4 h-4 ml-1" />
            </Button>
          </div>
          <div className="px-5 pb-5">
            {userClasses?.length === 0 ? (
              <div className="text-center py-8">
                <School className="w-10 h-10 mx-auto text-muted-foreground/40 mb-2" />
                <p className="text-sm text-muted-foreground">Belum ada kelas</p>
              </div>
            ) : (
              <div className="space-y-2 max-h-80 overflow-y-auto">
                {userClasses?.slice(0, 5).map((c: any, idx: number) => (
                  <GlassListItem key={c.id}>
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500 to-violet-600 flex items-center justify-center shrink-0 shadow-md shadow-purple-500/20">
                        <School className="w-4 h-4 text-white" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-foreground truncate">{c.name}</p>
                        <p className="text-xs text-muted-foreground">{c._count?.members || 0} anggota</p>
                      </div>
                      <Badge variant="outline" className="text-[10px] shrink-0">{c.subjectType}</Badge>
                    </div>
                  </GlassListItem>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Upcoming Assignments */}
        <div className="md:col-span-1 glass-card rounded-2xl p-0 overflow-hidden animate-slide-up" style={{ animationDelay: '0.4s', animationFillMode: 'forwards', opacity: 0 }}>
          <div className="p-5 pb-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-cyan-500 to-blue-500 flex items-center justify-center">
                <ClipboardList className="w-4 h-4 text-white" />
              </div>
              <h3 className="font-semibold text-foreground">Tugas Mendatang</h3>
            </div>
            <Button variant="ghost" size="sm" onClick={() => setView('assignments')} className="text-primary hover:text-primary/80 btn-press">
              Lihat Semua <ArrowRight className="w-4 h-4 ml-1" />
            </Button>
          </div>
          <div className="px-5 pb-5">
            {recentAssignments?.length === 0 ? (
              <div className="text-center py-8">
                <CheckCircle2 className="w-10 h-10 mx-auto text-muted-foreground/40 mb-2" />
                <p className="text-sm text-muted-foreground">Tidak ada tugas mendatang</p>
              </div>
            ) : (
              <div className="space-y-2 max-h-80 overflow-y-auto">
                {recentAssignments?.map((a: any, idx: number) => {
                  const daysLeft = Math.ceil((new Date(a.deadline).getTime() - Date.now()) / (1000 * 60 * 60 * 24))
                  return (
                    <GlassListItem key={a.id}>
                      <div className="flex items-center gap-3">
                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 shadow-md ${
                          daysLeft <= 3
                            ? 'bg-gradient-to-br from-rose-500 to-red-600 shadow-rose-500/20'
                            : 'bg-gradient-to-br from-cyan-500 to-blue-500 shadow-cyan-500/20'
                        }`}>
                          <ClipboardList className="w-4 h-4 text-white" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-foreground truncate">{a.title}</p>
                          <div className="flex items-center gap-1 text-xs text-muted-foreground mt-0.5">
                            <Clock className="w-3 h-3" />
                            <span>{new Date(a.deadline).toLocaleDateString('id-ID')}</span>
                            {daysLeft <= 3 && (
                              <Badge variant="destructive" className="text-[10px] ml-1 h-4 px-1.5">
                                {daysLeft <= 0 ? 'Lewat' : `${daysLeft}h lagi`}
                              </Badge>
                            )}
                          </div>
                        </div>
                        <Badge variant="outline" className="text-[10px] shrink-0">{a._count?.submissions || 0} kumpul</Badge>
                      </div>
                    </GlassListItem>
                  )
                })}
              </div>
            )}
          </div>
        </div>

        {/* Activity Timeline */}
        <ActivityTimeline />

        {/* Online Status */}
        <OnlineStatus />
      </div>
    </div>
  )
}

// ═══════════════════════════════════════════════════════════════════════
// SISWA DASHBOARD
// ═══════════════════════════════════════════════════════════════════════
function SiswaDashboard({
  stats,
  userClasses,
  recentAssignments,
  recentAnnouncements,
  grades,
  setView,
  user,
}: any) {
  const avgScore = grades?.length > 0
    ? Math.round(grades.reduce((sum: number, g: any) => sum + g.score, 0) / grades.length)
    : 0

  return (
    <div className="space-y-6">
      {/* Hero */}
      <HeroSection
        title={`Selamat Datang, ${user?.name || 'Siswa'}!`}
        subtitle="Akses materi, kerjakan tugas, dan pantau nilai Anda"
        icon={Sparkles}
      />

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={School} label="Kelas Saya" value={userClasses?.length || 0} accent="purple" onClick={() => setView('classes')} staggerIndex={1} />
        <StatCard icon={ClipboardList} label="Tugas Aktif" value={recentAssignments?.length || 0} accent="blue" onClick={() => setView('assignments')} staggerIndex={2} />
        <StatCard icon={Trophy} label="Rata-rata Nilai" value={avgScore || '-'} accent="amber" onClick={() => setView('grades')} staggerIndex={3} />
        <StatCard icon={Megaphone} label="Pengumuman" value={stats?.totalAnnouncements || 0} accent="rose" onClick={() => setView('announcements')} staggerIndex={4} />
      </div>

      {/* Quick Stats Widget */}
      <QuickStatsWidget grades={grades} assignments={recentAssignments} userClasses={userClasses} />

      {/* Upcoming Assignments & Recent Grades */}
      <div className="grid md:grid-cols-3 gap-6">
        {/* Upcoming Assignments */}
        <div className="glass-card rounded-2xl p-0 overflow-hidden animate-slide-up" style={{ animationDelay: '0.3s', animationFillMode: 'forwards', opacity: 0 }}>
          <div className="p-5 pb-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-amber-500 to-orange-500 flex items-center justify-center">
                <AlertCircle className="w-4 h-4 text-white" />
              </div>
              <h3 className="font-semibold text-foreground">Tugas Mendatang</h3>
            </div>
            <Button variant="ghost" size="sm" onClick={() => setView('assignments')} className="text-primary hover:text-primary/80 btn-press">
              Lihat Semua <ArrowRight className="w-4 h-4 ml-1" />
            </Button>
          </div>
          <div className="px-5 pb-5">
            {recentAssignments?.length === 0 ? (
              <div className="text-center py-8">
                <CheckCircle2 className="w-10 h-10 mx-auto text-muted-foreground/40 mb-2" />
                <p className="text-sm text-muted-foreground">Tidak ada tugas mendatang</p>
              </div>
            ) : (
              <div className="space-y-2 max-h-80 overflow-y-auto">
                {recentAssignments?.map((a: any, idx: number) => {
                  const daysLeft = Math.ceil((new Date(a.deadline).getTime() - Date.now()) / (1000 * 60 * 60 * 24))
                  const urgency = daysLeft <= 1 ? 'critical' : daysLeft <= 3 ? 'high' : daysLeft <= 7 ? 'medium' : 'low'
                  return (
                    <GlassListItem key={a.id}>
                      <div className="flex items-center gap-3">
                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 shadow-md ${
                          urgency === 'critical'
                            ? 'bg-gradient-to-br from-red-600 to-rose-500 shadow-red-500/25 animate-pulse'
                            : urgency === 'high'
                            ? 'bg-gradient-to-br from-amber-500 to-orange-500 shadow-amber-500/20'
                            : 'bg-gradient-to-br from-blue-500 to-indigo-600 shadow-blue-500/20'
                        }`}>
                          <ClipboardList className="w-4 h-4 text-white" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-foreground truncate">{a.title}</p>
                          <div className="flex items-center gap-2 mt-0.5">
                            <div className="flex items-center gap-1 text-xs text-muted-foreground">
                              <Clock className="w-3 h-3" />
                              <span>{daysLeft <= 0 ? 'Sudah deadline' : `${daysLeft} hari lagi`}</span>
                            </div>
                            {urgency === 'critical' && (
                              <Badge variant="destructive" className="text-[10px] h-4 px-1.5">Mendesak</Badge>
                            )}
                            {urgency === 'high' && (
                              <Badge className="text-[10px] h-4 px-1.5 bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-400 border-0">Segera</Badge>
                            )}
                          </div>
                        </div>
                      </div>
                    </GlassListItem>
                  )
                })}
              </div>
            )}
          </div>
        </div>

        {/* Recent Grades */}
        <div className="glass-card rounded-2xl p-0 overflow-hidden animate-slide-up" style={{ animationDelay: '0.4s', animationFillMode: 'forwards', opacity: 0 }}>
          <div className="p-5 pb-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-purple-500 to-violet-600 flex items-center justify-center">
                <GraduationCap className="w-4 h-4 text-white" />
              </div>
              <h3 className="font-semibold text-foreground">Nilai Terbaru</h3>
            </div>
            <Button variant="ghost" size="sm" onClick={() => setView('grades')} className="text-primary hover:text-primary/80 btn-press">
              Lihat Semua <ArrowRight className="w-4 h-4 ml-1" />
            </Button>
          </div>
          <div className="px-5 pb-5">
            {grades?.length === 0 ? (
              <div className="text-center py-8">
                <GraduationCap className="w-10 h-10 mx-auto text-muted-foreground/40 mb-2" />
                <p className="text-sm text-muted-foreground">Belum ada nilai</p>
              </div>
            ) : (
              <div className="space-y-2 max-h-80 overflow-y-auto">
                {grades?.slice(0, 5).map((g: any, idx: number) => {
                  const scoreColor = g.score >= 80 ? 'green' : g.score >= 60 ? 'amber' : 'rose'
                  return (
                    <GlassListItem key={g.id}>
                      <div className="flex items-center gap-3">
                        {/* Score circle */}
                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 shadow-md ${
                          scoreColor === 'green'
                            ? 'bg-gradient-to-br from-green-500 to-green-600 shadow-green-500/20'
                            : scoreColor === 'amber'
                            ? 'bg-gradient-to-br from-amber-500 to-orange-500 shadow-amber-500/20'
                            : 'bg-gradient-to-br from-rose-500 to-red-600 shadow-rose-500/20'
                        }`}>
                          <span className="text-sm font-bold text-white">{g.score}</span>
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-foreground truncate">{g.assignment?.title || 'Tugas'}</p>
                          <div className="mt-1.5">
                            <div className="flex items-center gap-2">
                              <Progress
                                value={g.score}
                                className={`h-1.5 flex-1 ${
                                  scoreColor === 'green' ? 'progress-gradient-purple' :
                                  scoreColor === 'amber' ? 'progress-gradient-amber' :
                                  'progress-gradient-rose'
                                }`}
                              />
                              <span className={`text-[10px] font-medium ${
                                scoreColor === 'green' ? 'text-green-600 dark:text-green-400' :
                                scoreColor === 'amber' ? 'text-amber-600 dark:text-amber-400' :
                                'text-rose-600 dark:text-rose-400'
                              }`}>{g.score}%</span>
                            </div>
                          </div>
                          {g.feedback && (
                            <p className="text-xs text-muted-foreground mt-0.5 truncate">{g.feedback}</p>
                          )}
                        </div>
                        {g.score >= 80 && (
                          <CheckCircle2 className="w-4 h-4 text-green-500 shrink-0" />
                        )}
                      </div>
                    </GlassListItem>
                  )
                })}
              </div>
            )}
          </div>
        </div>

        {/* Activity Timeline */}
        <ActivityTimeline />
      </div>

      {/* Grade Distribution Chart */}
      {grades?.length > 0 && (
        <GradeChart grades={grades} />
      )}

      {/* Progress Tracker - Learning Milestones */}
      <ProgressTracker grades={grades} assignments={recentAssignments} userClasses={userClasses} />
    </div>
  )
}

// ═══════════════════════════════════════════════════════════════════════
// LOADING SKELETON
// ═══════════════════════════════════════════════════════════════════════
function DashboardSkeleton() {
  return (
    <div className="space-y-6">
      {/* Hero skeleton */}
      <div className="relative overflow-hidden rounded-2xl gradient-hero p-6 sm:p-8 gradient-mesh">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl gradient-primary animate-pulse opacity-50" />
          <div className="space-y-2">
            <div className="h-7 w-64 rounded-lg animate-shimmer" style={{ background: 'rgba(255,255,255,0.15)' }} />
            <div className="h-4 w-48 rounded-lg animate-shimmer" style={{ background: 'rgba(255,255,255,0.1)', animationDelay: '0.3s' }} />
          </div>
        </div>
      </div>

      {/* Stat cards skeleton */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map(i => (
          <div key={i} className="glass-card rounded-2xl p-5 animate-pulse">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-muted/50" />
              <div className="space-y-2 flex-1">
                <div className="h-6 w-16 rounded bg-muted/50" />
                <div className="h-3 w-24 rounded bg-muted/30" />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Content skeleton */}
      <div className="grid md:grid-cols-2 gap-6">
        {[1, 2].map(i => (
          <div key={i} className="glass-card rounded-2xl p-5 animate-pulse">
            <div className="flex items-center justify-between mb-4">
              <div className="h-5 w-32 rounded bg-muted/50" />
              <div className="h-4 w-20 rounded bg-muted/30" />
            </div>
            <div className="space-y-3">
              {[1, 2, 3].map(j => (
                <div key={j} className="flex items-center gap-3 p-3 rounded-xl bg-muted/20">
                  <div className="w-10 h-10 rounded-xl bg-muted/30" />
                  <div className="flex-1 space-y-1.5">
                    <div className="h-3.5 w-3/4 rounded bg-muted/30" />
                    <div className="h-2.5 w-1/2 rounded bg-muted/20" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
