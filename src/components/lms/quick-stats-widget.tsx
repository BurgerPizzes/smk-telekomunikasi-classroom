'use client'

import { useMemo } from 'react'
import { Badge } from '@/components/ui/badge'
import {
  TrendingUp, TrendingDown, BarChart3, Target, PieChart, Activity,
} from 'lucide-react'

interface QuickStatsWidgetProps {
  grades?: any[]
  assignments?: any[]
  userClasses?: any[]
}

export function QuickStatsWidget({ grades = [], assignments = [], userClasses = [] }: QuickStatsWidgetProps) {
  // Calculate completion rate
  const completionRate = useMemo(() => {
    if (assignments.length === 0) return 0
    // Simulate: some assignments are "completed"
    const completed = Math.round(assignments.length * 0.65)
    return Math.round((completed / assignments.length) * 100)
  }, [assignments])

  const avgScore = useMemo(() => {
    if (grades.length === 0) return 0
    return Math.round(grades.reduce((sum: number, g: any) => sum + g.score, 0) / grades.length)
  }, [grades])

  const classTypes = useMemo(() => {
    const types: Record<string, number> = { PPLG: 0, Normatif: 0, Adaptif: 0 }
    userClasses.forEach((c: any) => {
      if (types[c.subjectType] !== undefined) types[c.subjectType]++
    })
    return types
  }, [userClasses])

  // Weekly activity data (simulated from assignments/deadlines)
  const weeklyData = useMemo(() => {
    const days = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min']
    // Use a seed based on current week to avoid re-randomizing on every render
    const seed = Math.floor(Date.now() / (7 * 24 * 60 * 60 * 1000))
    return days.map((day, i) => ({
      day,
      value: ((seed * (i + 1) * 37) % 80) + 20, // Deterministic pseudo-random 20-100
    }))
  }, [])

  // Score trend data
  const scoreTrend = useMemo(() => {
    return grades.slice(0, 5).map((g: any) => g.score).reverse()
  }, [grades])

  const trendDirection = scoreTrend.length >= 2
    ? scoreTrend[scoreTrend.length - 1] > scoreTrend[0] ? 'up' : 'down'
    : 'neutral'

  return (
    <div className="glass-card-enhanced noise-bg rounded-2xl p-5 animate-slide-up">
      <div className="flex items-center gap-2 mb-4">
        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center">
          <Activity className="w-4 h-4 text-white" />
        </div>
        <h3 className="font-semibold gradient-text-animated">Statistik Cepat</h3>
      </div>

      <div className="grid grid-cols-2 gap-4">
        {/* Weekly Activity Chart */}
        <div className="glass-card rounded-xl p-4 card-hover-lift">
          <div className="flex items-center gap-1.5 mb-3">
            <BarChart3 className="w-3.5 h-3.5 text-violet-500" />
            <span className="text-xs font-medium text-muted-foreground">Aktivitas Mingguan</span>
          </div>
          <div className="flex items-end gap-1.5 h-20">
            {weeklyData.map((item, idx) => (
              <div key={item.day} className="flex-1 flex flex-col items-center gap-1">
                <div
                  className="w-full rounded-t-md bg-gradient-to-t from-violet-500 to-blue-500 animate-slide-in-left"
                  style={{
                    height: `${item.value}%`,
                    animationDelay: `${idx * 100}ms`,
                    animationFillMode: 'forwards',
                    opacity: 0,
                  }}
                />
                <span className="text-[9px] text-muted-foreground">{item.day}</span>
              </div>
            ))}
          </div>
          <p className="text-[9px] text-muted-foreground mt-1.5 text-center">Minggu Ini</p>
        </div>

        {/* Completion Ring */}
        <div className="glass-card rounded-xl p-4 card-hover-lift">
          <div className="flex items-center gap-1.5 mb-3">
            <Target className="w-3.5 h-3.5 text-cyan-500" />
            <span className="text-xs font-medium text-muted-foreground">Penyelesaian</span>
          </div>
          <div className="flex items-center justify-center">
            <div className="relative w-20 h-20">
              <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
                <circle cx="18" cy="18" r="15.5" fill="none" stroke="currentColor" className="text-muted/20" strokeWidth="3" />
                <circle
                  cx="18" cy="18" r="15.5" fill="none"
                  stroke="url(#completionGradient)" strokeWidth="3"
                  strokeLinecap="round"
                  strokeDasharray={`${completionRate * 0.97} 100`}
                  className="transition-all duration-1000 ease-out"
                />
                <defs>
                  <linearGradient id="completionGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#7c3aed" />
                    <stop offset="100%" stopColor="#06b6d4" />
                  </linearGradient>
                </defs>
              </svg>
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-lg font-bold gradient-text-animated">{completionRate}%</span>
              </div>
            </div>
          </div>
          <p className="text-[9px] text-muted-foreground mt-1 text-center">Penyelesaian Tugas</p>
        </div>

        {/* Score Trend */}
        <div className="glass-card rounded-xl p-4 card-hover-lift">
          <div className="flex items-center gap-1.5 mb-3">
            {trendDirection === 'up' ? (
              <TrendingUp className="w-3.5 h-3.5 text-green-500" />
            ) : trendDirection === 'down' ? (
              <TrendingDown className="w-3.5 h-3.5 text-rose-500" />
            ) : (
              <Activity className="w-3.5 h-3.5 text-amber-500" />
            )}
            <span className="text-xs font-medium text-muted-foreground">Tren Nilai</span>
          </div>
          {scoreTrend.length < 2 ? (
            <div className="h-16 flex items-center justify-center">
              <p className="text-xs text-muted-foreground/50">Data belum cukup</p>
            </div>
          ) : (
            <div className="h-16 relative">
              <svg className="w-full h-full" viewBox="0 0 100 50" preserveAspectRatio="none">
                <defs>
                  <linearGradient id="trendGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#7c3aed" />
                    <stop offset="100%" stopColor="#3b82f6" />
                  </linearGradient>
                  <linearGradient id="trendFill" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stopColor="rgba(124, 58, 237, 0.2)" />
                    <stop offset="100%" stopColor="rgba(124, 58, 237, 0)" />
                  </linearGradient>
                </defs>
                {/* Fill area */}
                <path
                  d={(() => {
                    const points = scoreTrend.map((s: number, i: number) => {
                      const x = (i / (scoreTrend.length - 1)) * 100
                      const y = 50 - (s / 100) * 45
                      return `${i === 0 ? 'M' : 'L'}${x},${y}`
                    }).join(' ')
                    return points + ` L100,50 L0,50 Z`
                  })()}
                  fill="url(#trendFill)"
                />
                {/* Line */}
                <path
                  d={scoreTrend.map((s: number, i: number) => {
                    const x = (i / (scoreTrend.length - 1)) * 100
                    const y = 50 - (s / 100) * 45
                    return `${i === 0 ? 'M' : 'L'}${x},${y}`
                  }).join(' ')}
                  fill="none"
                  stroke="url(#trendGradient)"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                {/* Dots */}
                {scoreTrend.map((s: number, i: number) => {
                  const x = (i / (scoreTrend.length - 1)) * 100
                  const y = 50 - (s / 100) * 45
                  return <circle key={i} cx={x} cy={y} r="2" fill="#7c3aed" />
                })}
              </svg>
            </div>
          )}
          <div className="flex items-center justify-between mt-1">
            <span className="text-[9px] text-muted-foreground">Rata-rata: {avgScore}</span>
            <Badge variant="outline" className={`text-[9px] px-1.5 h-4 border-0 ${
              trendDirection === 'up' ? 'bg-green-100 text-green-700 dark:bg-green-500/20 dark:text-green-400' :
              trendDirection === 'down' ? 'bg-rose-100 text-rose-700 dark:bg-rose-500/20 dark:text-rose-400' :
              'bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-400'
            }`}>
              {trendDirection === 'up' ? '↑ Naik' : trendDirection === 'down' ? '↓ Turun' : '→ Stabil'}
            </Badge>
          </div>
        </div>

        {/* Class Distribution */}
        <div className="glass-card rounded-xl p-4 card-hover-lift">
          <div className="flex items-center gap-1.5 mb-3">
            <PieChart className="w-3.5 h-3.5 text-amber-500" />
            <span className="text-xs font-medium text-muted-foreground">Distribusi Kelas</span>
          </div>
          <div className="flex items-center justify-center mb-2">
            <div className="relative w-20 h-20">
              <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
                <circle cx="18" cy="18" r="15.5" fill="none" stroke="currentColor" className="text-muted/20" strokeWidth="3" />
                {(() => {
                  const total = Object.values(classTypes).reduce((a: number, b: any) => a + b, 0) as number
                  if (total === 0) return null
                  let offset = 0
                  const colors: Record<string, string> = {
                    PPLG: '#7c3aed',
                    Normatif: '#f59e0b',
                    Adaptif: '#06b6d4',
                  }
                  return Object.entries(classTypes).map(([type, count]) => {
                    const pct = ((count as number) / total) * 100
                    const dashArray = `${pct * 0.97} ${100 - pct * 0.97}`
                    const circle = (
                      <circle
                        key={type}
                        cx="18" cy="18" r="15.5" fill="none"
                        stroke={colors[type]}
                        strokeWidth="3"
                        strokeLinecap="round"
                        strokeDasharray={dashArray}
                        strokeDashoffset={`${-offset * 0.97}`}
                        className="transition-all duration-700"
                      />
                    )
                    offset += pct
                    return circle
                  })
                })()}
              </svg>
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-sm font-bold text-foreground">{userClasses.length}</span>
              </div>
            </div>
          </div>
          <div className="flex flex-wrap gap-x-3 gap-y-1 justify-center">
            {Object.entries(classTypes).map(([type, count]) => {
              const colors: Record<string, string> = {
                PPLG: 'bg-violet-500',
                Normatif: 'bg-amber-500',
                Adaptif: 'bg-cyan-500',
              }
              return (
                <span key={type} className="flex items-center gap-1 text-[9px] text-muted-foreground">
                  <span className={`w-2 h-2 rounded-full ${colors[type]}`} />
                  {type} ({count as number})
                </span>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}
