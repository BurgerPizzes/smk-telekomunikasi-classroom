'use client'

import { useMemo } from 'react'
import { useAuthStore } from '@/stores/auth-store'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import {
  Trophy, BookOpen, ClipboardList, CheckCircle2, Lock,
  Star, Zap, Target, Flame, Crown,
} from 'lucide-react'

interface ProgressTrackerProps {
  grades?: any[]
  assignments?: any[]
  userClasses?: any[]
  submissions?: any[]
}

export function ProgressTracker({ grades = [], assignments = [], userClasses = [], submissions = [] }: ProgressTrackerProps) {
  const { user } = useAuthStore()

  // Calculate progress metrics
  const stats = useMemo(() => {
    const totalAssignments = assignments.length
    const completedAssignments = submissions.filter((s: any) => s.status === 'graded' || s.status === 'submitted').length
    const assignmentProgress = totalAssignments > 0 ? Math.round((completedAssignments / totalAssignments) * 100) : 0

    const avgScore = grades.length > 0
      ? Math.round(grades.reduce((sum: number, g: any) => sum + g.score, 0) / grades.length)
      : 0

    const highScores = grades.filter((g: any) => g.score >= 80).length
    const totalClasses = userClasses.length

    return {
      totalAssignments,
      completedAssignments,
      assignmentProgress,
      avgScore,
      highScores,
      totalClasses,
    }
  }, [grades, assignments, userClasses, submissions])

  // Define learning milestones
  const milestones = useMemo(() => {
    const ms = [
      {
        id: 'm1',
        title: 'Langkah Pertama',
        description: 'Bergabung di kelas pertama',
        icon: BookOpen,
        achieved: stats.totalClasses >= 1,
        color: 'from-violet-500 to-purple-600',
        requirement: '1 kelas',
        progress: Math.min(stats.totalClasses, 1),
        total: 1,
      },
      {
        id: 'm2',
        title: 'Rajin Mengerjakan',
        description: 'Kumpulkan 3 tugas',
        icon: ClipboardList,
        achieved: stats.completedAssignments >= 3,
        color: 'from-blue-500 to-indigo-600',
        requirement: '3 tugas',
        progress: Math.min(stats.completedAssignments, 3),
        total: 3,
      },
      {
        id: 'm3',
        title: 'Nilai Memuaskan',
        description: 'Dapatkan rata-rata nilai 70+',
        icon: Target,
        achieved: stats.avgScore >= 70,
        color: 'from-cyan-500 to-blue-500',
        requirement: 'Rata-rata 70',
        progress: stats.avgScore >= 70 ? 1 : Math.round(stats.avgScore / 70 * 100) / 100,
        total: 1,
      },
      {
        id: 'm4',
        title: 'Siswa Berprestasi',
        description: 'Dapatkan 3 nilai di atas 80',
        icon: Star,
        achieved: stats.highScores >= 3,
        color: 'from-amber-500 to-orange-500',
        requirement: '3 nilai ≥80',
        progress: Math.min(stats.highScores, 3),
        total: 3,
      },
      {
        id: 'm5',
        title: 'Penyelesaian Tuntas',
        description: 'Selesaikan semua tugas',
        icon: CheckCircle2,
        achieved: stats.totalAssignments > 0 && stats.completedAssignments >= stats.totalAssignments,
        color: 'from-green-500 to-green-600',
        requirement: '100% tugas',
        progress: stats.assignmentProgress,
        total: 100,
      },
      {
        id: 'm6',
        title: 'Juara Kelas',
        description: 'Rata-rata nilai 90+',
        icon: Crown,
        achieved: stats.avgScore >= 90,
        color: 'from-rose-500 to-pink-600',
        requirement: 'Rata-rata 90',
        progress: stats.avgScore >= 90 ? 1 : Math.round(stats.avgScore / 90 * 100) / 100,
        total: 1,
      },
    ]
    return ms
  }, [stats])

  // Calculate level based on milestones achieved
  const achievedCount = milestones.filter(m => m.achieved).length
  const level = achievedCount <= 1 ? 1 : achievedCount <= 3 ? 2 : achievedCount <= 5 ? 3 : 4
  const levelTitles = ['', 'Pemula', 'Pelajar', 'Mahir', 'Master']
  const levelColors = ['', 'from-violet-500 to-blue-500', 'from-blue-500 to-cyan-500', 'from-cyan-500 to-amber-500', 'from-amber-500 to-rose-500']

  // XP system
  const xp = achievedCount * 150 + stats.completedAssignments * 25 + stats.highScores * 50
  const xpForNextLevel = level * 500
  const xpProgress = Math.min(Math.round((xp % xpForNextLevel) / xpForNextLevel * 100), 100)

  return (
    <div className="glass-card-enhanced noise-bg rounded-2xl p-5 animate-slide-up">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-amber-500 to-orange-500 flex items-center justify-center">
            <Trophy className="w-4 h-4 text-white" />
          </div>
          <h3 className="font-semibold text-foreground">Progres Belajar</h3>
        </div>
        <Badge className={`text-[10px] px-2 h-5 border-0 bg-gradient-to-r ${levelColors[level]} text-white`}>
          Level {level} — {levelTitles[level]}
        </Badge>
      </div>

      {/* Level Progress Bar */}
      <div className="mb-5">
        <div className="flex items-center justify-between mb-1.5">
          <div className="flex items-center gap-1.5">
            <Flame className="w-3.5 h-3.5 text-amber-500" />
            <span className="text-xs font-medium text-foreground">{xp} XP</span>
          </div>
          <span className="text-[10px] text-muted-foreground">Level {level + 1} di {xpForNextLevel} XP</span>
        </div>
        <div className="h-2 bg-muted/30 rounded-full overflow-hidden">
          <div
            className={`h-full rounded-full bg-gradient-to-r ${levelColors[level]} progress-bar-animated transition-all duration-1000`}
            style={{ width: `${xpProgress}%` }}
          />
        </div>
      </div>

      {/* Milestone Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        {milestones.map((milestone, idx) => {
          const Icon = milestone.icon
          const progressPct = typeof milestone.progress === 'number' && milestone.total === 100
            ? milestone.progress
            : Math.round((milestone.progress / milestone.total) * 100)

          return (
            <div
              key={milestone.id}
              className={`
                relative rounded-xl p-3 transition-all duration-300 card-hover-lift
                ${milestone.achieved
                  ? 'glass-card border border-amber-500/20 hover-glow-amber'
                  : 'glass-card opacity-70 hover:opacity-90'
                }
              `}
              style={{ animationDelay: `${idx * 80}ms` }}
            >
              {/* Achievement indicator */}
              {milestone.achieved && (
                <div className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center shadow-md">
                  <CheckCircle2 className="w-3 h-3 text-white" />
                </div>
              )}

              <div className="flex flex-col items-center text-center gap-2">
                {/* Icon */}
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center shadow-md ${
                  milestone.achieved
                    ? `bg-gradient-to-br ${milestone.color}`
                    : 'bg-muted/30'
                }`}>
                  {milestone.achieved ? (
                    <Icon className="w-5 h-5 text-white" />
                  ) : (
                    <Lock className="w-4 h-4 text-muted-foreground/50" />
                  )}
                </div>

                {/* Title & Description */}
                <div>
                  <p className={`text-xs font-semibold leading-tight ${milestone.achieved ? 'text-foreground' : 'text-muted-foreground'}`}>
                    {milestone.title}
                  </p>
                  <p className="text-[10px] text-muted-foreground/60 mt-0.5 leading-tight">
                    {milestone.description}
                  </p>
                </div>

                {/* Progress */}
                {!milestone.achieved && (
                  <div className="w-full">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-[9px] text-muted-foreground/50">{milestone.requirement}</span>
                      <span className="text-[9px] text-muted-foreground/50">{progressPct}%</span>
                    </div>
                    <div className="h-1 bg-muted/20 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full bg-gradient-to-r ${milestone.color} transition-all duration-700`}
                        style={{ width: `${Math.min(progressPct, 100)}%` }}
                      />
                    </div>
                  </div>
                )}
              </div>
            </div>
          )
        })}
      </div>

      {/* Overall Stats Summary */}
      <div className="mt-4 pt-4 border-t border-border/20">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1">
              <Zap className="w-3 h-3 text-amber-500" />
              <span className="text-[10px] text-muted-foreground">{achievedCount}/6 Pencapaian</span>
            </div>
            <div className="flex items-center gap-1">
              <BookOpen className="w-3 h-3 text-blue-500" />
              <span className="text-[10px] text-muted-foreground">{stats.totalClasses} Kelas</span>
            </div>
            <div className="flex items-center gap-1">
              <Target className="w-3 h-3 text-cyan-500" />
              <span className="text-[10px] text-muted-foreground">Rata-rata {stats.avgScore}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
