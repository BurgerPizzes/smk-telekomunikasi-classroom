'use client'

import { useAuthStore } from '@/stores/auth-store'
import { useLMSStore, ViewType } from '@/stores/lms-store'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { ScrollArea } from '@/components/ui/scroll-area'
import {
  Tooltip,
  TooltipTrigger,
  TooltipContent,
} from '@/components/ui/tooltip'
import {
  LayoutDashboard,
  Users,
  BookOpen,
  Library,
  FileText,
  ClipboardList,
  Megaphone,
  MessageSquare,
  GraduationCap,
  LogOut,
  Menu,
  X,
  ChevronLeft,
  ChevronRight,
  Sun,
  Moon,
  Search,
  Sparkles,
  School,
  UserCircle,
  CalendarDays,
  Download,
  ClipboardCheck,
  BarChart3,
  MessageCircle,
  Settings,
  Bot,
  CalendarClock,
  HelpCircle,
  FileCheck,
} from 'lucide-react'
import { NotificationCenter } from '@/components/lms/notification-center'
import { useState, type LucideIcon } from 'react'

/* ─────────────────── Role-based Menu Definitions ─────────────────── */

interface MenuItem {
  view: ViewType
  label: string
  icon: LucideIcon
}

const adminMenu: MenuItem[] = [
  { view: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { view: 'users', label: 'Kelola Pengguna', icon: Users },
  { view: 'classes', label: 'Kelola Kelas', icon: School },
  { view: 'subjects', label: 'Mata Pelajaran', icon: BookOpen },
  { view: 'materials', label: 'Materi', icon: FileText },
  { view: 'assignments', label: 'Tugas', icon: ClipboardList },
  { view: 'quizzes', label: 'Kuis', icon: HelpCircle },
  { view: 'attendance', label: 'Absensi', icon: ClipboardCheck },
  { view: 'announcements', label: 'Pengumuman', icon: Megaphone },
  { view: 'discussions', label: 'Diskusi', icon: MessageSquare },
  { view: 'grades', label: 'Nilai', icon: GraduationCap },
  { view: 'report-card', label: 'Rapor', icon: FileCheck },
  { view: 'analytics', label: 'Analitik', icon: BarChart3 },
  { view: 'timetable', label: 'Jadwal Pelajaran', icon: CalendarClock },
  { view: 'calendar', label: 'Kalender', icon: CalendarDays },
  { view: 'ai-assistant', label: 'AI Assistant', icon: Bot },
  { view: 'chat', label: 'Chat', icon: MessageCircle },
  { view: 'profile', label: 'Profil', icon: UserCircle },
  { view: 'settings', label: 'Pengaturan', icon: Settings },
]

const guruMenu: MenuItem[] = [
  { view: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { view: 'classes', label: 'Kelas Saya', icon: School },
  { view: 'subjects', label: 'Mata Pelajaran', icon: BookOpen },
  { view: 'materials', label: 'Materi', icon: FileText },
  { view: 'assignments', label: 'Tugas', icon: ClipboardList },
  { view: 'quizzes', label: 'Kuis', icon: HelpCircle },
  { view: 'submissions', label: 'Pengumpulan', icon: Library },
  { view: 'attendance', label: 'Absensi', icon: ClipboardCheck },
  { view: 'announcements', label: 'Pengumuman', icon: Megaphone },
  { view: 'discussions', label: 'Diskusi', icon: MessageSquare },
  { view: 'grades', label: 'Nilai', icon: GraduationCap },
  { view: 'report-card', label: 'Rapor', icon: FileCheck },
  { view: 'analytics', label: 'Analitik', icon: BarChart3 },
  { view: 'timetable', label: 'Jadwal Pelajaran', icon: CalendarClock },
  { view: 'calendar', label: 'Kalender', icon: CalendarDays },
  { view: 'ai-assistant', label: 'AI Assistant', icon: Bot },
  { view: 'chat', label: 'Chat', icon: MessageCircle },
  { view: 'profile', label: 'Profil', icon: UserCircle },
  { view: 'settings', label: 'Pengaturan', icon: Settings },
]

const siswaMenu: MenuItem[] = [
  { view: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { view: 'classes', label: 'Kelas Saya', icon: School },
  { view: 'materials', label: 'Materi', icon: FileText },
  { view: 'assignments', label: 'Tugas', icon: ClipboardList },
  { view: 'quizzes', label: 'Kuis', icon: HelpCircle },
  { view: 'submissions', label: 'Pengumpulan Saya', icon: Library },
  { view: 'attendance', label: 'Absensi Saya', icon: ClipboardCheck },
  { view: 'announcements', label: 'Pengumuman', icon: Megaphone },
  { view: 'discussions', label: 'Diskusi', icon: MessageSquare },
  { view: 'grades', label: 'Nilai Saya', icon: GraduationCap },
  { view: 'report-card', label: 'Rapor Saya', icon: FileCheck },
  { view: 'timetable', label: 'Jadwal Pelajaran', icon: CalendarClock },
  { view: 'calendar', label: 'Kalender', icon: CalendarDays },
  { view: 'ai-assistant', label: 'AI Assistant', icon: Bot },
  { view: 'chat', label: 'Chat', icon: MessageCircle },
  { view: 'profile', label: 'Profil', icon: UserCircle },
  { view: 'settings', label: 'Pengaturan', icon: Settings },
]

/* ─────────────────── Helpers ─────────────────── */

function getRoleBadgeStyles(role: string) {
  switch (role) {
    case 'admin':
      return 'bg-gradient-to-r from-violet-500/20 to-fuchsia-500/20 text-violet-300 border-violet-400/30'
    case 'guru':
      return 'bg-gradient-to-r from-blue-500/20 to-cyan-500/20 text-blue-300 border-blue-400/30'
    case 'siswa':
      return 'bg-gradient-to-r from-sky-500/20 to-blue-500/20 text-sky-300 border-sky-400/30'
    default:
      return 'bg-gray-500/20 text-gray-300 border-gray-400/30'
  }
}

function getRoleBadgeStylesLight(role: string) {
  switch (role) {
    case 'admin':
      return 'bg-violet-100 text-violet-700 border-violet-200'
    case 'guru':
      return 'bg-blue-100 text-blue-700 border-blue-200'
    case 'siswa':
      return 'bg-sky-100 text-sky-700 border-sky-200'
    default:
      return 'bg-gray-100 text-gray-700 border-gray-200'
  }
}

function getRoleLabel(role: string) {
  switch (role) {
    case 'admin': return 'Administrator'
    case 'guru': return 'Guru'
    case 'siswa': return 'Siswa'
    default: return role
  }
}

function getViewLabel(view: ViewType): string {
  const map: Record<ViewType, string> = {
    'dashboard': 'Dashboard',
    'users': 'Kelola Pengguna',
    'classes': 'Kelas',
    'subjects': 'Mata Pelajaran',
    'materials': 'Materi',
    'assignments': 'Tugas',
    'submissions': 'Pengumpulan',
    'announcements': 'Pengumuman',
    'discussions': 'Diskusi',
    'grades': 'Nilai',
    'class-detail': 'Detail Kelas',
    'assignment-detail': 'Detail Tugas',
    'profile': 'Profil',
    'calendar': 'Kalender',
    'attendance': 'Absensi',
    'analytics': 'Analitik',
    'chat': 'Chat',
    'settings': 'Pengaturan',
    'ai-assistant': 'AI Assistant',
    'timetable': 'Jadwal Pelajaran',
    'quizzes': 'Kuis',
    'report-card': 'Rapor',
  }
  return map[view] || 'Dashboard'
}

/* ═══════════════════════════════════════════════════════════════════
   SIDEBAR COMPONENT
   ═══════════════════════════════════════════════════════════════════ */

export function Sidebar() {
  const { user, logout } = useAuthStore()
  const {
    currentView,
    setView,
    sidebarOpen,
    setSidebarOpen,
    sidebarCollapsed,
    toggleSidebarCollapsed,
    theme,
    toggleTheme,
  } = useLMSStore()

  if (!user) return null

  const menu = user.role === 'admin' ? adminMenu : user.role === 'guru' ? guruMenu : siswaMenu
  const collapsed = sidebarCollapsed
  const isDark = theme === 'dark'
  const sidebarWidth = collapsed ? 'w-[72px]' : 'w-[280px]'

  return (
    <>
      {/* ── Mobile Overlay ── */}
      <div
        className={`fixed inset-0 z-40 lg:hidden transition-opacity duration-300 ${
          sidebarOpen
            ? 'opacity-100 pointer-events-auto'
            : 'opacity-0 pointer-events-none'
        }`}
      >
        {/* Backdrop with gradient tint */}
        <div
          className="absolute inset-0 bg-gradient-to-br from-violet-900/40 via-black/50 to-blue-900/40 backdrop-blur-sm"
          onClick={() => setSidebarOpen(false)}
        />
      </div>

      {/* ── Sidebar ── */}
      <aside
        className={`
          fixed lg:static inset-y-0 left-0 z-50
          ${sidebarWidth}
          glass-sidebar
          flex flex-col h-screen
          sidebar-transition
          ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
        `}
      >
        {/* ── Logo Header ── */}
        <div className={`flex items-center ${collapsed ? 'justify-center px-2' : 'gap-3 px-4'} py-5`}>
          {/* Gradient Logo Icon with glow */}
          <div className="relative shrink-0">
            <div
              className={`
                w-10 h-10 rounded-xl gradient-primary
                flex items-center justify-center
                shadow-lg glow-purple
                animate-pulse-glow
                sidebar-transition
                ${collapsed ? 'mx-auto' : ''}
              `}
            >
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            {/* Decorative ring */}
            <div className="absolute -inset-1 rounded-xl bg-gradient-to-br from-violet-500/20 to-blue-500/20 blur-sm -z-10" />
          </div>

          {/* Title – hidden when collapsed */}
          <div
            className={`flex-1 min-w-0 sidebar-transition overflow-hidden ${
              collapsed ? 'w-0 opacity-0' : 'w-auto opacity-100'
            }`}
          >
            <h2 className="text-sm font-bold bg-gradient-to-r from-violet-600 via-blue-600 to-cyan-600 bg-clip-text text-transparent dark:from-violet-400 dark:via-blue-400 dark:to-cyan-400 truncate">
              SMK Telkom
            </h2>
            <p className="text-[11px] font-medium text-violet-600/70 dark:text-violet-400/70 truncate">
              Tunas Harapan
            </p>
          </div>

          {/* Close button for mobile */}
          <Button
            variant="ghost"
            size="icon"
            className="lg:hidden shrink-0 h-8 w-8 rounded-lg text-muted-foreground hover:bg-white/10 dark:hover:bg-white/5"
            onClick={() => setSidebarOpen(false)}
          >
            <X className="w-4 h-4" />
          </Button>
        </div>

        <Separator className="bg-border/50 mx-3" />

        {/* ── Navigation ── */}
        <ScrollArea className="flex-1 px-2 py-3">
          <nav className={`space-y-1 ${collapsed ? 'flex flex-col items-center' : ''}`}>
            {menu.map((item) => {
              const Icon = item.icon
              const isActive = currentView === item.view

              return collapsed ? (
                /* ── Collapsed: Icon-only with Tooltip ── */
                <Tooltip key={item.view}>
                  <TooltipTrigger asChild>
                    <button
                      onClick={() => {
                        setView(item.view)
                        setSidebarOpen(false)
                      }}
                      className={`
                        relative group
                        w-11 h-11 rounded-xl
                        flex items-center justify-center
                        sidebar-transition btn-press
                        ${
                          isActive
                            ? 'gradient-primary text-white shadow-lg glow-purple'
                            : 'text-muted-foreground hover:text-foreground hover:bg-white/10 dark:hover:bg-white/5 hover:scale-105'
                        }
                      `}
                    >
                      <Icon className="w-[18px] h-[18px]" />
                    </button>
                  </TooltipTrigger>
                  <TooltipContent side="right" sideOffset={8}>
                    {item.label}
                  </TooltipContent>
                </Tooltip>
              ) : (
                /* ── Expanded: Full menu item ── */
                <button
                  key={item.view}
                  onClick={() => {
                    setView(item.view)
                    setSidebarOpen(false)
                  }}
                  className={`
                    w-full flex items-center gap-3
                    px-3 py-2.5 rounded-xl
                    text-sm font-medium
                    sidebar-transition btn-press
                    ${
                      isActive
                        ? 'gradient-primary text-white shadow-lg glow-purple'
                        : 'text-muted-foreground hover:text-foreground hover:bg-white/10 dark:hover:bg-white/5 hover:scale-[1.02]'
                    }
                  `}
                >
                  <Icon className={`w-[18px] h-[18px] shrink-0 ${isActive ? 'text-white' : ''}`} />
                  <span className="truncate">{item.label}</span>
                  {isActive && (
                    <div className="ml-auto w-1.5 h-1.5 rounded-full bg-white/80 animate-pulse" />
                  )}
                </button>
              )
            })}
          </nav>
        </ScrollArea>

        {/* ── Bottom Section ── */}
        <div className={`${collapsed ? 'px-2' : 'px-3'} pb-3`}>
          <Separator className="bg-border/50 mb-3" />

          {/* Theme Toggle + Collapse Toggle Row */}
          <div
            className={`flex items-center mb-3 ${
              collapsed ? 'flex-col gap-2' : 'gap-2'
            }`}
          >
            {/* Dark/Light Toggle */}
            <Tooltip>
              <TooltipTrigger asChild>
                <button
                  onClick={toggleTheme}
                  className={`
                    flex items-center justify-center
                    rounded-xl
                    sidebar-transition btn-press hover:scale-105
                    ${
                      collapsed
                        ? 'w-11 h-11 text-muted-foreground hover:text-foreground hover:bg-white/10 dark:hover:bg-white/5'
                        : 'gap-2 px-3 py-2 text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-white/10 dark:hover:bg-white/5 w-full'
                    }
                  `}
                >
                  <span className="relative w-[18px] h-[18px] flex items-center justify-center">
                    <Sun
                      className={`w-[18px] h-[18px] absolute sidebar-transition ${
                        isDark
                          ? 'opacity-0 rotate-90 scale-0'
                          : 'opacity-100 rotate-0 scale-100'
                      }`}
                    />
                    <Moon
                      className={`w-[18px] h-[18px] absolute sidebar-transition ${
                        isDark
                          ? 'opacity-100 rotate-0 scale-100'
                          : 'opacity-0 -rotate-90 scale-0'
                      }`}
                    />
                  </span>
                  {!collapsed && (
                    <span className="truncate">
                      {isDark ? 'Mode Terang' : 'Mode Gelap'}
                    </span>
                  )}
                </button>
              </TooltipTrigger>
              {collapsed && (
                <TooltipContent side="right" sideOffset={8}>
                  {isDark ? 'Mode Terang' : 'Mode Gelap'}
                </TooltipContent>
              )}
            </Tooltip>

            {/* Collapse Toggle (desktop only) */}
            <Tooltip>
              <TooltipTrigger asChild>
                <button
                  onClick={toggleSidebarCollapsed}
                  className={`
                    hidden lg:flex items-center justify-center
                    rounded-xl sidebar-transition btn-press hover:scale-105
                    ${
                      collapsed
                        ? 'w-11 h-11 text-muted-foreground hover:text-foreground hover:bg-white/10 dark:hover:bg-white/5'
                        : 'gap-2 px-3 py-2 text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-white/10 dark:hover:bg-white/5 w-full'
                    }
                  `}
                >
                  {collapsed ? (
                    <ChevronRight className="w-[18px] h-[18px]" />
                  ) : (
                    <>
                      <ChevronLeft className="w-[18px] h-[18px]" />
                      <span className="truncate">Perkecil</span>
                    </>
                  )}
                </button>
              </TooltipTrigger>
              {collapsed && (
                <TooltipContent side="right" sideOffset={8}>
                  Perbesar Sidebar
                </TooltipContent>
              )}
            </Tooltip>
          </div>

          {/* ── User Profile Card ── */}
          <div
            className={`
              glass-card rounded-xl p-3
              ${collapsed ? 'flex flex-col items-center gap-2' : 'flex items-center gap-3'}
            `}
          >
            <Avatar className={`${collapsed ? 'w-9 h-9' : 'w-10 h-10'} shrink-0 ring-2 ring-violet-500/30`}>
              <AvatarFallback className="gradient-primary text-white text-sm font-bold">
                {user.name?.charAt(0)?.toUpperCase() || 'U'}
              </AvatarFallback>
            </Avatar>

            <div
              className={`flex-1 min-w-0 sidebar-transition overflow-hidden ${
                collapsed ? 'w-0 opacity-0 h-0' : 'w-auto opacity-100'
              }`}
            >
              <p className="text-sm font-semibold text-foreground truncate">
                {user.name}
              </p>
              <Badge
                variant="outline"
                className={`text-[10px] px-1.5 py-0 mt-0.5 border ${
                  isDark
                    ? getRoleBadgeStyles(user.role)
                    : getRoleBadgeStylesLight(user.role)
                }`}
              >
                {getRoleLabel(user.role)}
              </Badge>
            </div>

            {/* Logout Button */}
            <Tooltip>
              <TooltipTrigger asChild>
                <button
                  onClick={logout}
                  className={`
                    shrink-0 rounded-lg
                    flex items-center justify-center
                    sidebar-transition btn-press
                    text-muted-foreground
                    hover:text-red-500 hover:bg-red-500/10 hover:glow-blue
                    ${collapsed ? 'w-9 h-9' : 'w-8 h-8'}
                  `}
                  title="Keluar"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </TooltipTrigger>
              {collapsed && (
                <TooltipContent side="right" sideOffset={8}>
                  Keluar
                </TooltipContent>
              )}
            </Tooltip>
          </div>
        </div>
      </aside>
    </>
  )
}

/* ═══════════════════════════════════════════════════════════════════
   TOPBAR COMPONENT
   ═══════════════════════════════════════════════════════════════════ */

export function TopBar() {
  const { user } = useAuthStore()
  const { currentView, setSidebarOpen, theme, toggleTheme } = useLMSStore()
  const isDark = theme === 'dark'

  const pageTitle = getViewLabel(currentView)

  return (
    <header className="sticky top-0 z-30 glass-navbar">
      <div className="flex items-center gap-3 px-4 lg:px-6 py-3">
        {/* Hamburger Menu (mobile) */}
        <Button
          variant="ghost"
          size="icon"
          className="lg:hidden shrink-0 h-9 w-9 rounded-xl text-muted-foreground hover:bg-white/10 dark:hover:bg-white/5"
          onClick={() => setSidebarOpen(true)}
        >
          <Menu className="w-5 h-5" />
        </Button>

        {/* Page Title with gradient */}
        <div className="flex-1 min-w-0">
          <h1 className="text-lg font-bold bg-gradient-to-r from-violet-600 via-blue-600 to-cyan-600 bg-clip-text text-transparent dark:from-violet-400 dark:via-blue-400 dark:to-cyan-400 truncate">
            {pageTitle}
          </h1>
          <p className="text-[11px] text-muted-foreground truncate hidden sm:block">
            SMK Telekomunikasi Tunas Harapan Classroom
          </p>
        </div>

        {/* Search Bar (desktop) */}
        <button
          className="hidden md:flex items-center relative max-w-xs"
          onClick={() => window.dispatchEvent(new Event('open-search'))}
        >
          <div
            className="
              flex items-center gap-2
              glass-card rounded-xl px-3 py-2
              sidebar-transition w-44
              hover:w-52 cursor-pointer
            "
          >
            <Search className="w-4 h-4 text-muted-foreground shrink-0" />
            <span className="text-sm text-muted-foreground">Cari...</span>
            <kbd className="ml-auto text-[10px] text-muted-foreground/60 bg-muted/50 px-1.5 py-0.5 rounded border border-border/30 hidden lg:inline">⌘K</kbd>
          </div>
        </button>

        {/* Right Side Actions */}
        <div className="flex items-center gap-1.5 shrink-0">
          {/* Search button (mobile) */}
          <Button
            variant="ghost"
            size="icon"
            className="md:hidden h-9 w-9 rounded-xl text-muted-foreground hover:bg-white/10 dark:hover:bg-white/5"
            onClick={() => window.dispatchEvent(new Event('open-search'))}
          >
            <Search className="w-4 h-4" />
          </Button>

          {/* Notification Center */}
          <Tooltip>
            <TooltipTrigger asChild>
              <div>
                <NotificationCenter />
              </div>
            </TooltipTrigger>
            <TooltipContent side="bottom">
              Notifikasi
            </TooltipContent>
          </Tooltip>

          {/* Theme Toggle */}
          <Tooltip>
            <TooltipTrigger asChild>
              <button
                onClick={toggleTheme}
                className="h-9 w-9 rounded-xl flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-white/10 dark:hover:bg-white/5 sidebar-transition btn-press hover:scale-105"
              >
                <span className="relative w-4 h-4 flex items-center justify-center">
                  <Sun
                    className={`w-4 h-4 absolute sidebar-transition ${
                      isDark ? 'opacity-0 rotate-90 scale-0' : 'opacity-100 rotate-0 scale-100'
                    }`}
                  />
                  <Moon
                    className={`w-4 h-4 absolute sidebar-transition ${
                      isDark ? 'opacity-100 rotate-0 scale-100' : 'opacity-0 -rotate-90 scale-0'
                    }`}
                  />
                </span>
              </button>
            </TooltipTrigger>
            <TooltipContent side="bottom">
              {isDark ? 'Mode Terang' : 'Mode Gelap'}
            </TooltipContent>
          </Tooltip>

          {/* Separator */}
          <div className="hidden sm:block h-6 w-px bg-border/50 mx-1" />

          {/* User Avatar & Role */}
          <div className="hidden sm:flex items-center gap-2.5">
            <Avatar className="w-8 h-8 ring-2 ring-violet-500/30">
              <AvatarFallback className="gradient-primary text-white text-xs font-bold">
                {user?.name?.charAt(0)?.toUpperCase() || 'U'}
              </AvatarFallback>
            </Avatar>
            <div className="flex flex-col min-w-0">
              <span className="text-sm font-medium text-foreground truncate max-w-[120px]">
                {user?.name}
              </span>
              <Badge
                variant="outline"
                className={`text-[9px] px-1 py-0 border w-fit ${
                  isDark
                    ? getRoleBadgeStyles(user?.role || '')
                    : getRoleBadgeStylesLight(user?.role || '')
                }`}
              >
                {getRoleLabel(user?.role || '')}
              </Badge>
            </div>
          </div>
        </div>
      </div>
    </header>
  )
}
