'use client'

import { useState, useEffect } from 'react'
import { useAuthStore } from '@/stores/auth-store'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import {
  BarChart3, Users, School, BookOpen, ClipboardList, GraduationCap,
  TrendingUp, TrendingDown, Loader2, FileText, Megaphone, MessageSquare,
  ArrowUpRight, ArrowDownRight, Target, Award, Activity, Sparkles,
} from 'lucide-react'

export function AnalyticsPage() {
  const { user } = useAuthStore()
  const [stats, setStats] = useState<any>(null)
  const [gradeDistribution, setGradeDistribution] = useState<any[]>([])
  const [submissionTrends, setSubmissionTrends] = useState<any[]>([])
  const [classPerformance, setClassPerformance] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [timeRange, setTimeRange] = useState('all')

  useEffect(() => {
    loadAnalytics()
  }, [user, timeRange])

  const loadAnalytics = async () => {
    try {
      const [usersRes, classesRes, subjectsRes, materialsRes, assignmentsRes, gradesRes, submissionsRes] = await Promise.all([
        fetch('/api/users'),
        fetch(user?.role === 'admin' ? '/api/classes' : `/api/classes?userId=${user?.id}`),
        fetch('/api/subjects'),
        fetch('/api/materials'),
        fetch('/api/assignments'),
        fetch('/api/grades'),
        fetch('/api/submissions'),
      ])

      const users = usersRes.ok ? await usersRes.json() : []
      const classes = classesRes.ok ? await classesRes.json() : []
      const subjects = subjectsRes.ok ? await subjectsRes.json() : []
      const materials = materialsRes.ok ? await materialsRes.json() : []
      const assignments = assignmentsRes.ok ? await assignmentsRes.json() : []
      const grades = gradesRes.ok ? await gradesRes.json() : []
      const submissions = submissionsRes.ok ? await submissionsRes.json() : []

      // Compute grade distribution
      const ranges = [
        { label: '0-20', min: 0, max: 20, color: 'from-rose-500 to-red-500', count: 0 },
        { label: '21-40', min: 21, max: 40, color: 'from-amber-500 to-orange-500', count: 0 },
        { label: '41-60', min: 41, max: 60, color: 'from-yellow-500 to-amber-500', count: 0 },
        { label: '61-80', min: 61, max: 80, color: 'from-blue-500 to-indigo-500', count: 0 },
        { label: '81-100', min: 81, max: 100, color: 'from-violet-500 to-purple-500', count: 0 },
      ]
      grades.forEach((g: any) => {
        const range = ranges.find(r => g.score >= r.min && g.score <= r.max)
        if (range) range.count++
      })
      setGradeDistribution(ranges)

      // Compute class performance
      const classPerf = classes.map((c: any) => {
        const classGrades = grades.filter((g: any) => g.assignment?.classId === c.id)
        const avg = classGrades.length > 0
          ? Math.round(classGrades.reduce((sum: number, g: any) => sum + g.score, 0) / classGrades.length)
          : 0
        const classSubmissions = submissions.filter((s: any) => s.assignment?.classId === c.id)
        return {
          id: c.id,
          name: c.name,
          subjectType: c.subjectType,
          avgScore: avg,
          totalGrades: classGrades.length,
          totalSubmissions: classSubmissions.length,
          memberCount: c._count?.members || 0,
        }
      })
      setClassPerformance(classPerf)

      // Submission status distribution
      const statusCounts = {
        submitted: submissions.filter((s: any) => s.status === 'submitted').length,
        graded: submissions.filter((s: any) => s.status === 'graded').length,
        late: submissions.filter((s: any) => s.status === 'late').length,
      }

      setStats({
        totalUsers: Array.isArray(users) ? users.length : 0,
        totalStudents: Array.isArray(users) ? users.filter((u: any) => u.role === 'siswa').length : 0,
        totalGuru: Array.isArray(users) ? users.filter((u: any) => u.role === 'guru').length : 0,
        totalClasses: Array.isArray(classes) ? classes.length : 0,
        totalSubjects: Array.isArray(subjects) ? subjects.length : 0,
        totalMaterials: Array.isArray(materials) ? materials.length : 0,
        totalAssignments: Array.isArray(assignments) ? assignments.length : 0,
        totalGrades: Array.isArray(grades) ? grades.length : 0,
        avgScore: grades.length > 0 ? Math.round(grades.reduce((sum: number, g: any) => sum + g.score, 0) / grades.length) : 0,
        highestScore: grades.length > 0 ? Math.max(...grades.map((g: any) => g.score)) : 0,
        lowestScore: grades.length > 0 ? Math.min(...grades.map((g: any) => g.score)) : 0,
        passRate: grades.length > 0 ? Math.round(grades.filter((g: any) => g.score >= 60).length / grades.length * 100) : 0,
        ...statusCounts,
      })

      setSubmissionTrends([
        { label: 'Dikumpulkan', count: statusCounts.submitted, color: 'from-blue-500 to-indigo-500', icon: ClipboardList },
        { label: 'Dinilai', count: statusCounts.graded, color: 'from-green-500 to-green-600', icon: GraduationCap },
        { label: 'Terlambat', count: statusCounts.late, color: 'from-rose-500 to-red-500', icon: TrendingDown },
      ])
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(false)
    }
  }

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <Loader2 className="w-8 h-8 animate-spin text-violet-500" />
    </div>
  )

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 animate-slide-up">
        <div>
          <h2 className="text-2xl font-bold bg-gradient-to-r from-violet-600 via-blue-600 to-cyan-600 bg-clip-text text-transparent">
            Analitik & Laporan
          </h2>
          <p className="text-sm text-muted-foreground mt-1">Pantau performa dan statistik pembelajaran</p>
        </div>
        <Badge variant="outline" className="glass px-3 py-1.5 text-sm">
          <Activity className="w-3.5 h-3.5 mr-1.5 text-green-500" />
          Data Real-time
        </Badge>
      </div>

      {/* Overview Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 animate-slide-up stagger-1" style={{ animationFillMode: 'forwards', opacity: 0 }}>
        <OverviewCard icon={Users} label="Total Pengguna" value={stats?.totalUsers || 0} accent="purple" sub={`${stats?.totalStudents || 0} siswa, ${stats?.totalGuru || 0} guru`} />
        <OverviewCard icon={School} label="Total Kelas" value={stats?.totalClasses || 0} accent="blue" />
        <OverviewCard icon={ClipboardList} label="Total Tugas" value={stats?.totalAssignments || 0} accent="cyan" />
        <OverviewCard icon={GraduationCap} label="Rata-rata Nilai" value={stats?.avgScore || 0} accent="violet" sub={stats?.avgScore >= 70 ? 'Di atas KKM' : 'Di bawah KKM'} />
      </div>

      {/* Performance Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 animate-slide-up stagger-2" style={{ animationFillMode: 'forwards', opacity: 0 }}>
        <div className="gradient-border-wrap">
          <div className="gradient-border-inner glass-card-enhanced rounded-2xl p-5 hover-lift transition-all duration-300">
            <div className="flex items-center justify-between mb-3">
              <div className="w-10 h-10 rounded-lg icon-gradient-green flex items-center justify-center shadow-lg">
                <TrendingUp className="w-5 h-5 text-white" />
              </div>
              <Badge className="bg-green-100 text-green-700 dark:bg-green-500/20 dark:text-green-400 border-0 text-[10px]">
                <ArrowUpRight className="w-3 h-3 mr-0.5" /> Baik
              </Badge>
            </div>
            <p className="text-2xl font-bold text-foreground">{stats?.passRate || 0}%</p>
            <p className="text-sm text-muted-foreground">Tingkat Kelulusan</p>
            <div className="mt-3 h-2 bg-muted/30 rounded-full overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-green-500 to-green-600 transition-all duration-1000"
                style={{ width: `${stats?.passRate || 0}%` }}
              />
            </div>
          </div>
        </div>

        <div className="gradient-border-wrap">
          <div className="gradient-border-inner glass-card-enhanced rounded-2xl p-5 hover-lift transition-all duration-300">
            <div className="flex items-center justify-between mb-3">
              <div className="w-10 h-10 rounded-lg icon-gradient-amber flex items-center justify-center shadow-lg">
                <Award className="w-5 h-5 text-white" />
              </div>
              <Badge className="bg-violet-100 text-violet-700 dark:bg-violet-500/20 dark:text-violet-400 border-0 text-[10px]">
                Tertinggi
              </Badge>
            </div>
            <p className="text-2xl font-bold text-foreground">{stats?.highestScore || 0}</p>
            <p className="text-sm text-muted-foreground">Nilai Tertinggi</p>
            <div className="mt-3 flex items-center gap-2">
              <Target className="w-3.5 h-3.5 text-amber-500" />
              <span className="text-xs text-muted-foreground">Target: 100</span>
            </div>
          </div>
        </div>

        <div className="gradient-border-wrap">
          <div className="gradient-border-inner glass-card-enhanced rounded-2xl p-5 hover-lift transition-all duration-300">
            <div className="flex items-center justify-between mb-3">
              <div className="w-10 h-10 rounded-lg icon-gradient-rose flex items-center justify-center shadow-lg">
                <Target className="w-5 h-5 text-white" />
              </div>
              <Badge className="bg-rose-100 text-rose-700 dark:bg-rose-500/20 dark:text-rose-400 border-0 text-[10px]">
                Terendah
              </Badge>
            </div>
            <p className="text-2xl font-bold text-foreground">{stats?.lowestScore || 0}</p>
            <p className="text-sm text-muted-foreground">Nilai Terendah</p>
            <div className="mt-3 flex items-center gap-2">
              {stats?.lowestScore < 60 ? (
                <TrendingDown className="w-3.5 h-3.5 text-rose-500" />
              ) : (
                <TrendingUp className="w-3.5 h-3.5 text-green-500" />
              )}
              <span className="text-xs text-muted-foreground">
                {stats?.lowestScore < 60 ? 'Di bawah KKM' : 'Di atas KKM'}
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Grade Distribution Chart */}
        <div className="glass-card-enhanced rounded-2xl p-5 animate-slide-up stagger-3" style={{ animationFillMode: 'forwards', opacity: 0 }}>
          <div className="flex items-center gap-2 mb-5">
            <div className="w-8 h-8 rounded-lg icon-gradient-purple flex items-center justify-center">
              <BarChart3 className="w-4 h-4 text-white" />
            </div>
            <h3 className="font-semibold text-foreground">Distribusi Nilai</h3>
          </div>
          <div className="space-y-3">
            {gradeDistribution.map((range, i) => {
              const maxCount = Math.max(...gradeDistribution.map(r => r.count), 1)
              const widthPercent = (range.count / maxCount) * 100
              return (
                <div key={range.label} className="group">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-medium text-muted-foreground">{range.label}</span>
                    <span className="text-xs font-bold text-foreground">{range.count}</span>
                  </div>
                  <div className="h-8 bg-muted/20 rounded-lg overflow-hidden relative">
                    <div
                      className={`h-full rounded-lg bg-gradient-to-r ${range.color} transition-all duration-1000 ease-out relative overflow-hidden`}
                      style={{ width: `${Math.max(widthPercent, 2)}%` }}
                    >
                      <div className="absolute inset-0 animate-shimmer-slide" />
                    </div>
                    {range.count > 0 && (
                      <span className="absolute inset-0 flex items-center justify-center text-[10px] font-bold text-white/90 mix-blend-difference">
                        {range.count > 0 ? `${Math.round(range.count / Math.max(gradeDistribution.reduce((s, r) => s + r.count, 0), 1) * 100)}%` : ''}
                      </span>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
          <div className="mt-4 pt-3 border-t border-border/30">
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>Total: {gradeDistribution.reduce((s, r) => s + r.count, 0)} nilai</span>
              <span>Rata-rata: {stats?.avgScore || 0}</span>
            </div>
          </div>
        </div>

        {/* Submission Trends */}
        <div className="glass-card-enhanced rounded-2xl p-5 animate-slide-up stagger-4" style={{ animationFillMode: 'forwards', opacity: 0 }}>
          <div className="flex items-center gap-2 mb-5">
            <div className="w-8 h-8 rounded-lg icon-gradient-blue flex items-center justify-center">
              <Activity className="w-4 h-4 text-white" />
            </div>
            <h3 className="font-semibold text-foreground">Status Pengumpulan</h3>
          </div>
          <div className="space-y-4">
            {submissionTrends.map((trend, i) => {
              const Icon = trend.icon
              const total = submissionTrends.reduce((s, t) => s + t.count, 0)
              const percent = total > 0 ? Math.round(trend.count / total * 100) : 0
              return (
                <div key={trend.label} className="group">
                  <div className="flex items-center gap-3 p-3 glass-card rounded-xl hover-lift transition-all duration-200">
                    <div className={`w-10 h-10 rounded-lg bg-gradient-to-br ${trend.color} flex items-center justify-center shadow-lg shrink-0`}>
                      <Icon className="w-4 h-4 text-white" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-sm font-medium text-foreground">{trend.label}</span>
                        <span className="text-sm font-bold text-foreground">{trend.count}</span>
                      </div>
                      <div className="h-2 bg-muted/30 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full bg-gradient-to-r ${trend.color} transition-all duration-1000`}
                          style={{ width: `${Math.max(percent, 2)}%` }}
                        />
                      </div>
                    </div>
                    <span className="text-xs font-bold text-muted-foreground">{percent}%</span>
                  </div>
                </div>
              )
            })}
          </div>
          <div className="mt-4 pt-3 border-t border-border/30">
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>Total: {submissionTrends.reduce((s, t) => s + t.count, 0)} pengumpulan</span>
              <span>Dinilai: {stats?.graded || 0}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Class Performance */}
      <div className="glass-card-enhanced rounded-2xl p-5 animate-slide-up stagger-5" style={{ animationFillMode: 'forwards', opacity: 0 }}>
        <div className="flex items-center gap-2 mb-5">
          <div className="w-8 h-8 rounded-lg icon-gradient-cyan flex items-center justify-center">
            <School className="w-4 h-4 text-white" />
          </div>
          <h3 className="font-semibold text-foreground">Performa per Kelas</h3>
        </div>
        {classPerformance.length === 0 ? (
          <div className="text-center py-8">
            <School className="w-10 h-10 mx-auto text-muted-foreground/40 mb-2" />
            <p className="text-sm text-muted-foreground">Belum ada data kelas</p>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {classPerformance.map((c: any, i: number) => (
              <div key={c.id} className="glass-card rounded-xl p-4 hover-lift ring-on-hover transition-all duration-200">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <div className={`w-8 h-8 rounded-lg ${
                      c.subjectType === 'PPLG' ? 'bg-gradient-to-br from-violet-500 to-blue-500' :
                      c.subjectType === 'Normatif' ? 'bg-gradient-to-br from-amber-500 to-orange-500' :
                      'bg-gradient-to-br from-cyan-500 to-blue-500'
                    } flex items-center justify-center shadow-md`}>
                      <School className="w-3.5 h-3.5 text-white" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-foreground truncate">{c.name}</p>
                      <p className="text-[10px] text-muted-foreground">{c.memberCount} anggota</p>
                    </div>
                  </div>
                  <Badge variant="outline" className="text-[10px] shrink-0">{c.subjectType}</Badge>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div className="text-center p-2 rounded-lg bg-muted/20">
                    <p className={`text-lg font-bold ${c.avgScore >= 70 ? 'text-green-600 dark:text-green-400' : c.avgScore >= 50 ? 'text-amber-600 dark:text-amber-400' : 'text-rose-600 dark:text-rose-400'}`}>
                      {c.avgScore || '-'}
                    </p>
                    <p className="text-[10px] text-muted-foreground">Rata-rata</p>
                  </div>
                  <div className="text-center p-2 rounded-lg bg-muted/20">
                    <p className="text-lg font-bold text-foreground">{c.totalSubmissions}</p>
                    <p className="text-[10px] text-muted-foreground">Tugas</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Resource Overview */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 animate-slide-up stagger-6" style={{ animationFillMode: 'forwards', opacity: 0 }}>
        <ResourceCard icon={FileText} label="Materi" value={stats?.totalMaterials || 0} accent="amber" description="Total materi pembelajaran" />
        <ResourceCard icon={BookOpen} label="Mata Pelajaran" value={stats?.totalSubjects || 0} accent="cyan" description="Mata pelajaran terdaftar" />
        <ResourceCard icon={ClipboardList} label="Tugas Aktif" value={stats?.totalAssignments || 0} accent="blue" description="Total tugas dibuat" />
        <ResourceCard icon={GraduationCap} label="Nilai" value={stats?.totalGrades || 0} accent="purple" description="Total nilai tercatat" />
      </div>
    </div>
  )
}

function OverviewCard({ icon: Icon, label, value, accent, sub }: {
  icon: any; label: string; value: number; accent: string; sub?: string
}) {
  const accentMap: Record<string, string> = {
    purple: 'icon-gradient-purple',
    blue: 'icon-gradient-blue',
    cyan: 'icon-gradient-cyan',
    amber: 'icon-gradient-amber',
    rose: 'icon-gradient-rose',
    violet: 'icon-gradient-purple',
    green: 'icon-gradient-green',
  }
  return (
    <div className="gradient-border-wrap">
      <div className="gradient-border-inner glass-card rounded-xl p-4 hover-lift transition-all duration-300">
        <div className="flex items-center gap-3">
          <div className={`w-10 h-10 rounded-lg ${accentMap[accent] || 'icon-gradient-purple'} flex items-center justify-center shadow-lg`}>
            <Icon className="w-4 h-4 text-white" />
          </div>
          <div className="min-w-0">
            <p className="text-xl font-bold tabular-nums text-foreground">{value}</p>
            <p className="text-[11px] text-muted-foreground truncate">{label}</p>
            {sub && <p className="text-[10px] text-muted-foreground/60 truncate">{sub}</p>}
          </div>
        </div>
      </div>
    </div>
  )
}

function ResourceCard({ icon: Icon, label, value, accent, description }: {
  icon: any; label: string; value: number; accent: string; description: string
}) {
  const accentMap: Record<string, string> = {
    purple: 'icon-gradient-purple',
    blue: 'icon-gradient-blue',
    cyan: 'icon-gradient-cyan',
    amber: 'icon-gradient-amber',
    rose: 'icon-gradient-rose',
    violet: 'icon-gradient-purple',
  }
  return (
    <div className="glass-card rounded-xl p-4 hover-lift ring-on-hover transition-all duration-200">
      <div className="flex items-center gap-3 mb-3">
        <div className={`w-9 h-9 rounded-lg ${accentMap[accent] || 'icon-gradient-purple'} flex items-center justify-center shadow-md`}>
          <Icon className="w-4 h-4 text-white" />
        </div>
        <div>
          <p className="text-lg font-bold tabular-nums text-foreground">{value}</p>
          <p className="text-xs text-muted-foreground">{label}</p>
        </div>
      </div>
      <p className="text-[11px] text-muted-foreground/60">{description}</p>
    </div>
  )
}
