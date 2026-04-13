'use client'

import { useState, useEffect } from 'react'
import { useAuthStore } from '@/stores/auth-store'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import {
  FileCheck, Download, GraduationCap, TrendingUp, TrendingDown, Minus,
  Award, BookOpen, BarChart3, Loader2, Printer
} from 'lucide-react'

interface GradeData {
  id: string
  score: number
  feedback?: string
  assignment: { id: string; title: string; maxScore: number; class: { id: string; name: string; subjectType: string }; subject?: { id: string; name: string; type: string } }
  gradedBy: { id: string; name: string }
  createdAt: string
}

interface AttendanceData {
  id: string
  status: string
  date: string
  class: { id: string; name: string }
}

interface ClassData {
  id: string
  name: string
  subjectType: string
  members: { userId: string; user: { id: string; name: string; role: string } }[]
}

export function ReportCardPage() {
  const { user } = useAuthStore()
  const [grades, setGrades] = useState<GradeData[]>([])
  const [attendances, setAttendances] = useState<AttendanceData[]>([])
  const [classes, setClasses] = useState<ClassData[]>([])
  const [selectedClassId, setSelectedClassId] = useState<string>('all')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const load = async () => {
      try {
        const [gradesRes, attendRes, classesRes] = await Promise.all([
          fetch(`/api/grades?studentId=${user?.id}`),
          fetch(`/api/attendance?studentId=${user?.id}`),
          fetch('/api/classes'),
        ])

        if (gradesRes.ok) setGrades(await gradesRes.json())
        if (attendRes.ok) setAttendances(await attendRes.json())
        if (classesRes.ok) setClasses(await classesRes.json())
      } catch { /* ignore */ }
      setLoading(false)
    }
    load()
  }, [user?.id])

  // Filter data by class
  const filteredGrades = selectedClassId === 'all'
    ? grades
    : grades.filter(g => g.assignment.class.id === selectedClassId)

  const filteredAttendances = selectedClassId === 'all'
    ? attendances
    : attendances.filter(a => a.class.id === selectedClassId)

  // Calculate stats
  const avgScore = filteredGrades.length > 0
    ? filteredGrades.reduce((s, g) => s + (g.score / g.assignment.maxScore * 100), 0) / filteredGrades.length
    : 0

  const attendanceRate = filteredAttendances.length > 0
    ? (filteredAttendances.filter(a => a.status === 'present' || a.status === 'late').length / filteredAttendances.length * 100)
    : 0

  const totalPresent = filteredAttendances.filter(a => a.status === 'present').length
  const totalAbsent = filteredAttendances.filter(a => a.status === 'absent').length
  const totalLate = filteredAttendances.filter(a => a.status === 'late').length
  const totalExcused = filteredAttendances.filter(a => a.status === 'excused').length

  // Group grades by subject
  const subjectGroups: Record<string, { name: string; type: string; grades: GradeData[] }> = {}
  filteredGrades.forEach(g => {
    const subjectName = g.assignment.subject?.name || g.assignment.title
    const subjectType = g.assignment.subject?.type || g.assignment.class.subjectType || 'PPLG'
    if (!subjectGroups[subjectName]) {
      subjectGroups[subjectName] = { name: subjectName, type: subjectType, grades: [] }
    }
    subjectGroups[subjectName].grades.push(g)
  })

  // Grade letter
  const getGradeLetter = (percentage: number) => {
    if (percentage >= 90) return 'A'
    if (percentage >= 80) return 'B'
    if (percentage >= 70) return 'C'
    if (percentage >= 60) return 'D'
    return 'E'
  }

  const getGradeColor = (letter: string) => {
    switch (letter) {
      case 'A': return 'text-green-500'
      case 'B': return 'text-blue-500'
      case 'C': return 'text-amber-500'
      case 'D': return 'text-orange-500'
      default: return 'text-red-500'
    }
  }

  const getSubjectGradient = (type: string) => {
    switch (type) {
      case 'PPLG': return 'from-violet-500 to-purple-500'
      case 'Normatif': return 'from-amber-500 to-orange-500'
      case 'Adaptif': return 'from-cyan-500 to-blue-500'
      default: return 'from-violet-500 to-blue-500'
    }
  }

  const userClasses = classes.filter(c =>
    c.members.some(m => m.userId === user?.id)
  )

  // Print / Export
  const handlePrint = () => {
    window.print()
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="w-8 h-8 animate-spin text-violet-500" />
      </div>
    )
  }

  return (
    <div className="space-y-6 print:space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between print:hidden">
        <div>
          <h2 className="text-2xl font-bold gradient-text flex items-center gap-2">
            <FileCheck className="w-6 h-6" /> Rapor
          </h2>
          <p className="text-sm text-muted-foreground mt-1">Laporan hasil belajar per kelas</p>
        </div>
        <div className="flex items-center gap-3">
          <Select value={selectedClassId} onValueChange={setSelectedClassId}>
            <SelectTrigger className="w-48 glass-card">
              <SelectValue placeholder="Semua Kelas" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Semua Kelas</SelectItem>
              {userClasses.map(c => (
                <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button onClick={handlePrint} variant="outline"
            className="border-violet-500/30 text-violet-500 hover:bg-violet-500/10">
            <Printer className="w-4 h-4 mr-1" /> Cetak
          </Button>
        </div>
      </div>

      {/* Print Header */}
      <div className="hidden print:block text-center mb-6">
        <h1 className="text-xl font-bold">RAPOR DIGITAL</h1>
        <p className="text-sm">SMK Telekomunikasi Tunas Harapan</p>
        <p className="text-sm mt-1">Nama: {user?.name} | NIS: {user?.nipNis || '-'}</p>
      </div>

      {/* Student Info Card */}
      <div className="glass-card-enhanced noise-bg rounded-2xl p-6 print:border print:border-gray-300 print:bg-white">
        <div className="flex items-center gap-4 mb-4">
          <div className="w-14 h-14 rounded-xl bg-gradient-to-r from-violet-500 to-blue-500 flex items-center justify-center">
            <span className="text-2xl font-bold text-white">{user?.name?.charAt(0)}</span>
          </div>
          <div>
            <h3 className="font-bold text-lg">{user?.name}</h3>
            <p className="text-sm text-muted-foreground">{user?.email} • {user?.nipNis || '-'}</p>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { icon: GraduationCap, label: 'Rata-rata Nilai', value: `${avgScore.toFixed(1)}%`, color: avgScore >= 70 ? 'text-green-500' : avgScore >= 50 ? 'text-amber-500' : 'text-red-500' },
            { icon: Award, label: 'Predikat', value: getGradeLetter(avgScore), color: getGradeColor(getGradeLetter(avgScore)) },
            { icon: BarChart3, label: 'Kehadiran', value: `${attendanceRate.toFixed(0)}%`, color: attendanceRate >= 80 ? 'text-green-500' : 'text-amber-500' },
            { icon: BookOpen, label: 'Jumlah Tugas', value: `${filteredGrades.length}`, color: 'text-blue-500' },
          ].map((s, i) => (
            <div key={i} className="glass-card rounded-xl p-4 text-center animate-slide-up"
              style={{ animationDelay: `${i * 100}ms` }}>
              <s.icon className={`w-6 h-6 mx-auto mb-2 ${s.color}`} />
              <p className={`text-2xl font-bold ${s.color}`}>{s.value}</p>
              <p className="text-[11px] text-muted-foreground">{s.label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Subject Grades Table */}
      <div className="glass-card rounded-2xl overflow-hidden print:border print:border-gray-300">
        <div className="p-5 border-b border-border/30">
          <h3 className="font-bold flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-violet-500" /> Nilai per Mata Pelajaran
          </h3>
        </div>
        {Object.keys(subjectGroups).length === 0 ? (
          <div className="p-8 text-center">
            <GraduationCap className="w-12 h-12 mx-auto text-muted-foreground/20 mb-3 animate-float" />
            <p className="text-muted-foreground">Belum ada nilai yang tercatat</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border/30 bg-muted/30">
                  <th className="text-left px-5 py-3 font-semibold text-muted-foreground">Mata Pelajaran</th>
                  <th className="text-center px-3 py-3 font-semibold text-muted-foreground">Tipe</th>
                  <th className="text-center px-3 py-3 font-semibold text-muted-foreground">Tugas</th>
                  <th className="text-center px-3 py-3 font-semibold text-muted-foreground">Rata-rata</th>
                  <th className="text-center px-3 py-3 font-semibold text-muted-foreground">Predikat</th>
                </tr>
              </thead>
              <tbody>
                {Object.entries(subjectGroups).map(([key, subject], i) => {
                  const avg = subject.grades.reduce((s, g) => s + (g.score / g.assignment.maxScore * 100), 0) / subject.grades.length
                  const letter = getGradeLetter(avg)
                  return (
                    <tr key={key} className="border-b border-border/20 hover:bg-muted/10 transition-colors animate-slide-up"
                      style={{ animationDelay: `${i * 60}ms` }}>
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-2">
                          <div className={`w-2 h-8 rounded-full bg-gradient-to-b ${getSubjectGradient(subject.type)}`} />
                          <span className="font-medium">{subject.name}</span>
                        </div>
                      </td>
                      <td className="text-center px-3 py-3">
                        <Badge variant="outline" className="text-[10px]">{subject.type}</Badge>
                      </td>
                      <td className="text-center px-3 py-3">{subject.grades.length}</td>
                      <td className="text-center px-3 py-3">
                        <span className={`font-bold ${avg >= 70 ? 'text-green-500' : avg >= 50 ? 'text-amber-500' : 'text-red-500'}`}>
                          {avg.toFixed(1)}%
                        </span>
                      </td>
                      <td className="text-center px-3 py-3">
                        <span className={`text-lg font-bold ${getGradeColor(letter)}`}>{letter}</span>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Attendance Summary */}
      <div className="glass-card rounded-2xl p-5 print:border print:border-gray-300">
        <h3 className="font-bold mb-4 flex items-center gap-2">
          <BarChart3 className="w-5 h-5 text-blue-500" /> Ringkasan Kehadiran
        </h3>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
          {[
            { label: 'Total Pertemuan', value: filteredAttendances.length, color: 'from-blue-500 to-cyan-500' },
            { label: 'Hadir', value: totalPresent, color: 'from-green-500 to-emerald-500' },
            { label: 'Tidak Hadir', value: totalAbsent, color: 'from-red-500 to-rose-500' },
            { label: 'Terlambat', value: totalLate, color: 'from-amber-500 to-orange-500' },
            { label: 'Izin', value: totalExcused, color: 'from-blue-500 to-indigo-500' },
          ].map((s, i) => (
            <div key={i} className="glass-card rounded-xl p-3 text-center animate-slide-up"
              style={{ animationDelay: `${i * 60}ms` }}>
              <div className={`w-8 h-8 rounded-lg bg-gradient-to-r ${s.color} flex items-center justify-center mx-auto mb-1`}>
                <span className="text-white text-sm font-bold">{s.value}</span>
              </div>
              <p className="text-[10px] text-muted-foreground">{s.label}</p>
            </div>
          ))}
        </div>

        {/* Attendance Progress Bar */}
        {filteredAttendances.length > 0 && (
          <div className="mt-4">
            <div className="flex justify-between text-xs text-muted-foreground mb-1">
              <span>Tingkat Kehadiran</span>
              <span className="font-bold">{attendanceRate.toFixed(0)}%</span>
            </div>
            <div className="w-full h-3 bg-muted/50 rounded-full overflow-hidden">
              <div className="h-full rounded-full bg-gradient-to-r from-green-500 to-emerald-500 progress-bar-animated transition-all duration-1000"
                style={{ width: `${attendanceRate}%` }} />
            </div>
          </div>
        )}
      </div>

      {/* Individual Grades Detail */}
      <div className="glass-card rounded-2xl p-5 print:border print:border-gray-300">
        <h3 className="font-bold mb-4 flex items-center gap-2">
          <FileCheck className="w-5 h-5 text-cyan-500" /> Detail Nilai
        </h3>
        {filteredGrades.length === 0 ? (
          <p className="text-muted-foreground text-sm text-center py-4">Belum ada nilai</p>
        ) : (
          <div className="space-y-2">
            {filteredGrades.map((g, i) => {
              const pct = (g.score / g.assignment.maxScore) * 100
              const letter = getGradeLetter(pct)
              return (
                <div key={g.id} className="flex items-center gap-3 p-3 rounded-xl hover:bg-muted/10 transition-colors animate-slide-up"
                  style={{ animationDelay: `${i * 40}ms` }}>
                  <div className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0
                    ${pct >= 70 ? 'bg-green-500/10 text-green-500' : pct >= 50 ? 'bg-amber-500/10 text-amber-500' : 'bg-red-500/10 text-red-500'}`}>
                    <span className="text-sm font-bold">{letter}</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{g.assignment.title}</p>
                    <p className="text-xs text-muted-foreground">{g.assignment.class.name} • {g.assignment.subject?.name || '-'}</p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className={`text-sm font-bold ${pct >= 70 ? 'text-green-500' : pct >= 50 ? 'text-amber-500' : 'text-red-500'}`}>
                      {g.score}/{g.assignment.maxScore}
                    </p>
                    <p className="text-[10px] text-muted-foreground">{pct.toFixed(0)}%</p>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
