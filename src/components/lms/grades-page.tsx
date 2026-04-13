'use client'

import { useState, useEffect } from 'react'
import { useAuthStore } from '@/stores/auth-store'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { GraduationCap, Loader2, TrendingUp, Award, BarChart3, CheckCircle2, XCircle, Minus, Sparkles, Download } from 'lucide-react'

export function GradesPage() {
  const { user } = useAuthStore()
  const [grades, setGrades] = useState<any[]>([])
  const [classes, setClasses] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [classFilter, setClassFilter] = useState('all')

  useEffect(() => { loadData() }, [user])

  const loadData = async () => {
    try {
      const [gRes, cRes] = await Promise.all([
        fetch(user?.role === 'siswa' ? `/api/grades?studentId=${user?.id}` : '/api/grades'),
        fetch(user?.role === 'admin' ? '/api/classes' : `/api/classes?userId=${user?.id}`),
      ])
      if (gRes.ok) setGrades(await gRes.json())
      if (cRes.ok) setClasses(await cRes.json())
    } catch (e) { console.error(e) }
    finally { setLoading(false) }
  }

  const filtered = grades.filter(g => {
    return classFilter === 'all' || g.assignment?.classId === classFilter
  })

  const avgScore = filtered.length > 0
    ? Math.round(filtered.reduce((sum, g) => sum + g.score, 0) / filtered.length)
    : 0

  const highestScore = filtered.length > 0 ? Math.max(...filtered.map(g => g.score)) : 0
  const lowestScore = filtered.length > 0 ? Math.min(...filtered.map(g => g.score)) : 0

  const getScoreColor = (score: number, max: number = 100) => {
    const pct = (score / max) * 100
    if (pct >= 80) return 'text-green-700 bg-green-50 dark:bg-green-500/20 dark:text-green-400'
    if (pct >= 60) return 'text-amber-700 bg-amber-50 dark:bg-amber-500/20 dark:text-amber-400'
    return 'text-rose-700 bg-rose-50 dark:bg-rose-500/20 dark:text-rose-400'
  }

  const getScoreIcon = (score: number, max: number = 100) => {
    const pct = (score / max) * 100
    if (pct >= 80) return <CheckCircle2 className="w-4 h-4 text-green-500" />
    if (pct >= 60) return <Minus className="w-4 h-4 text-amber-500" />
    return <XCircle className="w-4 h-4 text-rose-500" />
  }

  const getStatusBadge = (score: number, max: number = 100) => {
    const pct = score / (max || 100)
    if (pct >= 0.8) return <Badge className="bg-green-100 text-green-800 dark:bg-green-500/20 dark:text-green-400">Sangat Baik</Badge>
    if (pct >= 0.6) return <Badge className="bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-400">Cukup</Badge>
    return <Badge className="bg-rose-100 text-rose-800 dark:bg-rose-500/20 dark:text-rose-400">Perlu Perbaikan</Badge>
  }

  // Group grades by class for chart-like display
  const classStats = classes.map((c: any) => {
    const classGrades = grades.filter(g => g.assignment?.classId === c.id)
    const avg = classGrades.length > 0 ? Math.round(classGrades.reduce((s, g) => s + g.score, 0) / classGrades.length) : 0
    return { ...c, avg, count: classGrades.length }
  }).filter(c => c.count > 0)

  const getProgressGradient = (avg: number) => {
    if (avg >= 80) return 'bg-gradient-to-r from-green-500 to-green-400'
    if (avg >= 60) return 'bg-gradient-to-r from-amber-500 to-yellow-400'
    return 'bg-gradient-to-r from-rose-500 to-red-400'
  }

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <Loader2 className="w-8 h-8 animate-spin text-violet-500" />
    </div>
  )

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="animate-slide-up">
        <h2 className="text-2xl font-bold bg-gradient-to-r from-violet-600 via-blue-600 to-cyan-600 bg-clip-text text-transparent">
          {user?.role === 'siswa' ? 'Nilai Saya' : 'Rekap Nilai'}
        </h2>
        <p className="text-sm text-muted-foreground mt-1">
          {user?.role === 'siswa' ? 'Pantau perkembangan nilai Anda' : 'Kelola dan pantau nilai siswa'}
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="glass-card hover-lift p-4 animate-slide-up stagger-1">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl gradient-primary flex items-center justify-center text-white">
              <GraduationCap className="w-5 h-5" />
            </div>
            <div>
              <p className="text-2xl font-bold">{avgScore}</p>
              <p className="text-xs text-muted-foreground">Rata-rata</p>
            </div>
          </div>
        </div>
        <div className="glass-card hover-lift p-4 animate-slide-up stagger-2">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-r from-green-500 to-green-400 flex items-center justify-center text-white">
              <TrendingUp className="w-5 h-5" />
            </div>
            <div>
              <p className="text-2xl font-bold">{highestScore}</p>
              <p className="text-xs text-muted-foreground">Tertinggi</p>
            </div>
          </div>
        </div>
        <div className="glass-card hover-lift p-4 animate-slide-up stagger-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-r from-rose-500 to-red-400 flex items-center justify-center text-white">
              <BarChart3 className="w-5 h-5" />
            </div>
            <div>
              <p className="text-2xl font-bold">{lowestScore}</p>
              <p className="text-xs text-muted-foreground">Terendah</p>
            </div>
          </div>
        </div>
        <div className="glass-card hover-lift p-4 animate-slide-up stagger-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-r from-cyan-500 to-sky-400 flex items-center justify-center text-white">
              <Award className="w-5 h-5" />
            </div>
            <div>
              <p className="text-2xl font-bold">{filtered.length}</p>
              <p className="text-xs text-muted-foreground">Total Nilai</p>
            </div>
          </div>
        </div>
      </div>

      {/* Class averages */}
      {user?.role !== 'siswa' && classStats.length > 0 && (
        <div className="glass-card p-6 animate-slide-up stagger-5">
          <CardHeader className="p-0 pb-4">
            <CardTitle className="text-base flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg gradient-accent flex items-center justify-center text-white">
                <BarChart3 className="w-4 h-4" />
              </div>
              Rata-rata per Kelas
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="space-y-3">
              {classStats.map(c => (
                <div key={c.id} className="flex items-center gap-3">
                  <span className="text-sm w-28 shrink-0 truncate">{c.name}</span>
                  <div className="flex-1 bg-white/5 dark:bg-white/5 rounded-full h-4 overflow-hidden">
                    <div
                      className={`h-full rounded-full ${getProgressGradient(c.avg)} transition-all duration-700`}
                      style={{ width: `${c.avg}%` }}
                    />
                  </div>
                  <span className="text-sm font-semibold w-10 text-right">{c.avg}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </div>
      )}

      {/* Class Filter + Export */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 animate-slide-up stagger-5">
        <Select value={classFilter} onValueChange={setClassFilter}>
          <SelectTrigger className="w-full sm:w-56 glass focus:border-violet-500 focus:ring-violet-500/20">
            <SelectValue placeholder="Filter Kelas" />
          </SelectTrigger>
          <SelectContent className="glass">
            <SelectItem value="all">Semua Kelas</SelectItem>
            {classes.map((c: any) => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}
          </SelectContent>
        </Select>
        {user?.role !== 'siswa' && (
          <button
            onClick={() => window.open('/api/export?type=grades', '_blank')}
            className="flex items-center gap-2 px-4 py-2 rounded-xl gradient-primary text-white text-sm font-medium btn-press hover:shadow-[0_0_20px_rgba(124,58,237,0.3)] transition-all duration-300"
          >
            <Download className="w-4 h-4" />
            Ekspor CSV
          </button>
        )}
      </div>

      {/* Grades Table */}
      {filtered.length === 0 ? (
        <div className="glass-card p-16 text-center animate-fade-in">
          <div className="w-16 h-16 rounded-2xl gradient-primary flex items-center justify-center text-white mx-auto mb-4 animate-float">
            <GraduationCap className="w-8 h-8" />
          </div>
          <p className="text-muted-foreground">Belum ada nilai</p>
          <p className="text-xs text-muted-foreground mt-1">Nilai akan muncul setelah tugas dinilai</p>
        </div>
      ) : (
        <div className="glass-card animate-slide-up stagger-6">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="border-white/10 hover:bg-transparent">
                  {user?.role !== 'siswa' && <TableHead className="text-muted-foreground">Siswa</TableHead>}
                  <TableHead className="text-muted-foreground">Tugas</TableHead>
                  <TableHead className="text-muted-foreground">Nilai</TableHead>
                  <TableHead className="text-muted-foreground">Status</TableHead>
                  <TableHead className="text-muted-foreground">Feedback</TableHead>
                  {user?.role !== 'siswa' && <TableHead className="text-muted-foreground">Dinilai Oleh</TableHead>}
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((g: any) => (
                  <TableRow key={g.id} className="border-white/5 hover:bg-white/5 dark:hover:bg-white/5 transition-colors">
                    {user?.role !== 'siswa' && (
                      <TableCell className="font-medium text-sm">{g.student?.name}</TableCell>
                    )}
                    <TableCell className="text-sm">{g.assignment?.title}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        {getScoreIcon(g.score, g.assignment?.maxScore)}
                        <span className={`font-bold px-2 py-0.5 rounded text-sm ${getScoreColor(g.score, g.assignment?.maxScore)}`}>
                          {g.score}/{g.assignment?.maxScore || 100}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell>{getStatusBadge(g.score, g.assignment?.maxScore)}</TableCell>
                    <TableCell className="text-sm text-muted-foreground max-w-48 truncate">{g.feedback || '-'}</TableCell>
                    {user?.role !== 'siswa' && (
                      <TableCell className="text-sm text-muted-foreground">{g.gradedBy?.name}</TableCell>
                    )}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </div>
      )}
    </div>
  )
}
