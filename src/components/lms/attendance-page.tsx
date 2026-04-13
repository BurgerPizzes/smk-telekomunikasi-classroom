'use client'

import { useState, useEffect, useMemo, useCallback } from 'react'
import { useAuthStore } from '@/stores/auth-store'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import {
  ClipboardCheck, Loader2, CheckCircle2, XCircle, Clock, AlertTriangle,
  Users, CalendarDays, TrendingUp, UserCheck, StickyNote, Filter,
} from 'lucide-react'
import { useToast } from '@/hooks/use-toast'

const statusConfig: Record<string, { label: string; color: string; icon: any; bgLight: string; bgDark: string; gradient: string }> = {
  present: {
    label: 'Hadir',
    color: 'text-green-600 dark:text-green-400',
    icon: CheckCircle2,
    bgLight: 'bg-green-100 border-green-200',
    bgDark: 'dark:bg-green-500/10 dark:border-green-500/20',
    gradient: 'from-green-500 to-green-600',
  },
  absent: {
    label: 'Tidak Hadir',
    color: 'text-red-600 dark:text-red-400',
    icon: XCircle,
    bgLight: 'bg-red-100 border-red-200',
    bgDark: 'dark:bg-red-500/10 dark:border-red-500/20',
    gradient: 'from-red-500 to-red-600',
  },
  late: {
    label: 'Terlambat',
    color: 'text-amber-600 dark:text-amber-400',
    icon: Clock,
    bgLight: 'bg-amber-100 border-amber-200',
    bgDark: 'dark:bg-amber-500/10 dark:border-amber-500/20',
    gradient: 'from-amber-500 to-orange-500',
  },
  excused: {
    label: 'Izin',
    color: 'text-blue-600 dark:text-blue-400',
    icon: AlertTriangle,
    bgLight: 'bg-blue-100 border-blue-200',
    bgDark: 'dark:bg-blue-500/10 dark:border-blue-500/20',
    gradient: 'from-blue-500 to-blue-600',
  },
}

// ── Student Attendance View ───────────────────────────────────────
function StudentAttendanceView({ user }: { user: any }) {
  const [myRecords, setMyRecords] = useState<any[]>([])
  const [classes, setClasses] = useState<any[]>([])
  const [selectedClassId, setSelectedClassId] = useState<string>('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const load = async () => {
      try {
        const classesRes = await fetch(`/api/classes?userId=${user?.id}`)
        if (classesRes.ok) {
          const data = await classesRes.json()
          setClasses(data)
          if (data.length > 0) setSelectedClassId(data[0].id)
        }
      } catch (e) { console.error(e) }
      finally { setLoading(false) }
    }
    load()
  }, [user])

  useEffect(() => {
    if (!selectedClassId || !user?.id) return
    const loadRecords = async () => {
      try {
        const res = await fetch(`/api/attendance?studentId=${user.id}&classId=${selectedClassId}`)
        if (res.ok) setMyRecords(await res.json())
      } catch (e) { console.error(e) }
    }
    loadRecords()
  }, [selectedClassId, user?.id])

  const myStats = useMemo(() => {
    const total = myRecords.length
    const present = myRecords.filter((r: any) => r.status === 'present').length
    const absent = myRecords.filter((r: any) => r.status === 'absent').length
    const late = myRecords.filter((r: any) => r.status === 'late').length
    const excused = myRecords.filter((r: any) => r.status === 'excused').length
    const percentage = total > 0 ? Math.round((present / total) * 100) : 0
    return { total, present, absent, late, excused, percentage }
  }, [myRecords])

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <Loader2 className="w-8 h-8 animate-spin text-violet-500" />
    </div>
  )

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="animate-slide-up">
        <h2 className="text-2xl font-bold bg-gradient-to-r from-violet-600 via-blue-600 to-cyan-600 bg-clip-text text-transparent">
          Absensi Saya
        </h2>
        <p className="text-sm text-muted-foreground mt-1">Pantau catatan kehadiran Anda</p>
      </div>

      {/* Attendance Donut Chart */}
      <div className="glass-card-enhanced rounded-2xl p-6 animate-slide-up stagger-1" style={{ animationFillMode: 'forwards', opacity: 0 }}>
        <div className="flex flex-col sm:flex-row items-center gap-6">
          {/* SVG Donut */}
          <div className="relative w-36 h-36 shrink-0">
            <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90">
              {myStats.total > 0 ? (
                <>
                  {/* Background circle */}
                  <circle cx="50" cy="50" r="40" fill="none" stroke="currentColor" className="text-muted/20" strokeWidth="12" />
                  {/* Present arc */}
                  {myStats.percentage > 0 && (
                    <circle cx="50" cy="50" r="40" fill="none"
                      stroke="rgb(34 197 94)" strokeWidth="12"
                      strokeDasharray={`${myStats.percentage * 2.51} 251`}
                      strokeLinecap="round" className="transition-all duration-1000"
                    />
                  )}
                </>
              ) : (
                <circle cx="50" cy="50" r="40" fill="none" stroke="currentColor" className="text-muted/20" strokeWidth="12" />
              )}
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-2xl font-bold text-foreground">{myStats.percentage}%</span>
              <span className="text-[10px] text-muted-foreground">Kehadiran</span>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 flex-1 w-full">
            {[
              { label: 'Hadir', value: myStats.present, gradient: 'from-green-500 to-green-600', icon: CheckCircle2, color: 'text-green-600 dark:text-green-400' },
              { label: 'Tidak Hadir', value: myStats.absent, gradient: 'from-red-500 to-red-600', icon: XCircle, color: 'text-red-600 dark:text-red-400' },
              { label: 'Terlambat', value: myStats.late, gradient: 'from-amber-500 to-orange-500', icon: Clock, color: 'text-amber-600 dark:text-amber-400' },
              { label: 'Izin', value: myStats.excused, gradient: 'from-blue-500 to-blue-600', icon: AlertTriangle, color: 'text-blue-600 dark:text-blue-400' },
            ].map((s) => (
              <div key={s.label} className="glass-card rounded-xl p-3 text-center hover-lift transition-all duration-200">
                <div className={`w-8 h-8 rounded-lg bg-gradient-to-br ${s.gradient} flex items-center justify-center mx-auto mb-2 shadow-md`}>
                  <s.icon className="w-4 h-4 text-white" />
                </div>
                <p className={`text-xl font-bold tabular-nums ${s.color}`}>{s.value}</p>
                <p className="text-[10px] text-muted-foreground">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Class Filter */}
      <div className="animate-slide-up stagger-2" style={{ animationFillMode: 'forwards', opacity: 0 }}>
        <Select value={selectedClassId} onValueChange={setSelectedClassId}>
          <SelectTrigger className="w-full sm:w-56 glass focus:border-violet-500 focus:ring-violet-500/20">
            <SelectValue placeholder="Pilih Kelas" />
          </SelectTrigger>
          <SelectContent className="glass">
            {classes.map((c: any) => (
              <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Records Table */}
      {myRecords.length === 0 ? (
        <div className="glass-card p-16 text-center animate-fade-in">
          <div className="w-16 h-16 rounded-2xl gradient-primary flex items-center justify-center text-white mx-auto mb-4 animate-float">
            <ClipboardCheck className="w-8 h-8" />
          </div>
          <p className="text-muted-foreground">Belum ada catatan absensi</p>
          <p className="text-xs text-muted-foreground mt-1">Catatan absensi Anda akan muncul di sini</p>
        </div>
      ) : (
        <div className="glass-card rounded-2xl overflow-hidden animate-slide-up stagger-3" style={{ animationFillMode: 'forwards', opacity: 0 }}>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border/30">
                  <th className="text-left text-xs font-medium text-muted-foreground px-5 py-3">Tanggal</th>
                  <th className="text-left text-xs font-medium text-muted-foreground px-5 py-3">Kelas</th>
                  <th className="text-left text-xs font-medium text-muted-foreground px-5 py-3">Status</th>
                  <th className="text-left text-xs font-medium text-muted-foreground px-5 py-3">Catatan</th>
                  <th className="text-left text-xs font-medium text-muted-foreground px-5 py-3">Dicatat Oleh</th>
                </tr>
              </thead>
              <tbody>
                {myRecords.map((record: any, i: number) => {
                  const config = statusConfig[record.status]
                  const StatusIcon = config?.icon || CheckCircle2
                  return (
                    <tr key={record.id} className="border-b border-border/10 hover:bg-white/5 dark:hover:bg-white/5 transition-colors">
                      <td className="px-5 py-3 text-sm">
                        {new Date(record.date).toLocaleDateString('id-ID', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })}
                      </td>
                      <td className="px-5 py-3 text-sm">{record.class?.name || '-'}</td>
                      <td className="px-5 py-3">
                        <Badge variant="outline" className={`text-[11px] px-2.5 py-0.5 border ${config?.bgLight || ''} ${config?.bgDark || ''} ${config?.color || ''}`}>
                          <StatusIcon className="w-3 h-3 mr-1" />
                          {config?.label || record.status}
                        </Badge>
                      </td>
                      <td className="px-5 py-3 text-sm text-muted-foreground max-w-[200px] truncate">{record.note || '-'}</td>
                      <td className="px-5 py-3 text-sm text-muted-foreground">{record.markedBy?.name || '-'}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}

// ── Teacher/Admin Attendance View ──────────────────────────────────
function TeacherAdminView({ user }: { user: any }) {
  const { toast } = useToast()
  const [classes, setClasses] = useState<any[]>([])
  const [selectedClassId, setSelectedClassId] = useState<string>('')
  const [selectedDate, setSelectedDate] = useState<string>(new Date().toISOString().split('T')[0])
  const [members, setMembers] = useState<any[]>([])
  const [attendanceRecords, setAttendanceRecords] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [history, setHistory] = useState<any[]>([])
  const [viewMode, setViewMode] = useState<'mark' | 'history'>('mark')
  const [noteDialogOpen, setNoteDialogOpen] = useState(false)
  const [noteStudentId, setNoteStudentId] = useState<string>('')
  const [noteStatus, setNoteStatus] = useState<string>('')
  const [noteText, setNoteText] = useState('')

  useEffect(() => { loadClasses() }, [user])

  useEffect(() => {
    if (selectedClassId) {
      loadClassData()
    }
  }, [selectedClassId, selectedDate])

  const loadClasses = async () => {
    try {
      const res = await fetch(user?.role === 'admin' ? '/api/classes' : `/api/classes?userId=${user?.id}`)
      if (res.ok) {
        const data = await res.json()
        setClasses(data)
        if (data.length > 0 && !selectedClassId) {
          setSelectedClassId(data[0].id)
        }
      }
    } catch (e) { console.error(e) }
    finally { setLoading(false) }
  }

  const loadClassData = async () => {
    try {
      const [membersRes, attendanceRes] = await Promise.all([
        fetch(`/api/classes/${selectedClassId}/members`),
        fetch(`/api/attendance?classId=${selectedClassId}&date=${selectedDate}`),
      ])
      if (membersRes.ok) {
        const data = await membersRes.json()
        setMembers(data)
      }
      if (attendanceRes.ok) {
        const data = await attendanceRes.json()
        setAttendanceRecords(data)
      }
    } catch (e) { console.error(e) }
  }

  const loadHistory = async () => {
    if (!selectedClassId) return
    try {
      const res = await fetch(`/api/attendance?classId=${selectedClassId}`)
      if (res.ok) {
        setHistory(await res.json())
      }
    } catch (e) { console.error(e) }
  }

  useEffect(() => {
    if (viewMode === 'history') loadHistory()
  }, [viewMode, selectedClassId])

  const getStudentStatus = useCallback((studentId: string) => {
    const record = attendanceRecords.find((r: any) => r.studentId === studentId)
    return record?.status || 'present'
  }, [attendanceRecords])

  const getStudentNote = useCallback((studentId: string) => {
    const record = attendanceRecords.find((r: any) => r.studentId === studentId)
    return record?.note || ''
  }, [attendanceRecords])

  const handleMarkAttendance = async (studentId: string, status: string, note?: string) => {
    setSaving(true)
    try {
      const res = await fetch('/api/attendance', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          classId: selectedClassId,
          studentId,
          date: selectedDate,
          status,
          note: note || undefined,
          markedById: user?.id,
        }),
      })
      if (res.ok) {
        const newRecord = await res.json()
        setAttendanceRecords(prev => {
          const filtered = prev.filter((r: any) => r.studentId !== studentId)
          return [...filtered, newRecord]
        })
        const statusLabel = statusConfig[status]?.label || status
        toast({ title: 'Berhasil', description: `Absensi ${statusLabel} telah disimpan` })
      } else {
        const errData = await res.json().catch(() => ({}))
        toast({ title: 'Error', description: errData.error || 'Gagal menyimpan absensi', variant: 'destructive' })
      }
    } catch (e) {
      toast({ title: 'Error', description: 'Gagal menyimpan absensi', variant: 'destructive' })
    } finally { setSaving(false) }
  }

  const handleMarkAllPresent = async () => {
    setSaving(true)
    try {
      const promises = members
        .filter((m: any) => m.role === 'siswa')
        .map((m: any) =>
          fetch('/api/attendance', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              classId: selectedClassId,
              studentId: m.userId,
              date: selectedDate,
              status: 'present',
              markedById: user?.id,
            }),
          })
        )
      await Promise.all(promises)
      await loadClassData()
      toast({ title: 'Berhasil', description: 'Semua siswa ditandai hadir' })
    } catch (e) {
      toast({ title: 'Error', description: 'Gagal menyimpan absensi', variant: 'destructive' })
    } finally { setSaving(false) }
  }

  const handleStatusClick = (studentId: string, status: string) => {
    // For absent/late/excused, open note dialog
    if (status === 'absent' || status === 'late' || status === 'excused') {
      setNoteStudentId(studentId)
      setNoteStatus(status)
      setNoteText(getStudentNote(studentId))
      setNoteDialogOpen(true)
    } else {
      // Present - just mark directly
      handleMarkAttendance(studentId, status)
    }
  }

  const handleNoteSubmit = () => {
    handleMarkAttendance(noteStudentId, noteStatus, noteText || undefined)
    setNoteDialogOpen(false)
    setNoteText('')
  }

  const stats = useMemo(() => {
    const total = members.filter((m: any) => m.role === 'siswa').length
    const present = members.filter((m: any) => m.role === 'siswa' && getStudentStatus(m.userId) === 'present').length
    const absent = members.filter((m: any) => m.role === 'siswa' && getStudentStatus(m.userId) === 'absent').length
    const late = members.filter((m: any) => m.role === 'siswa' && getStudentStatus(m.userId) === 'late').length
    const excused = members.filter((m: any) => m.role === 'siswa' && getStudentStatus(m.userId) === 'excused').length
    const unmarked = total - present - absent - late - excused
    return { total, present, absent, late, excused, unmarked }
  }, [members, attendanceRecords, getStudentStatus])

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
            Absensi
          </h2>
          <p className="text-sm text-muted-foreground mt-1">Kelola kehadiran siswa di setiap kelas</p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant={viewMode === 'mark' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setViewMode('mark')}
            className={viewMode === 'mark' ? 'gradient-primary text-white btn-press' : 'glass hover:bg-white/10 btn-press'}
          >
            <ClipboardCheck className="w-4 h-4 mr-1.5" />
            Absensi
          </Button>
          <Button
            variant={viewMode === 'history' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setViewMode('history')}
            className={viewMode === 'history' ? 'gradient-primary text-white btn-press' : 'glass hover:bg-white/10 btn-press'}
          >
            <CalendarDays className="w-4 h-4 mr-1.5" />
            Riwayat
          </Button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 animate-slide-up stagger-1" style={{ animationFillMode: 'forwards', opacity: 0 }}>
        <Select value={selectedClassId} onValueChange={setSelectedClassId}>
          <SelectTrigger className="w-full sm:w-56 glass focus:border-violet-500 focus:ring-violet-500/20">
            <SelectValue placeholder="Pilih Kelas" />
          </SelectTrigger>
          <SelectContent className="glass">
            {classes.map((c: any) => (
              <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Input
          type="date"
          value={selectedDate}
          onChange={(e) => setSelectedDate(e.target.value)}
          className="w-full sm:w-44 glass focus:border-violet-500 focus:ring-violet-500/20"
        />
      </div>

      {viewMode === 'mark' ? (
        <>
          {/* Attendance Donut + Stats */}
          <div className="glass-card-enhanced rounded-2xl p-6 animate-slide-up stagger-2" style={{ animationFillMode: 'forwards', opacity: 0 }}>
            <div className="flex flex-col sm:flex-row items-center gap-6">
              {/* SVG Donut */}
              <div className="relative w-32 h-32 shrink-0">
                <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90">
                  <circle cx="50" cy="50" r="40" fill="none" stroke="currentColor" className="text-muted/20" strokeWidth="12" />
                  {stats.total > 0 && (
                    <>
                      {stats.present > 0 && (
                        <circle cx="50" cy="50" r="40" fill="none"
                          stroke="rgb(34 197 94)" strokeWidth="12"
                          strokeDasharray={`${(stats.present / stats.total) * 251} 251`}
                          strokeLinecap="round" className="transition-all duration-1000"
                        />
                      )}
                    </>
                  )}
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-xl font-bold text-foreground">
                    {stats.total > 0 ? Math.round((stats.present / stats.total) * 100) : 0}%
                  </span>
                  <span className="text-[9px] text-muted-foreground">Kehadiran</span>
                </div>
              </div>

              {/* Stats Grid */}
              <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 flex-1 w-full">
                {[
                  { label: 'Total', value: stats.total, gradient: 'icon-gradient-purple', icon: Users, color: '' },
                  { label: 'Hadir', value: stats.present, gradient: 'from-green-500 to-green-600', icon: CheckCircle2, color: 'text-green-600 dark:text-green-400' },
                  { label: 'Tidak Hadir', value: stats.absent, gradient: 'from-red-500 to-red-600', icon: XCircle, color: 'text-red-600 dark:text-red-400' },
                  { label: 'Terlambat', value: stats.late, gradient: 'from-amber-500 to-orange-500', icon: Clock, color: 'text-amber-600 dark:text-amber-400' },
                  { label: 'Izin', value: stats.excused, gradient: 'from-blue-500 to-blue-600', icon: AlertTriangle, color: 'text-blue-600 dark:text-blue-400' },
                  { label: 'Kehadiran', value: `${stats.total > 0 ? Math.round((stats.present / stats.total) * 100) : 0}%`, gradient: 'icon-gradient-cyan', icon: TrendingUp, color: 'text-violet-600 dark:text-violet-400' },
                ].map((s) => (
                  <div key={s.label} className="glass-card rounded-xl p-3 text-center hover-lift transition-all duration-200">
                    <div className={`w-8 h-8 rounded-lg bg-gradient-to-br ${s.gradient} flex items-center justify-center mx-auto mb-1.5 shadow-md`}>
                      <s.icon className="w-3.5 h-3.5 text-white" />
                    </div>
                    <p className={`text-lg font-bold tabular-nums ${s.color}`}>{s.value}</p>
                    <p className="text-[10px] text-muted-foreground">{s.label}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Mark All Present Button */}
          <div className="flex justify-end animate-slide-up stagger-3" style={{ animationFillMode: 'forwards', opacity: 0 }}>
            <Button
              onClick={handleMarkAllPresent}
              disabled={saving || !selectedClassId}
              className="gradient-primary text-white btn-press hover:opacity-90"
            >
              {saving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <UserCheck className="w-4 h-4 mr-2" />}
              Semua Hadir
            </Button>
          </div>

          {/* Student List */}
          {!selectedClassId ? (
            <div className="glass-card p-16 text-center animate-fade-in">
              <div className="w-16 h-16 rounded-2xl gradient-primary flex items-center justify-center text-white mx-auto mb-4 animate-float">
                <ClipboardCheck className="w-8 h-8" />
              </div>
              <p className="text-muted-foreground">Pilih kelas terlebih dahulu</p>
              <p className="text-xs text-muted-foreground mt-1">Pilih kelas dan tanggal untuk memulai absensi</p>
            </div>
          ) : members.filter((m: any) => m.role === 'siswa').length === 0 ? (
            <div className="glass-card p-16 text-center animate-fade-in">
              <div className="w-16 h-16 rounded-2xl gradient-primary flex items-center justify-center text-white mx-auto mb-4 animate-float">
                <Users className="w-8 h-8" />
              </div>
              <p className="text-muted-foreground">Tidak ada siswa di kelas ini</p>
            </div>
          ) : (
            <div className="space-y-3">
              {members.filter((m: any) => m.role === 'siswa').map((m: any, i: number) => {
                const currentStatus = getStudentStatus(m.userId)
                const currentNote = getStudentNote(m.userId)
                const config = statusConfig[currentStatus]
                const StatusIcon = config.icon

                return (
                  <div
                    key={m.userId}
                    className={`
                      glass-card-enhanced rounded-2xl p-4
                      hover-lift ring-on-hover
                      animate-slide-up stagger-${Math.min(i + 1, 8)}
                      opacity-0
                    `}
                    style={{ animationFillMode: 'forwards' }}
                  >
                    <div className="flex items-center gap-4">
                      <Avatar className="w-10 h-10 ring-2 ring-violet-500/30 shrink-0">
                        <AvatarFallback className="gradient-primary text-white text-sm font-bold">
                          {m.user?.name?.charAt(0) || '?'}
                        </AvatarFallback>
                      </Avatar>

                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-foreground truncate">
                          {m.user?.name || 'Unknown'}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {m.user?.nipNis || m.user?.email || ''}
                        </p>
                        {currentNote && (
                          <p className="text-xs text-muted-foreground/60 mt-0.5 flex items-center gap-1">
                            <StickyNote className="w-3 h-3" />
                            {currentNote}
                          </p>
                        )}
                      </div>

                      {/* Current Status Badge */}
                      <Badge
                        variant="outline"
                        className={`text-[11px] px-2.5 py-0.5 border ${config.bgLight} ${config.bgDark} ${config.color}`}
                      >
                        <StatusIcon className="w-3 h-3 mr-1" />
                        {config.label}
                      </Badge>

                      {/* Status Buttons */}
                      <div className="flex items-center gap-1.5">
                        {Object.entries(statusConfig).map(([status, cfg]) => {
                          const Icon = cfg.icon
                          const isActive = currentStatus === status
                          return (
                            <button
                              key={status}
                              onClick={() => handleStatusClick(m.userId, status)}
                              disabled={saving}
                              className={`
                                w-8 h-8 rounded-lg flex items-center justify-center
                                transition-all duration-200 btn-press
                                ${isActive
                                  ? `bg-gradient-to-br ${cfg.gradient} text-white shadow-md`
                                  : 'text-muted-foreground hover:bg-muted/50 hover:text-foreground'
                                }
                              `}
                              title={cfg.label}
                            >
                              <Icon className="w-4 h-4" />
                            </button>
                          )
                        })}
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </>
      ) : (
        /* History View */
        <div className="space-y-3">
          {history.length === 0 ? (
            <div className="glass-card p-16 text-center animate-fade-in">
              <div className="w-16 h-16 rounded-2xl gradient-primary flex items-center justify-center text-white mx-auto mb-4 animate-float">
                <CalendarDays className="w-8 h-8" />
              </div>
              <p className="text-muted-foreground">Belum ada riwayat absensi</p>
              <p className="text-xs text-muted-foreground mt-1">Riwayat absensi akan muncul setelah absensi dicatat</p>
            </div>
          ) : (
            <div className="glass-card rounded-2xl overflow-hidden animate-slide-up stagger-2" style={{ animationFillMode: 'forwards', opacity: 0 }}>
              <div className="overflow-x-auto max-h-[600px] overflow-y-auto">
                <table className="w-full">
                  <thead className="sticky top-0 glass-navbar z-10">
                    <tr className="border-b border-border/30">
                      <th className="text-left text-xs font-medium text-muted-foreground px-5 py-3">Siswa</th>
                      <th className="text-left text-xs font-medium text-muted-foreground px-5 py-3">Tanggal</th>
                      <th className="text-left text-xs font-medium text-muted-foreground px-5 py-3">Status</th>
                      <th className="text-left text-xs font-medium text-muted-foreground px-5 py-3">Catatan</th>
                      <th className="text-left text-xs font-medium text-muted-foreground px-5 py-3">Dicatat Oleh</th>
                    </tr>
                  </thead>
                  <tbody>
                    {history.map((record: any, i: number) => {
                      const config = statusConfig[record.status]
                      const StatusIcon = config?.icon || CheckCircle2
                      return (
                        <tr key={record.id} className="border-b border-border/10 hover:bg-white/5 dark:hover:bg-white/5 transition-colors">
                          <td className="px-5 py-3">
                            <div className="flex items-center gap-2">
                              <Avatar className="w-7 h-7 shrink-0">
                                <AvatarFallback className="gradient-primary text-white text-[10px] font-bold">
                                  {record.student?.name?.charAt(0) || '?'}
                                </AvatarFallback>
                              </Avatar>
                              <span className="text-sm font-medium">{record.student?.name}</span>
                            </div>
                          </td>
                          <td className="px-5 py-3 text-sm text-muted-foreground">
                            {new Date(record.date).toLocaleDateString('id-ID', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })}
                          </td>
                          <td className="px-5 py-3">
                            <Badge variant="outline" className={`text-[11px] px-2.5 py-0.5 border ${config?.bgLight || ''} ${config?.bgDark || ''} ${config?.color || ''}`}>
                              <StatusIcon className="w-3 h-3 mr-1" />
                              {config?.label || record.status}
                            </Badge>
                          </td>
                          <td className="px-5 py-3 text-sm text-muted-foreground max-w-[200px] truncate">{record.note || '-'}</td>
                          <td className="px-5 py-3 text-sm text-muted-foreground">{record.markedBy?.name || '-'}</td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Note Dialog */}
      <Dialog open={noteDialogOpen} onOpenChange={setNoteDialogOpen}>
        <DialogContent className="glass-strong max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <div className={`w-8 h-8 rounded-lg bg-gradient-to-br ${statusConfig[noteStatus]?.gradient || 'from-violet-500 to-purple-600'} flex items-center justify-center shadow-md`}>
                {(() => {
                  const Icon = statusConfig[noteStatus]?.icon || ClipboardCheck
                  return <Icon className="w-4 h-4 text-white" />
                })()}
              </div>
              <span>
                {statusConfig[noteStatus]?.label || 'Catatan'} - Siswa
              </span>
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-3 py-2">
            <p className="text-sm text-muted-foreground">
              Tambahkan catatan untuk status <span className={`font-medium ${statusConfig[noteStatus]?.color || ''}`}>{statusConfig[noteStatus]?.label || noteStatus}</span>
            </p>
            <Textarea
              value={noteText}
              onChange={(e) => setNoteText(e.target.value)}
              placeholder="Masukkan alasan atau catatan (opsional)..."
              className="glass focus:border-violet-500 focus:ring-violet-500/20 min-h-[80px]"
            />
          </div>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setNoteDialogOpen(false)} className="btn-press">
              Batal
            </Button>
            <Button onClick={handleNoteSubmit} disabled={saving} className="gradient-primary text-white btn-press hover:opacity-90">
              {saving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
              Simpan
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

// ── Main Export ────────────────────────────────────────────────────
export function AttendancePage() {
  const { user } = useAuthStore()

  if (user?.role === 'siswa') {
    return <StudentAttendanceView user={user} />
  }

  return <TeacherAdminView user={user} />
}
