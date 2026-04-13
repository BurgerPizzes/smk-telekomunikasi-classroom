'use client'

import { useState, useEffect } from 'react'
import { useAuthStore } from '@/stores/auth-store'
import { useLMSStore } from '@/stores/lms-store'
import { Sidebar, TopBar } from '@/components/lms/sidebar'
import { LoginPage } from '@/components/lms/login-page'
import { DashboardPage } from '@/components/lms/dashboard-page'
import { UsersPage } from '@/components/lms/users-page'
import { ClassesPage } from '@/components/lms/classes-page'
import { SubjectsPage } from '@/components/lms/subjects-page'
import { MaterialsPage } from '@/components/lms/materials-page'
import { AssignmentsPage } from '@/components/lms/assignments-page'
import { SubmissionsPage } from '@/components/lms/submissions-page'
import { AnnouncementsPage } from '@/components/lms/announcements-page'
import { DiscussionsPage } from '@/components/lms/discussions-page'
import { GradesPage } from '@/components/lms/grades-page'
import { ClassDetailPage } from '@/components/lms/class-detail-page'
import { ProfilePage } from '@/components/lms/profile-page'
import { SearchModal } from '@/components/lms/search-modal'
import { KeyboardShortcuts } from '@/components/lms/keyboard-shortcuts'
import { CalendarPage } from '@/components/lms/calendar-page'
import { AttendancePage } from '@/components/lms/attendance-page'
import { AnalyticsPage } from '@/components/lms/analytics-page'
import { ChatPage } from '@/components/lms/chat-page'
import { SettingsPage } from '@/components/lms/settings-page'
import { AIAssistantPage } from '@/components/lms/ai-assistant-page'
import { TimetablePage } from '@/components/lms/timetable-page'
import { BreadcrumbNav } from '@/components/lms/breadcrumb-nav'
import { AssignmentDetailPage } from '@/components/lms/assignment-detail-page'
import { QuizPage } from '@/components/lms/quiz-page'
import { ReportCardPage } from '@/components/lms/report-card-page'
import { Loader2, GraduationCap } from 'lucide-react'
import { Button } from '@/components/ui/button'

export default function Home() {
  const { user, isAuthenticated } = useAuthStore()
  const { currentView } = useLMSStore()
  const [initializing, setInitializing] = useState(true)
  const [seedNeeded, setSeedNeeded] = useState(false)
  const [seeding, setSeeding] = useState(false)

  // Check for stored auth on mount
  useEffect(() => {
    const init = async () => {
      try {
        const stored = localStorage.getItem('lms_user')
        if (stored) {
          const userData = JSON.parse(stored)
          // Re-fetch user from server to verify
          const res = await fetch(`/api/me?email=${encodeURIComponent(userData.email)}`)
          if (res.ok) {
            const freshUser = await res.json()
            useAuthStore.setState({ user: freshUser, isAuthenticated: true })
          } else {
            localStorage.removeItem('lms_user')
          }
        }
      } catch {
        // ignore
      }
      setInitializing(false)
    }
    init()
  }, [])

  // Auto-seed check
  useEffect(() => {
    if (!isAuthenticated) return
    const checkSeed = async () => {
      try {
        const res = await fetch('/api/users?role=admin')
        if (res.ok) {
          const admins = await res.json()
          if (!admins || admins.length === 0) {
            setSeedNeeded(true)
          }
        }
      } catch {
        // ignore
      }
    }
    checkSeed()
  }, [isAuthenticated])

  const handleSeed = async () => {
    setSeeding(true)
    try {
      const res = await fetch('/api/seed', { method: 'POST' })
      if (res.ok) {
        const data = await res.json()
        setSeedNeeded(false)
        // Show demo accounts
        alert(`Data berhasil di-seed!\n\nAkun Demo:\nAdmin: admin@smkth.sch.id / admin123\nGuru: budi@smkth.sch.id / guru123\nSiswa: andi@siswa.sch.id / siswa123`)
      }
    } catch {
      alert('Gagal melakukan seed data')
    }
    setSeeding(false)
  }

  if (initializing) {
    return (
      <div className="min-h-screen flex items-center justify-center gradient-hero">
        <div className="text-center animate-fade-in">
          <div className="w-16 h-16 rounded-2xl gradient-primary flex items-center justify-center mx-auto mb-4 animate-pulse-glow">
            <GraduationCap className="w-8 h-8 text-white" />
          </div>
          <Loader2 className="w-6 h-6 animate-spin text-violet-400 mx-auto" />
          <p className="mt-3 text-sm text-white/50">Memuat...</p>
        </div>
      </div>
    )
  }

  if (!isAuthenticated) {
    return <LoginPage />
  }

  const renderView = () => {
    switch (currentView) {
      case 'dashboard': return <DashboardPage />
      case 'users': return <UsersPage />
      case 'classes': return <ClassesPage />
      case 'subjects': return <SubjectsPage />
      case 'materials': return <MaterialsPage />
      case 'assignments': return <AssignmentsPage />
      case 'submissions': return <SubmissionsPage />
      case 'announcements': return <AnnouncementsPage />
      case 'discussions': return <DiscussionsPage />
      case 'grades': return <GradesPage />
      case 'class-detail': return <ClassDetailPage />
      case 'assignment-detail': return user?.role === 'siswa' ? <AssignmentDetailPage /> : <SubmissionsPage />
      case 'profile': return <ProfilePage />
      case 'calendar': return <CalendarPage />
      case 'attendance': return <AttendancePage />
      case 'analytics': return <AnalyticsPage />
      case 'chat': return <ChatPage />
      case 'settings': return <SettingsPage />
      case 'ai-assistant': return <AIAssistantPage />
      case 'timetable': return <TimetablePage />
      case 'quizzes': return <QuizPage />
      case 'report-card': return <ReportCardPage />
      default: return <DashboardPage />
    }
  }

  return (
    <div className="min-h-screen flex bg-background gradient-mesh">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <TopBar />
        <div className="px-4 lg:px-6 pt-3">
          <BreadcrumbNav />
        </div>
        <main className="flex-1 p-4 lg:p-6 overflow-auto">
          <div key={currentView} className="page-enter">
          {seedNeeded && (
            <div className="mb-6 p-4 glass-card border-l-4 border-l-amber-500 rounded-xl flex items-center justify-between animate-slide-up">
              <div>
                <p className="font-semibold text-amber-800 dark:text-amber-400">Database Belum Di-seed</p>
                <p className="text-sm text-amber-600 dark:text-amber-500">Klik tombol untuk mengisi data awal (akun demo, kelas, mata pelajaran, dll)</p>
              </div>
              <Button onClick={handleSeed} disabled={seeding} className="bg-gradient-to-r from-amber-500 to-orange-500 text-white btn-press hover:opacity-90 shrink-0">
                {seeding ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
                Seed Data
              </Button>
            </div>
          )}
          {renderView()}
          </div>
        </main>
        <footer className="border-t border-border/50 glass-navbar px-4 lg:px-6 py-3">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-muted-foreground">
            <span>{'© 2024 SMK Telekomunikasi Tunas Harapan — Sistem Manajemen Pembelajaran'}</span>
            <div className="flex items-center gap-3">
              <span className="flex items-center gap-1.5">
                <span className="status-dot status-dot-active" />
                Sistem Aktif
              </span>
              <span className="text-muted-foreground/40">|</span>
              <span>v5.0</span>
            </div>
          </div>
        </footer>
      </div>
      <SearchModal />
      <KeyboardShortcuts />
    </div>
  )
}
