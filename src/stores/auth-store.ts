import { create } from 'zustand'

interface User {
  id: string
  email: string
  name: string
  role: 'admin' | 'guru' | 'siswa'
  nipNis?: string | null
  phone?: string | null
  avatar?: string | null
  isActive?: boolean
  classMemberships?: any[]
}

interface AuthState {
  user: User | null
  isAuthenticated: boolean
  isLoading: boolean
  login: (email: string, password: string) => Promise<boolean>
  register: (data: RegisterData) => Promise<boolean>
  logout: () => void
  fetchUser: (email: string) => Promise<void>
}

interface RegisterData {
  email: string
  password: string
  name: string
  role: string
  nipNis?: string
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isAuthenticated: false,
  isLoading: false,

  login: async (email: string, password: string) => {
    set({ isLoading: true })
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      })
      
      if (!res.ok) {
        set({ isLoading: false })
        return false
      }

      const userData = await res.json()
      // Also fetch full user data with class memberships
      const fullRes = await fetch(`/api/me?email=${encodeURIComponent(email)}`)
      if (fullRes.ok) {
        const fullUserData = await fullRes.json()
        set({ user: fullUserData, isAuthenticated: true, isLoading: false })
        if (typeof window !== 'undefined') {
          localStorage.setItem('lms_user', JSON.stringify(fullUserData))
        }
      } else {
        set({ user: userData, isAuthenticated: true, isLoading: false })
        if (typeof window !== 'undefined') {
          localStorage.setItem('lms_user', JSON.stringify(userData))
        }
      }
      return true
    } catch {
      set({ isLoading: false })
      return false
    }
  },

  register: async (data: RegisterData) => {
    set({ isLoading: true })
    try {
      const res = await fetch('/api/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })
      
      if (!res.ok) {
        set({ isLoading: false })
        return false
      }
      
      set({ isLoading: false })
      return true
    } catch {
      set({ isLoading: false })
      return false
    }
  },

  logout: () => {
    set({ user: null, isAuthenticated: false })
    if (typeof window !== 'undefined') {
      localStorage.removeItem('lms_user')
    }
  },

  fetchUser: async (email: string) => {
    try {
      const res = await fetch(`/api/me?email=${encodeURIComponent(email)}`)
      if (res.ok) {
        const userData = await res.json()
        set({ user: userData, isAuthenticated: true })
        if (typeof window !== 'undefined') {
          localStorage.setItem('lms_user', JSON.stringify(userData))
        }
      }
    } catch {
      // ignore
    }
  },
}))
