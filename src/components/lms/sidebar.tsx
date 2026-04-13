'use client'

import { useAuthStore } from '@/stores/auth-store'
import { useLMSStore, ViewType } from '@/stores/lms-store'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { ScrollArea } from '@/components/ui/scroll-area'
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
  School,
} from 'lucide-react'

const adminMenu: { view: ViewType; label: string; icon: any }[] = [
  { view: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { view: 'users', label: 'Kelola Pengguna', icon: Users },
  { view: 'classes', label: 'Kelola Kelas', icon: School },
  { view: 'subjects', label: 'Mata Pelajaran', icon: BookOpen },
  { view: 'materials', label: 'Materi', icon: FileText },
  { view: 'assignments', label: 'Tugas', icon: ClipboardList },
  { view: 'announcements', label: 'Pengumuman', icon: Megaphone },
  { view: 'discussions', label: 'Diskusi', icon: MessageSquare },
  { view: 'grades', label: 'Nilai', icon: GraduationCap },
]

const guruMenu: { view: ViewType; label: string; icon: any }[] = [
  { view: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { view: 'classes', label: 'Kelas Saya', icon: School },
  { view: 'subjects', label: 'Mata Pelajaran', icon: BookOpen },
  { view: 'materials', label: 'Materi', icon: FileText },
  { view: 'assignments', label: 'Tugas', icon: ClipboardList },
  { view: 'submissions', label: 'Pengumpulan', icon: Library },
  { view: 'announcements', label: 'Pengumuman', icon: Megaphone },
  { view: 'discussions', label: 'Diskusi', icon: MessageSquare },
  { view: 'grades', label: 'Nilai', icon: GraduationCap },
]

const siswaMenu: { view: ViewType; label: string; icon: any }[] = [
  { view: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { view: 'classes', label: 'Kelas Saya', icon: School },
  { view: 'materials', label: 'Materi', icon: FileText },
  { view: 'assignments', label: 'Tugas', icon: ClipboardList },
  { view: 'submissions', label: 'Pengumpulan Saya', icon: Library },
  { view: 'announcements', label: 'Pengumuman', icon: Megaphone },
  { view: 'discussions', label: 'Diskusi', icon: MessageSquare },
  { view: 'grades', label: 'Nilai Saya', icon: GraduationCap },
]

function getRoleBadgeColor(role: string) {
  switch (role) {
    case 'admin': return 'bg-red-100 text-red-800'
    case 'guru': return 'bg-emerald-100 text-emerald-800'
    case 'siswa': return 'bg-sky-100 text-sky-800'
    default: return 'bg-gray-100 text-gray-800'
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

export function Sidebar() {
  const { user, logout } = useAuthStore()
  const { currentView, setView, sidebarOpen, setSidebarOpen } = useLMSStore()

  if (!user) return null

  const menu = user.role === 'admin' ? adminMenu : user.role === 'guru' ? guruMenu : siswaMenu

  return (
    <>
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}
      
      {/* Sidebar */}
      <aside className={`
        fixed lg:static inset-y-0 left-0 z-50
        w-72 bg-white border-r border-gray-200
        flex flex-col h-screen
        transition-transform duration-300 ease-in-out
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
      `}>
        {/* Header */}
        <div className="p-4 border-b border-gray-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center shadow-sm">
              <GraduationCap className="w-5 h-5 text-white" />
            </div>
            <div className="flex-1 min-w-0">
              <h2 className="text-sm font-bold text-gray-900 truncate">SMK Telkom</h2>
              <p className="text-xs text-emerald-600 font-medium">Tunas Harapan</p>
            </div>
            <Button variant="ghost" size="icon" className="lg:hidden" onClick={() => setSidebarOpen(false)}>
              <X className="w-4 h-4" />
            </Button>
          </div>
        </div>

        {/* Navigation */}
        <ScrollArea className="flex-1 px-3 py-4">
          <nav className="space-y-1">
            {menu.map((item) => {
              const Icon = item.icon
              const isActive = currentView === item.view
              return (
                <button
                  key={item.view}
                  onClick={() => { setView(item.view); setSidebarOpen(false) }}
                  className={`
                    w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium
                    transition-all duration-200
                    ${isActive 
                      ? 'bg-emerald-50 text-emerald-700 shadow-sm' 
                      : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'}
                  `}
                >
                  <Icon className={`w-4.5 h-4.5 ${isActive ? 'text-emerald-600' : ''}`} />
                  {item.label}
                </button>
              )
            })}
          </nav>
        </ScrollArea>

        {/* User Profile */}
        <div className="p-4 border-t border-gray-100">
          <div className="flex items-center gap-3">
            <Avatar className="w-9 h-9">
              <AvatarFallback className="bg-emerald-100 text-emerald-700 text-sm font-semibold">
                {user.name?.charAt(0)?.toUpperCase() || 'U'}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-900 truncate">{user.name}</p>
              <Badge variant="secondary" className={`text-[10px] px-1.5 py-0 ${getRoleBadgeColor(user.role)}`}>
                {getRoleLabel(user.role)}
              </Badge>
            </div>
            <Button variant="ghost" size="icon" onClick={logout} title="Keluar" className="text-gray-400 hover:text-red-500">
              <LogOut className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </aside>
    </>
  )
}

export function TopBar() {
  const { user } = useAuthStore()
  const { setSidebarOpen } = useLMSStore()

  return (
    <header className="sticky top-0 z-30 bg-white/80 backdrop-blur-md border-b border-gray-200 px-4 lg:px-6 py-3">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" className="lg:hidden" onClick={() => setSidebarOpen(true)}>
          <Menu className="w-5 h-5" />
        </Button>
        <div className="flex-1">
          <h1 className="text-lg font-semibold text-gray-900">
            SMK Telekomunikasi Tunas Harapan Classroom
          </h1>
        </div>
        <div className="hidden sm:flex items-center gap-2 text-sm text-gray-500">
          <span>{user?.name}</span>
          <span className="text-gray-300">|</span>
          <Badge variant="outline" className="text-xs">
            {user?.role === 'admin' ? 'Admin' : user?.role === 'guru' ? 'Guru' : 'Siswa'}
          </Badge>
        </div>
      </div>
    </header>
  )
}
