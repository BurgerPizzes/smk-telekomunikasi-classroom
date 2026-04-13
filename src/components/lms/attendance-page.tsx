'use client'

import { useState, useEffect, useMemo } from 'react'
import { useAuthStore } from '@/stores/auth-store'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import {
  ClipboardCheck, Plus, Loader2, CheckCircle2, XCircle, Clock, AlertTriangle,
  Users, CalendarDays, TrendingUp, UserCheck,
} from 'lucide-react'
import { useToast } from '@/hooks/use-toast'

const statusConfig: Record<string, { label: string; color: string; icon: any; bgLight: string; bgDark: string }> = {
  present: {
    label: 'Hadir',
    color: 'text-green-600 dark:text-green-400',
    icon: CheckCircle2,
    bgLight: 'bg-green-100 border-green-200',
    bgDark: 'dark:bg-green-500/10 dark:border-green-500/20',
  },
  absent: {
    label: 'Tidak Hadir',
    color: 'text-red-600 dark:text-red-400',
    icon: XCircle,
    bgLight: 'bg-red-100 border-red-200',
    bgDark: 'dark:bg-red-500/10 dark:border-red-500/20',
  },
  late: {
    label: 'Terlambat',
    color: 'text-amber-600 dark:text-amber-400',
    icon: Clock,
    bgLight: 'bg-amber-100 border-amber-200',
    bgDark: 'dark:bg-amber-500/10 dark:border-amber-500/20',
  },
  excused: {
    label: 'Izin',
    color: 'text-blue-600 dark:text-blue-400',
    icon: AlertTriangle,
    bgLight: 'bg-blue-100 border-blue-200',
    bgDark: 'dark:bg-blue-500/10 dark:border-blue-500/20',
  },
}

export function AttendancePage() {
  const { user } = useAuthStore()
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

  const getStudentStatus = (studentId: string) => {
    const record = attendanceRecords.find((r: any) => r.studentId === studentId)
    return record?.status || 'present'
  }

  const getStudentNote = (studentId: string) => {
    const record = attendanceRecords.find((r: any) => r.studentId === studentId)
    return record?.note || ''
  }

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
      }
    } catch (e) {
      toast({ title: 'Error', description: 'Gagal menyimpan absensi', variant: 'destructive' })
    } finally { setSaving(false) }
  }

  const handleMarkAllPresent = async () => {
    setSaving(true)
    try {
      const promises = members
        .filter((m: any) => m.role === 'siswa' && getStudentStatus(m.userId) !== 'present')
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

  const stats = useMemo(() => {
    const total = members.filter((m: any) => m.role === 'siswa').length
    const present = members.filter((m: any) => m.role === 'siswa' && getStudentStatus(m.userId) === 'present').length
    const absent = members.filter((m: any) => m.role === 'siswa' && getStudentStatus(m.userId) === 'absent').length
    const late = members.filter((m: any) => m.role === 'siswa' && getStudentStatus(m.userId) === 'late').length
    const excused = members.filter((m: any) => m.role === 'siswa' && getStudentStatus(m.userId) === 'excused').length
    const unmarked = total - present - absent - late - excused
    return { total, present, absent, late, excused, unmarked }
  }, [members, attendanceRecords])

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
          {/* Stats */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 animate-slide-up stagger-2" style={{ animationFillMode: 'forwards', opacity: 0 }}>
            <div className="gradient-border-wrap">
              <div className="gradient-border-inner glass-card rounded-xl p-4 hover-lift transition-all duration-300">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg icon-gradient-purple flex items-center justify-center shadow-lg">
                    <Users className="w-4 h-4 text-white" />
                  </div>
                  <div>
                    <p className="text-lg font-bold tabular-nums">{stats.total}</p>
                    <p className="text-[11px] text-muted-foreground">Total</p>
                  </div>
                </div>
              </div>
            </div>
            <div className="gradient-border-wrap">
              <div className="gradient-border-inner glass-card rounded-xl p-4 hover-lift transition-all duration-300">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-green-500 to-green-600 flex items-center justify-center shadow-lg">
                    <CheckCircle2 className="w-4 h-4 text-white" />
                  </div>
                  <div>
                    <p className="text-lg font-bold tabular-nums text-green-600 dark:text-green-400">{stats.present}</p>
                    <p className="text-[11px] text-muted-foreground">Hadir</p>
                  </div>
                </div>
              </div>
            </div>
            <div className="gradient-border-wrap">
              <div className="gradient-border-inner glass-card rounded-xl p-4 hover-lift transition-all duration-300">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-red-500 to-red-600 flex items-center justify-center shadow-lg">
                    <XCircle className="w-4 h-4 text-white" />
                  </div>
                  <div>
                    <p className="text-lg font-bold tabular-nums text-red-600 dark:text-red-400">{stats.absent}</p>
                    <p className="text-[11px] text-muted-foreground">Tidak Hadir</p>
                  </div>
                </div>
              </div>
            </div>
            <div className="gradient-border-wrap">
              <div className="gradient-border-inner glass-card rounded-xl p-4 hover-lift transition-all duration-300">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-amber-500 to-orange-500 flex items-center justify-center shadow-lg">
                    <Clock className="w-4 h-4 text-white" />
                  </div>
                  <div>
                    <p className="text-lg font-bold tabular-nums text-amber-600 dark:text-amber-400">{stats.late}</p>
                    <p className="text-[11px] text-muted-foreground">Terlambat</p>
                  </div>
                </div>
              </div>
            </div>
            <div className="gradient-border-wrap">
              <div className="gradient-border-inner glass-card rounded-xl p-4 hover-lift transition-all duration-300">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center shadow-lg">
                    <AlertTriangle className="w-4 h-4 text-white" />
                  </div>
                  <div>
                    <p className="text-lg font-bold tabular-nums text-blue-600 dark:text-blue-400">{stats.excused}</p>
                    <p className="text-[11px] text-muted-foreground">Izin</p>
                  </div>
                </div>
              </div>
            </div>
            <div className="gradient-border-wrap">
              <div className="gradient-border-inner glass-card rounded-xl p-4 hover-lift transition-all duration-300">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg icon-gradient-cyan flex items-center justify-center shadow-lg">
                    <TrendingUp className="w-4 h-4 text-white" />
                  </div>
                  <div>
                    <p className="text-lg font-bold tabular-nums text-violet-600 dark:text-violet-400">
                      {stats.total > 0 ? Math.round((stats.present / stats.total) * 100) : 0}%
                    </p>
                    <p className="text-[11px] text-muted-foreground">Kehadiran</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Mark All Present Button */}
          {user?.role !== 'siswa' && (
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
          )}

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
                      </div>

                      {/* Current Status Badge */}
                      <Badge
                        variant="outline"
                        className={`text-[11px] px-2.5 py-0.5 border ${config.bgLight} ${config.bgDark} ${config.color}`}
                      >
                        <StatusIcon className="w-3 h-3 mr-1" />
                        {config.label}
                      </Badge>

                      {/* Status Buttons (guru/admin only) */}
                      {user?.role !== 'siswa' && (
                        <div className="flex items-center gap-1.5">
                          {Object.entries(statusConfig).map(([status, cfg]) => {
                            const Icon = cfg.icon
                            const isActive = currentStatus === status
                            return (
                              <button
                                key={status}
                                onClick={() => handleMarkAttendance(m.userId, status)}
                                disabled={saving}
                                className={`
                                  w-8 h-8 rounded-lg flex items-center justify-center
                                  transition-all duration-200 btn-press
                                  ${isActive
                                    ? `${cfg.bgLight} ${cfg.bgDark} ${cfg.color} ring-2 ring-current/20`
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
                      )}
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
            history.map((record: any, i: number) => {
              const config = statusConfig[record.status]
              const StatusIcon = config?.icon || CheckCircle2
              return (
                <div
                  key={record.id}
                  className={`
                    glass-card rounded-xl p-4
                    hover-lift ring-on-hover
                    animate-slide-up stagger-${Math.min(i + 1, 8)}
                    opacity-0
                  `}
                  style={{ animationFillMode: 'forwards' }}
                >
                  <div className="flex items-center gap-3">
                    <Avatar className="w-9 h-9 shrink-0">
                      <AvatarFallback className="gradient-primary text-white text-xs font-bold">
                        {record.student?.name?.charAt(0) || '?'}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-foreground truncate">{record.student?.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {new Date(record.date).toLocaleDateString('id-ID', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                      </p>
                    </div>
                    <Badge
                      variant="outline"
                      className={`text-[11px] px-2.5 py-0.5 border ${config?.bgLight || ''} ${config?.bgDark || ''} ${config?.color || ''}`}
                    >
                      <StatusIcon className="w-3 h-3 mr-1" />
                      {config?.label || record.status}
                    </Badge>
                    {record.note && (
                      <span className="text-xs text-muted-foreground max-w-[120px] truncate">{record.note}</span>
                    )}
                  </div>
                </div>
              )
            })
          )}
        </div>
      )}
    </div>
  )
}
