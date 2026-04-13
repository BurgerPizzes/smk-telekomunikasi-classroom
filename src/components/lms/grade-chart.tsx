'use client'

import { useMemo } from 'react'
import { BarChart3 } from 'lucide-react'

/* ─────────────────── Types ─────────────────── */

interface GradeChartProps {
  grades: any[]
}

interface RangeBucket {
  label: string
  min: number
  max: number
  count: number
  percentage: number
  gradient: string
  textColor: string
  dotColor: string
}

/* ─────────────────── Config ─────────────────── */

const RANGE_CONFIG = [
  {
    label: '0 – 20',
    min: 0,
    max: 20,
    gradient: 'from-rose-500 to-red-600',
    textColor: 'text-rose-600 dark:text-rose-400',
    dotColor: 'bg-rose-500',
  },
  {
    label: '21 – 40',
    min: 21,
    max: 40,
    gradient: 'from-amber-500 to-orange-500',
    textColor: 'text-amber-600 dark:text-amber-400',
    dotColor: 'bg-amber-500',
  },
  {
    label: '41 – 60',
    min: 41,
    max: 60,
    gradient: 'from-amber-400 to-yellow-400',
    textColor: 'text-yellow-600 dark:text-yellow-400',
    dotColor: 'bg-yellow-500',
  },
  {
    label: '61 – 80',
    min: 61,
    max: 80,
    gradient: 'from-blue-500 to-indigo-600',
    textColor: 'text-blue-600 dark:text-blue-400',
    dotColor: 'bg-blue-500',
  },
  {
    label: '81 – 100',
    min: 81,
    max: 100,
    gradient: 'from-violet-500 to-purple-600',
    textColor: 'text-violet-600 dark:text-violet-400',
    dotColor: 'bg-violet-500',
  },
] as const

/* ─────────────────── Component ─────────────────── */

export function GradeChart({ grades }: GradeChartProps) {
  /* ── Computed values via useMemo ── */

  const buckets = useMemo<RangeBucket[]>(() => {
    const total = grades.length
    return RANGE_CONFIG.map((cfg) => {
      const count = grades.filter((g) => {
        const score = Number(g?.score ?? 0)
        return score >= cfg.min && score <= cfg.max
      }).length
      return {
        label: cfg.label,
        min: cfg.min,
        max: cfg.max,
        count,
        percentage: total > 0 ? Math.round((count / total) * 100) : 0,
        gradient: cfg.gradient,
        textColor: cfg.textColor,
        dotColor: cfg.dotColor,
      }
    })
  }, [grades])

  const stats = useMemo(() => {
    const total = grades.length
    if (total === 0) return { total: 0, average: 0, highest: 0 }

    const scores = grades.map((g) => Number(g?.score ?? 0))
    const sum = scores.reduce((a, b) => a + b, 0)
    const highest = Math.max(...scores)

    return {
      total,
      average: Math.round(sum / total),
      highest,
    }
  }, [grades])

  const maxCount = useMemo(() => Math.max(...buckets.map((b) => b.count), 1), [buckets])

  /* ── Empty state ── */

  if (grades.length === 0) {
    return (
      <div className="glass-card-enhanced noise-bg relative rounded-2xl p-6 overflow-hidden">
        <div className="relative z-10">
          {/* Header */}
          <div className="flex items-center gap-2 mb-6">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center">
              <BarChart3 className="w-4 h-4 text-white" />
            </div>
            <h3 className="font-semibold text-foreground">Distribusi Nilai</h3>
          </div>

          {/* Empty animated icon */}
          <div className="flex flex-col items-center justify-center py-10">
            <div className="relative">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-violet-500/20 to-purple-600/20 flex items-center justify-center animate-float">
                <BarChart3 className="w-8 h-8 text-muted-foreground/40" />
              </div>
              <div className="absolute -inset-2 rounded-2xl bg-violet-500/5 animate-pulse" />
            </div>
            <p className="text-sm text-muted-foreground mt-4">Belum ada data nilai</p>
            <p className="text-xs text-muted-foreground/60 mt-1">Data akan muncul setelah nilai tersedia</p>
          </div>
        </div>
      </div>
    )
  }

  /* ── Chart state ── */

  return (
    <div className="glass-card-enhanced noise-bg relative rounded-2xl p-0 overflow-hidden">
      <div className="relative z-10">
        {/* Header */}
        <div className="p-5 pb-3 flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center">
            <BarChart3 className="w-4 h-4 text-white" />
          </div>
          <h3 className="font-semibold text-foreground">Distribusi Nilai</h3>
        </div>

        {/* Summary Stats */}
        <div className="px-5 pb-4">
          <div className="grid grid-cols-3 gap-3">
            <div className="glass-card rounded-xl p-3 text-center">
              <p className="text-2xl font-bold tabular-nums gradient-text">{stats.total}</p>
              <p className="text-xs text-muted-foreground mt-0.5">Total Nilai</p>
            </div>
            <div className="glass-card rounded-xl p-3 text-center">
              <p className="text-2xl font-bold tabular-nums gradient-text">{stats.average}</p>
              <p className="text-xs text-muted-foreground mt-0.5">Rata-rata</p>
            </div>
            <div className="glass-card rounded-xl p-3 text-center">
              <p className="text-2xl font-bold tabular-nums gradient-text">{stats.highest}</p>
              <p className="text-xs text-muted-foreground mt-0.5">Tertinggi</p>
            </div>
          </div>
        </div>

        {/* Horizontal Bar Chart */}
        <div className="px-5 pb-5 space-y-3">
          {buckets.map((bucket, idx) => {
            const barWidth = maxCount > 0 ? (bucket.count / maxCount) * 100 : 0
            const staggerDelay = idx * 100

            return (
              <div
                key={bucket.label}
                className="animate-slide-up opacity-0"
                style={{
                  animationDelay: `${staggerDelay}ms`,
                  animationFillMode: 'forwards',
                }}
              >
                {/* Label row */}
                <div className="flex items-center justify-between mb-1.5">
                  <div className="flex items-center gap-2">
                    <div className={`w-2.5 h-2.5 rounded-full ${bucket.dotColor}`} />
                    <span className="text-xs font-medium text-foreground">{bucket.label}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`text-xs font-bold tabular-nums ${bucket.textColor}`}>
                      {bucket.count}
                    </span>
                    <span className="text-[10px] text-muted-foreground tabular-nums">
                      ({bucket.percentage}%)
                    </span>
                  </div>
                </div>

                {/* Bar */}
                <div className="h-6 rounded-lg bg-muted/30 dark:bg-white/5 overflow-hidden relative">
                  <div
                    className={`h-full rounded-lg bg-gradient-to-r ${bucket.gradient} transition-all duration-700 ease-out`}
                    style={{
                      width: `${Math.max(barWidth, bucket.count > 0 ? 4 : 0)}%`,
                      animationDelay: `${staggerDelay + 200}ms`,
                    }}
                  >
                    {/* Shine overlay */}
                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent animate-shimmer" />
                  </div>

                  {/* Count inside bar (if wide enough) */}
                  {barWidth > 15 && bucket.count > 0 && (
                    <span className="absolute inset-0 flex items-center justify-end pr-2 text-[10px] font-bold text-white/90 tabular-nums">
                      {bucket.count}
                    </span>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
