'use client'

import { useState, useEffect, useMemo } from 'react'
import { useAuthStore } from '@/stores/auth-store'
import { useLMSStore } from '@/stores/lms-store'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  Megaphone,
  CalendarDays,
  Clock,
  Plus,
  School,
  Users,
  AlertCircle,
} from 'lucide-react'

interface CalendarEvent {
  id: string
  title: string
  date: Date
  type: 'assignment' | 'announcement' | 'deadline'
  className?: string
  subjectName?: string
  priority?: string
  description?: string
  maxScore?: number
}

const DAYS_ID = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab']
const MONTHS_ID = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
]

export function CalendarPage() {
  const { user } = useAuthStore()
  const { setView, setSelectedAssignmentId } = useLMSStore()
  const [currentDate, setCurrentDate] = useState(new Date())
  const [events, setEvents] = useState<CalendarEvent[]>([])
  const [selectedEvent, setSelectedEvent] = useState<CalendarEvent | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadEvents()
  }, [user])

  const loadEvents = async () => {
    try {
      const [assignmentsRes, announcementsRes] = await Promise.all([
        fetch('/api/assignments'),
        fetch('/api/announcements'),
      ])

      const assignments = assignmentsRes.ok ? await assignmentsRes.json() : []
      const announcements = announcementsRes.ok ? await announcementsRes.json() : []

      const calEvents: CalendarEvent[] = []

      assignments.forEach((a: any) => {
        calEvents.push({
          id: a.id,
          title: a.title,
          date: new Date(a.deadline),
          type: 'assignment',
          className: a.class?.name,
          subjectName: a.subject?.name,
          maxScore: a.maxScore,
          description: a.description,
        })
      })

      announcements.forEach((a: any) => {
        calEvents.push({
          id: a.id,
          title: a.title,
          date: new Date(a.createdAt),
          type: 'announcement',
          priority: a.priority,
          description: a.content?.substring(0, 100),
        })
      })

      setEvents(calEvents)
    } catch (error) {
      console.error('Failed to load calendar events:', error)
    } finally {
      setLoading(false)
    }
  }

  const year = currentDate.getFullYear()
  const month = currentDate.getMonth()

  const calendarDays = useMemo(() => {
    const firstDay = new Date(year, month, 1)
    const lastDay = new Date(year, month + 1, 0)
    const startDay = firstDay.getDay()
    const totalDays = lastDay.getDate()

    const days: (number | null)[] = []
    for (let i = 0; i < startDay; i++) days.push(null)
    for (let i = 1; i <= totalDays; i++) days.push(i)

    // Fill remaining to complete last week
    const remaining = 7 - (days.length % 7)
    if (remaining < 7) {
      for (let i = 0; i < remaining; i++) days.push(null)
    }

    return days
  }, [year, month])

  const getEventsForDay = (day: number) => {
    return events.filter(e => {
      const d = e.date
      return d.getFullYear() === year && d.getMonth() === month && d.getDate() === day
    })
  }

  const today = new Date()
  const isToday = (day: number) =>
    day === today.getDate() && month === today.getMonth() && year === today.getFullYear()

  const prevMonth = () => setCurrentDate(new Date(year, month - 1, 1))
  const nextMonth = () => setCurrentDate(new Date(year, month + 1, 1))
  const goToday = () => setCurrentDate(new Date())

  const upcomingEvents = useMemo(() => {
    const now = new Date()
    return events
      .filter(e => e.date >= now)
      .sort((a, b) => a.date.getTime() - b.date.getTime())
      .slice(0, 8)
  }, [events])

  const getTypeConfig = (type: string) => {
    switch (type) {
      case 'assignment':
        return {
          icon: ClipboardList,
          bgClass: 'bg-gradient-to-br from-blue-500 to-indigo-600',
          textBg: 'bg-blue-100 text-blue-700 dark:bg-blue-500/20 dark:text-blue-400',
          dotClass: 'bg-blue-500',
          eventBg: 'bg-blue-500/90 dark:bg-blue-600/80 text-white',
          label: 'Tugas',
        }
      case 'announcement':
        return {
          icon: Megaphone,
          bgClass: 'bg-gradient-to-br from-rose-500 to-pink-600',
          textBg: 'bg-rose-100 text-rose-700 dark:bg-rose-500/20 dark:text-rose-400',
          dotClass: 'bg-rose-500',
          eventBg: 'bg-rose-500/90 dark:bg-rose-600/80 text-white',
          label: 'Pengumuman',
        }
      default:
        return {
          icon: CalendarDays,
          bgClass: 'bg-gradient-to-br from-violet-500 to-purple-600',
          textBg: 'bg-violet-100 text-violet-700 dark:bg-violet-500/20 dark:text-violet-400',
          dotClass: 'bg-violet-500',
          eventBg: 'bg-violet-500/90 dark:bg-violet-600/80 text-white',
          label: 'Event',
        }
    }
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="glass-card rounded-2xl p-8 animate-pulse">
          <div className="h-8 w-48 rounded-lg bg-muted/30 mb-6" />
          <div className="grid grid-cols-7 gap-2">
            {Array.from({ length: 35 }).map((_, i) => (
              <div key={i} className="h-24 rounded-xl bg-muted/20" />
            ))}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6 page-enter">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl icon-gradient-purple flex items-center justify-center">
            <CalendarDays className="w-5 h-5 text-white" />
          </div>
          <div>
            <h2 className="text-xl font-bold gradient-text">Kalender Akademik</h2>
            <p className="text-sm text-muted-foreground">Jadwal tugas, deadline, dan pengumuman</p>
          </div>
        </div>

        {/* Legend */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5">
            <div className="w-2.5 h-2.5 rounded-full bg-blue-500" />
            <span className="text-xs text-muted-foreground">Tugas</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-2.5 h-2.5 rounded-full bg-rose-500" />
            <span className="text-xs text-muted-foreground">Pengumuman</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-2.5 h-2.5 rounded-full bg-green-500" />
            <span className="text-xs text-muted-foreground">Hari Ini</span>
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-4 gap-6">
        {/* Calendar Grid */}
        <div className="lg:col-span-3 glass-card-enhanced rounded-2xl p-4 sm:p-6 noise-bg">
          <div className="relative z-10">
            {/* Month Navigation */}
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-2">
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={prevMonth}
                  className="h-9 w-9 rounded-xl hover:bg-white/10 dark:hover:bg-white/5 btn-press"
                >
                  <ChevronLeft className="w-4 h-4" />
                </Button>
                <h3 className="text-lg font-bold text-foreground min-w-[180px] text-center">
                  {MONTHS_ID[month]} {year}
                </h3>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={nextMonth}
                  className="h-9 w-9 rounded-xl hover:bg-white/10 dark:hover:bg-white/5 btn-press"
                >
                  <ChevronRight className="w-4 h-4" />
                </Button>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={goToday}
                className="rounded-xl text-xs btn-press"
              >
                Hari Ini
              </Button>
            </div>

            {/* Day Headers */}
            <div className="grid grid-cols-7 gap-1 mb-1">
              {DAYS_ID.map(day => (
                <div
                  key={day}
                  className="text-center text-xs font-semibold text-muted-foreground py-2"
                >
                  {day}
                </div>
              ))}
            </div>

            {/* Calendar Grid */}
            <div className="grid grid-cols-7 gap-1">
              {calendarDays.map((day, idx) => {
                if (day === null) {
                  return <div key={`empty-${idx}`} className="h-20 sm:h-24" />
                }

                const dayEvents = getEventsForDay(day)
                const todayClass = isToday(day) ? 'calendar-day-today' : ''

                return (
                  <div
                    key={day}
                    className={`calendar-day ${todayClass} ring-on-hover`}
                    onClick={() => {
                      if (dayEvents.length > 0) {
                        setSelectedEvent(dayEvents[0])
                      } else {
                        setSelectedEvent(null)
                      }
                    }}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span
                        className={`text-xs font-medium ${
                          isToday(day)
                            ? 'text-violet-600 dark:text-violet-400 font-bold'
                            : 'text-foreground'
                        }`}
                      >
                        {day}
                      </span>
                      {dayEvents.length > 2 && (
                        <span className="text-[9px] text-muted-foreground">
                          +{dayEvents.length - 2}
                        </span>
                      )}
                    </div>
                    <div className="space-y-0.5">
                      {dayEvents.slice(0, 2).map(event => {
                        const config = getTypeConfig(event.type)
                        return (
                          <div
                            key={event.id}
                            className={`calendar-event ${config.eventBg}`}
                            title={event.title}
                            onClick={(e) => {
                              e.stopPropagation()
                              setSelectedEvent(event)
                            }}
                          >
                            {event.title}
                          </div>
                        )
                      })}
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </div>

        {/* Right Sidebar: Upcoming Events + Event Detail */}
        <div className="space-y-6">
          {/* Selected Event Detail */}
          {selectedEvent && (
            <div className="glass-card-enhanced rounded-2xl p-5 animate-scale-in noise-bg">
              <div className="relative z-10">
                <div className="flex items-center gap-2 mb-3">
                  {(() => {
                    const config = getTypeConfig(selectedEvent.type)
                    const Icon = config.icon
                    return (
                      <>
                        <div className={`w-8 h-8 rounded-lg ${config.bgClass} flex items-center justify-center`}>
                          <Icon className="w-4 h-4 text-white" />
                        </div>
                        <Badge variant="outline" className={`text-[10px] ${config.textBg} border-0`}>
                          {config.label}
                        </Badge>
                      </>
                    )
                  })()}
                </div>
                <h4 className="font-bold text-foreground mb-2">{selectedEvent.title}</h4>
                <div className="space-y-2 text-sm text-muted-foreground">
                  <div className="flex items-center gap-2">
                    <Clock className="w-3.5 h-3.5 shrink-0" />
                    <span>{selectedEvent.date.toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</span>
                  </div>
                  {selectedEvent.className && (
                    <div className="flex items-center gap-2">
                      <School className="w-3.5 h-3.5 shrink-0" />
                      <span>{selectedEvent.className}</span>
                    </div>
                  )}
                  {selectedEvent.subjectName && (
                    <div className="flex items-center gap-2">
                      <Users className="w-3.5 h-3.5 shrink-0" />
                      <span>{selectedEvent.subjectName}</span>
                    </div>
                  )}
                  {selectedEvent.maxScore && (
                    <div className="flex items-center gap-2">
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                      <span>Nilai Maks: {selectedEvent.maxScore}</span>
                    </div>
                  )}
                </div>
                {selectedEvent.description && (
                  <p className="text-xs text-muted-foreground mt-3 line-clamp-3 border-t border-border/50 pt-3">
                    {selectedEvent.description}
                  </p>
                )}
                {selectedEvent.type === 'assignment' && (
                  <Button
                    size="sm"
                    className="w-full mt-4 gradient-primary text-white btn-press rounded-xl"
                    onClick={() => {
                      setSelectedAssignmentId(selectedEvent.id)
                      setView('assignment-detail')
                    }}
                  >
                    Lihat Tugas
                  </Button>
                )}
              </div>
            </div>
          )}

          {/* Upcoming Events */}
          <div className="glass-card-enhanced rounded-2xl p-5 noise-bg">
            <div className="relative z-10">
              <div className="flex items-center gap-2 mb-4">
                <div className="w-8 h-8 rounded-lg icon-gradient-cyan flex items-center justify-center">
                  <Clock className="w-4 h-4 text-white" />
                </div>
                <h3 className="font-semibold text-foreground">Mendatang</h3>
              </div>

              {upcomingEvents.length === 0 ? (
                <div className="text-center py-6">
                  <CalendarDays className="w-8 h-8 mx-auto text-muted-foreground/40 mb-2" />
                  <p className="text-sm text-muted-foreground">Tidak ada event mendatang</p>
                </div>
              ) : (
                <div className="space-y-2 max-h-96 overflow-y-auto">
                  {upcomingEvents.map(event => {
                    const config = getTypeConfig(event.type)
                    const Icon = config.icon
                    const daysLeft = Math.ceil((event.date.getTime() - Date.now()) / (1000 * 60 * 60 * 24))

                    return (
                      <button
                        key={event.id}
                        onClick={() => setSelectedEvent(event)}
                        className="w-full text-left glass-card rounded-xl p-3 transition-all duration-200 hover:scale-[1.02] hover-lift btn-press"
                      >
                        <div className="flex items-start gap-2.5">
                          <div className={`w-8 h-8 rounded-lg ${config.bgClass} flex items-center justify-center shrink-0 mt-0.5`}>
                            <Icon className="w-3.5 h-3.5 text-white" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-foreground truncate">{event.title}</p>
                            <div className="flex items-center gap-2 mt-1">
                              <span className="text-[11px] text-muted-foreground">
                                {event.date.toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })}
                              </span>
                              <Badge
                                variant="outline"
                                className={`text-[9px] h-4 px-1.5 border-0 ${
                                  daysLeft <= 1
                                    ? 'bg-red-100 text-red-700 dark:bg-red-500/20 dark:text-red-400'
                                    : daysLeft <= 3
                                    ? 'bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-400'
                                    : config.textBg
                                }`}
                              >
                                {daysLeft <= 0 ? 'Hari ini' : `${daysLeft}h lagi`}
                              </Badge>
                            </div>
                          </div>
                        </div>
                      </button>
                    )
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Quick Stats */}
          <div className="glass-card-enhanced rounded-2xl p-5 noise-bg">
            <div className="relative z-10">
              <div className="flex items-center gap-2 mb-4">
                <div className="w-8 h-8 rounded-lg icon-gradient-amber flex items-center justify-center">
                  <AlertCircle className="w-4 h-4 text-white" />
                </div>
                <h3 className="font-semibold text-foreground">Ringkasan</h3>
              </div>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Total Tugas</span>
                  <Badge variant="outline" className="bg-blue-100 text-blue-700 dark:bg-blue-500/20 dark:text-blue-400 border-0">
                    {events.filter(e => e.type === 'assignment').length}
                  </Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Deadline Minggu Ini</span>
                  <Badge variant="outline" className="bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-400 border-0">
                    {events.filter(e => {
                      const diff = e.date.getTime() - Date.now()
                      return e.type === 'assignment' && diff > 0 && diff < 7 * 24 * 60 * 60 * 1000
                    }).length}
                  </Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Pengumuman</span>
                  <Badge variant="outline" className="bg-rose-100 text-rose-700 dark:bg-rose-500/20 dark:text-rose-400 border-0">
                    {events.filter(e => e.type === 'announcement').length}
                  </Badge>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
