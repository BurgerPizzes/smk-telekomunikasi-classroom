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

interface LMSState {
  currentView: ViewType
  selectedClassId: string | null
  selectedAssignmentId: string | null
  sidebarOpen: boolean
  setView: (view: ViewType) => void
  setSelectedClassId: (id: string | null) => void
  setSelectedAssignmentId: (id: string | null) => void
  setSidebarOpen: (open: boolean) => void
}

export const useLMSStore = create<LMSState>((set) => ({
  currentView: 'dashboard',
  selectedClassId: null,
  selectedAssignmentId: null,
  sidebarOpen: true,
  setView: (view) => set({ currentView: view, selectedClassId: view !== 'class-detail' ? null : undefined, selectedAssignmentId: view !== 'assignment-detail' ? null : undefined }),
  setSelectedClassId: (id) => set({ selectedClassId: id, currentView: 'class-detail' }),
  setSelectedAssignmentId: (id) => set({ selectedAssignmentId: id, currentView: 'assignment-detail' }),
  setSidebarOpen: (open) => set({ sidebarOpen: open }),
}))
