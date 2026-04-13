'use client'

import { useState, useEffect, useMemo } from 'react'
import { useAuthStore } from '@/stores/auth-store'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import {
  Clock, MapPin, Users, BookOpen, Loader2, CalendarDays,
  GraduationCap, ChevronLeft, ChevronRight, School, Zap,
  Sun, CloudRain, Cloud,
} from 'lucide-react'

interface TimetableEntry {
  id: string
  classId: string
  className: string
  classType: string
  teacher: string
  memberCount: number
  day: string
  dayIndex: number
  startTime: string
  endTime: string
  slotLabel: string
  room: string
}

const DAYS = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat']
const TIME_SLOTS = [
  { start: '07:00', end: '07:45', label: 'Jam 1' },
  { start: '07:45', end: '08:30', label: 'Jam 2' },
  { start: '08:45', end: '09:30', label: 'Jam 3' },
  { start: '09:30', end: '10:15', label: 'Jam 4' },
  { start: '10:30', end: '11:15', label: 'Jam 5' },
  { start: '11:15', end: '12:00', label: 'Jam 6' },
  { start: '12:45', end: '13:30', label: 'Jam 7' },
  { start: '13:30', end: '14:15', label: 'Jam 8' },
]

const BREAK_SLOTS = [
  { after: 'Jam 2', label: 'Istirahat 15 menit', time: '08:30 - 08:45' },
  { after: 'Jam 4', label: 'Istirahat 15 menit', time: '10:15 - 10:30' },
  { after: 'Jam 6', label: 'Istirahat makan siang', time: '12:00 - 12:45' },
]

function getTypeGradient(type: string) {
  switch (type) {
    case 'PPLG': return 'from-violet-500 to-blue-500'
    case 'Normatif': return 'from-amber-500 to-orange-500'
    case 'Adaptif': return 'from-cyan-500 to-blue-500'
    default: return 'from-violet-500 to-blue-500'
  }
}

function getTypeBg(type: string) {
  switch (type) {
    case 'PPLG': return 'bg-violet-500/10 dark:bg-violet-500/20 border-violet-500/30'
    case 'Normatif': return 'bg-amber-500/10 dark:bg-amber-500/20 border-amber-500/30'
    case 'Adaptif': return 'bg-cyan-500/10 dark:bg-cyan-500/20 border-cyan-500/30'
    default: return 'bg-violet-500/10 dark:bg-violet-500/20 border-violet-500/30'
  }
}

function getTypeBadge(type: string) {
  switch (type) {
    case 'PPLG': return 'bg-violet-100 text-violet-700 dark:bg-violet-500/20 dark:text-violet-400'
    case 'Normatif': return 'bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-400'
    case 'Adaptif': return 'bg-cyan-100 text-cyan-700 dark:bg-cyan-500/20 dark:text-cyan-400'
    default: return 'bg-violet-100 text-violet-700 dark:bg-violet-500/20 dark:text-violet-400'
  }
}

export function TimetablePage() {
  const { user } = useAuthStore()
  const [timetable, setTimetable] = useState<TimetableEntry[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedDay, setSelectedDay] = useState<number>(() => {
    const today = new Date().getDay()
    // Convert Sunday=0, Monday=1... to our index (Monday=0, Friday=4)
    return today >= 1 && today <= 5 ? today - 1 : 0
  })

  useEffect(() => {
    loadTimetable()
  }, [user])

  const loadTimetable = async () => {
    try {
      const res = await fetch(`/api/timetable?userId=${user?.id}&role=${user?.role}`)
      if (res.ok) {
        const data = await res.json()
        setTimetable(data.timetable || [])
      }
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(false)
    }
  }

  // Group timetable by day
  const timetableByDay = useMemo(() => {
    const grouped: Record<string, TimetableEntry[]> = {}
    DAYS.forEach(d => grouped[d] = [])
    timetable.forEach(entry => {
      if (grouped[entry.day]) {
        grouped[entry.day].push(entry)
      }
    })
    return grouped
  }, [timetable])

  // Stats
  const totalClasses = useMemo(() => {
    const uniqueClasses = new Set(timetable.map(t => t.classId))
    return uniqueClasses.size
  }, [timetable])

  const todayEntries = useMemo(() => {
    return timetableByDay[DAYS[selectedDay]] || []
  }, [timetableByDay, selectedDay])

  const totalHoursThisWeek = useMemo(() => {
    return timetable.length * 0.75 // Each slot is ~45 min
  }, [timetable])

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
          Jadwal Pelajaran
        </h2>
        <p className="text-sm text-muted-foreground mt-1">
          Jadwal kelas minggu ini — {user?.role === 'guru' ? 'Kelas yang Anda ampu' : 'Kelas yang Anda ikuti'}
        </p>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 animate-slide-up stagger-1" style={{ animationFillMode: 'forwards', opacity: 0 }}>
        <div className="glass-card-enhanced rounded-xl p-4 flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center shadow-md">
            <School className="w-5 h-5 text-white" />
          </div>
          <div>
            <p className="text-xl font-bold text-foreground">{totalClasses}</p>
            <p className="text-xs text-muted-foreground">Total Kelas</p>
          </div>
        </div>
        <div className="glass-card-enhanced rounded-xl p-4 flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shadow-md">
            <Clock className="w-5 h-5 text-white" />
          </div>
          <div>
            <p className="text-xl font-bold text-foreground">{totalHoursThisWeek.toFixed(1)}</p>
            <p className="text-xs text-muted-foreground">Jam/Minggu</p>
          </div>
        </div>
        <div className="glass-card-enhanced rounded-xl p-4 flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-cyan-500 to-blue-500 flex items-center justify-center shadow-md">
            <BookOpen className="w-5 h-5 text-white" />
          </div>
          <div>
            <p className="text-xl font-bold text-foreground">{timetable.length}</p>
            <p className="text-xs text-muted-foreground">Total Sesi</p>
          </div>
        </div>
        <div className="glass-card-enhanced rounded-xl p-4 flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-amber-500 to-orange-500 flex items-center justify-center shadow-md">
            <CalendarDays className="w-5 h-5 text-white" />
          </div>
          <div>
            <p className="text-xl font-bold text-foreground">{todayEntries.length}</p>
            <p className="text-xs text-muted-foreground">Hari Ini</p>
          </div>
        </div>
      </div>

      {/* Day Selector */}
      <div className="flex gap-2 overflow-x-auto pb-1 animate-slide-up stagger-2" style={{ animationFillMode: 'forwards', opacity: 0 }}>
        {DAYS.map((day, idx) => {
          const isSelected = selectedDay === idx
          const count = timetableByDay[day]?.length || 0
          const today = new Date().getDay()
          const isToday = today >= 1 && today <= 5 && today - 1 === idx

          return (
            <button
              key={day}
              onClick={() => setSelectedDay(idx)}
              className={`
                flex items-center gap-2 px-4 py-2.5 rounded-xl
                text-sm font-medium whitespace-nowrap
                transition-all duration-200 btn-press
                ${isSelected
                  ? 'gradient-primary text-white shadow-lg glow-purple'
                  : 'glass-card text-muted-foreground hover:text-foreground hover:bg-white/10 dark:hover:bg-white/5'
                }
              `}
            >
              <span>{day}</span>
              {count > 0 && (
                <Badge variant="outline" className={`text-[10px] px-1.5 h-4 ${
                  isSelected ? 'bg-white/20 text-white border-white/30' : 'bg-muted/50'
                }`}>
                  {count}
                </Badge>
              )}
              {isToday && (
                <span className={`w-1.5 h-1.5 rounded-full ${isSelected ? 'bg-white animate-pulse' : 'bg-green-500 animate-pulse'}`} />
              )}
            </button>
          )
        })}
      </div>

      {/* Day Schedule */}
      <div className="glass-card-enhanced rounded-2xl overflow-hidden animate-slide-up stagger-3" style={{ animationFillMode: 'forwards', opacity: 0 }}>
        {/* Day Header */}
        <div className="px-5 py-4 border-b border-border/30 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-500 to-blue-500 flex items-center justify-center shadow-lg">
              <CalendarDays className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="font-semibold text-foreground">{DAYS[selectedDay]}</h3>
              <p className="text-[11px] text-muted-foreground">
                {todayEntries.length} mata pelajaran
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 rounded-lg"
              onClick={() => setSelectedDay(Math.max(0, selectedDay - 1))}
              disabled={selectedDay === 0}
            >
              <ChevronLeft className="w-4 h-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 rounded-lg"
              onClick={() => setSelectedDay(Math.min(4, selectedDay + 1))}
              disabled={selectedDay === 4}
            >
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>
        </div>

        {/* Schedule Entries */}
        <div className="p-5 space-y-3">
          {todayEntries.length === 0 ? (
            <div className="text-center py-16">
              <div className="w-16 h-16 rounded-2xl glass-card flex items-center justify-center mx-auto mb-4">
                <CalendarDays className="w-8 h-8 text-muted-foreground/40" />
              </div>
              <p className="text-muted-foreground font-medium">Tidak ada jadwal</p>
              <p className="text-xs text-muted-foreground/60 mt-1">Tidak ada kelas di hari {DAYS[selectedDay]}</p>
            </div>
          ) : (
            todayEntries.map((entry, idx) => {
              const isCurrentClass = (() => {
                const now = new Date()
                const today = now.getDay()
                if (today - 1 !== selectedDay) return false
                const [startH, startM] = entry.startTime.split(':').map(Number)
                const [endH, endM] = entry.endTime.split(':').map(Number)
                const startMins = startH * 60 + startM
                const endMins = endH * 60 + endM
                const nowMins = now.getHours() * 60 + now.getMinutes()
                return nowMins >= startMins && nowMins <= endMins
              })()

              return (
                <div key={entry.id} className="relative">
                  {/* Break indicator */}
                  {idx > 0 && (() => {
                    const prevSlot = todayEntries[idx - 1]?.slotLabel
                    const breakAfter = BREAK_SLOTS.find(b => b.after === prevSlot)
                    if (breakAfter) {
                      return (
                        <div className="flex items-center gap-3 py-2">
                          <div className="flex-1 h-px bg-border/20" />
                          <div className="flex items-center gap-1.5 text-[10px] text-muted-foreground/50 bg-muted/30 px-2.5 py-1 rounded-full">
                            <Zap className="w-3 h-3" />
                            {breakAfter.label}
                          </div>
                          <div className="flex-1 h-px bg-border/20" />
                        </div>
                      )
                    }
                    return null
                  })()}

                  <div className={`
                    glass-card rounded-xl p-4 transition-all duration-200
                    ring-on-hover
                    ${isCurrentClass ? 'ring-2 ring-violet-500/50 border-violet-500/30' : ''}
                  `}>
                    <div className="flex items-center gap-4">
                      {/* Time Column */}
                      <div className="w-16 shrink-0 text-center">
                        <p className="text-sm font-bold text-foreground">{entry.startTime}</p>
                        <p className="text-[10px] text-muted-foreground">{entry.endTime}</p>
                      </div>

                      {/* Color bar */}
                      <div className={`w-1 h-12 rounded-full bg-gradient-to-b ${getTypeGradient(entry.classType)} shrink-0`} />

                      {/* Content */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <p className="text-sm font-semibold text-foreground truncate">{entry.className}</p>
                          <Badge className={`text-[9px] px-1.5 py-0 h-4 border-0 ${getTypeBadge(entry.classType)}`}>
                            {entry.classType}
                          </Badge>
                          {isCurrentClass && (
                            <Badge className="text-[9px] px-1.5 py-0 h-4 bg-green-100 text-green-700 dark:bg-green-500/20 dark:text-green-400 border-0 animate-pulse">
                              Sedang Berlangsung
                            </Badge>
                          )}
                        </div>
                        <div className="flex items-center gap-3 mt-1.5 text-xs text-muted-foreground">
                          <span className="flex items-center gap-1">
                            <GraduationCap className="w-3 h-3" />
                            {entry.teacher}
                          </span>
                          <span className="flex items-center gap-1">
                            <MapPin className="w-3 h-3" />
                            {entry.room}
                          </span>
                          <span className="flex items-center gap-1">
                            <Users className="w-3 h-3" />
                            {entry.memberCount} siswa
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )
            })
          )}
        </div>
      </div>

      {/* Weekly Overview (Mini Grid) */}
      <div className="glass-card-enhanced rounded-2xl p-5 animate-slide-up stagger-4" style={{ animationFillMode: 'forwards', opacity: 0 }}>
        <div className="flex items-center gap-2 mb-4">
          <div className="w-8 h-8 rounded-lg icon-gradient-blue flex items-center justify-center">
            <CalendarDays className="w-4 h-4 text-white" />
          </div>
          <h3 className="font-semibold text-foreground">Ringkasan Mingguan</h3>
        </div>

        <div className="overflow-x-auto">
          <div className="min-w-[640px]">
            {/* Header */}
            <div className="grid grid-cols-6 gap-2 mb-2">
              <div className="text-[10px] text-muted-foreground font-medium">Jam</div>
              {DAYS.map((day, idx) => (
                <div
                  key={day}
                  className={`text-[10px] font-medium text-center px-2 py-1.5 rounded-lg ${
                    selectedDay === idx ? 'gradient-primary text-white' : 'text-muted-foreground bg-muted/30'
                  }`}
                >
                  {day}
                </div>
              ))}
            </div>

            {/* Time slots */}
            {TIME_SLOTS.map((slot, slotIdx) => (
              <div key={slot.label} className="grid grid-cols-6 gap-2 mb-1.5">
                <div className="text-[10px] text-muted-foreground/60 flex items-center">
                  <span>{slot.start}</span>
                </div>
                {DAYS.map((day, dayIdx) => {
                  const entry = timetable.find(
                    t => t.day === day && t.slotLabel === slot.label
                  )

                  return (
                    <div
                      key={`${day}-${slot.label}`}
                      className={`
                        rounded-lg px-1.5 py-1.5 min-h-[2rem] flex items-center justify-center
                        transition-all duration-200
                        ${entry
                          ? `${getTypeBg(entry.classType)} border cursor-default`
                          : 'bg-muted/10'
                        }
                      `}
                    >
                      {entry ? (
                        <span className="text-[9px] font-medium text-foreground truncate leading-tight text-center">
                          {entry.className.length > 12 ? entry.className.slice(0, 12) + '…' : entry.className}
                        </span>
                      ) : null}
                    </div>
                  )
                })}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
