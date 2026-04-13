'use client'

import { ChevronRight, Home } from 'lucide-react'
import { useLMSStore, ViewType } from '@/stores/lms-store'

const viewLabels: Record<ViewType, string> = {
  dashboard: 'Dashboard',
  users: 'Pengguna',
  classes: 'Kelas',
  subjects: 'Mata Pelajaran',
  materials: 'Materi',
  assignments: 'Tugas',
  submissions: 'Pengumpulan',
  announcements: 'Pengumuman',
  discussions: 'Diskusi',
  grades: 'Nilai',
  'class-detail': 'Detail Kelas',
  'assignment-detail': 'Detail Tugas',
  profile: 'Profil',
  calendar: 'Kalender',
  attendance: 'Absensi',
  analytics: 'Analitik',
  chat: 'Chat',
  settings: 'Pengaturan',
  'ai-assistant': 'AI Assistant',
  timetable: 'Jadwal Pelajaran',
  quizzes: 'Kuis',
  'report-card': 'Rapor',
}

const viewParents: Partial<Record<ViewType, ViewType>> = {
  'class-detail': 'classes',
  'assignment-detail': 'assignments',
}

export function BreadcrumbNav() {
  const { currentView, setView } = useLMSStore()

  // Build the breadcrumb trail
  const crumbs: ViewType[] = []
  let view: ViewType | undefined = currentView
  while (view) {
    crumbs.unshift(view)
    view = viewParents[view]
  }

  return (
    <nav className="glass-card rounded-lg py-1.5 px-3 text-sm flex items-center gap-1 overflow-x-auto">
      {/* Home link */}
      <button
        onClick={() => setView('dashboard')}
        className="flex items-center gap-1 text-muted-foreground hover:text-foreground transition-colors shrink-0"
      >
        <Home className="w-3.5 h-3.5" />
        <span>Home</span>
      </button>

      {crumbs.map((crumb, index) => {
        const isLast = index === crumbs.length - 1

        return (
          <span key={crumb} className="flex items-center gap-1 shrink-0">
            <ChevronRight className="w-3.5 h-3.5 text-muted-foreground/50" />
            {isLast ? (
              <span className="gradient-text font-medium">{viewLabels[crumb]}</span>
            ) : (
              <button
                onClick={() => setView(crumb)}
                className="text-muted-foreground hover:text-foreground transition-colors"
              >
                {viewLabels[crumb]}
              </button>
            )}
          </span>
        )
      })}
    </nav>
  )
}
