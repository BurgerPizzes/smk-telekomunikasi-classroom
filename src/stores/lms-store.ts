import { create } from 'zustand'

export type ViewType = 
  | 'dashboard'
  | 'users'
  | 'classes'
  | 'subjects'
  | 'materials'
  | 'assignments'
  | 'submissions'
  | 'announcements'
  | 'discussions'
  | 'grades'
  | 'class-detail'
  | 'assignment-detail'
  | 'profile'
  | 'calendar'
  | 'attendance'
  | 'analytics'
  | 'chat'
  | 'settings'
  | 'ai-assistant'
  | 'timetable'
  | 'quizzes'
  | 'report-card'

interface LMSState {
  currentView: ViewType
  selectedClassId: string | null
  selectedAssignmentId: string | null
  sidebarOpen: boolean
  sidebarCollapsed: boolean
  theme: 'light' | 'dark'
  setView: (view: ViewType) => void
  setSelectedClassId: (id: string | null) => void
  setSelectedAssignmentId: (id: string | null) => void
  setSidebarOpen: (open: boolean) => void
  toggleSidebarCollapsed: () => void
  setTheme: (theme: 'light' | 'dark') => void
  toggleTheme: () => void
}

export const useLMSStore = create<LMSState>((set, get) => ({
  currentView: 'dashboard',
  selectedClassId: null,
  selectedAssignmentId: null,
  sidebarOpen: true,
  sidebarCollapsed: false,
  theme: 'dark',
  setView: (view) => set((state) => ({ 
    currentView: view, 
    selectedClassId: view !== 'class-detail' ? null : state.selectedClassId, 
    selectedAssignmentId: view !== 'assignment-detail' ? null : state.selectedAssignmentId 
  })),
  setSelectedClassId: (id) => set({ selectedClassId: id, currentView: 'class-detail' }),
  setSelectedAssignmentId: (id) => set({ selectedAssignmentId: id, currentView: 'assignment-detail' }),
  setSidebarOpen: (open) => set({ sidebarOpen: open }),
  toggleSidebarCollapsed: () => set((state) => ({ sidebarCollapsed: !state.sidebarCollapsed })),
  setTheme: (theme) => {
    set({ theme })
    if (typeof window !== 'undefined') {
      localStorage.setItem('lms_theme', theme)
      if (theme === 'dark') {
        document.documentElement.classList.add('dark')
      } else {
        document.documentElement.classList.remove('dark')
      }
    }
  },
  toggleTheme: () => {
    const newTheme = get().theme === 'dark' ? 'light' : 'dark'
    get().setTheme(newTheme)
  },
}))
