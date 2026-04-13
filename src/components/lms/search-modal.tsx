'use client'

import { useState, useEffect, useCallback, useRef, useMemo } from 'react'
import { useLMSStore, ViewType } from '@/stores/lms-store'
import { useAuthStore } from '@/stores/auth-store'
import {
  Dialog,
  DialogContent,
  DialogTitle,
} from '@/components/ui/dialog'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import {
  Search,
  Users,
  School,
  BookOpen,
  FileText,
  ClipboardList,
  Megaphone,
  MessageSquare,
  GraduationCap,
  Clock,
  X,
  Command,
  CalendarDays,
  ClipboardCheck,
  BarChart3,
  MessageCircle,
  Settings,
  Bot,
  CalendarClock,
} from 'lucide-react'

/* ─────────────────── Types ─────────────────── */

interface SearchResult {
  id: string
  type: 'user' | 'class' | 'subject' | 'material' | 'assignment' | 'announcement' | 'discussion'
  title: string
  subtitle: string
  link: ViewType
  extraId?: string
}

/* ─────────────────── Config ─────────────────── */

const TYPE_CONFIG = {
  user: { icon: Users, label: 'Pengguna', badgeLight: 'bg-violet-100 text-violet-700', badgeDark: 'dark:bg-violet-500/20 dark:text-violet-400', iconBg: 'bg-gradient-to-br from-violet-500 to-purple-600' },
  class: { icon: School, label: 'Kelas', badgeLight: 'bg-blue-100 text-blue-700', badgeDark: 'dark:bg-blue-500/20 dark:text-blue-400', iconBg: 'bg-gradient-to-br from-blue-500 to-indigo-600' },
  subject: { icon: BookOpen, label: 'Mapel', badgeLight: 'bg-cyan-100 text-cyan-700', badgeDark: 'dark:bg-cyan-500/20 dark:text-cyan-400', iconBg: 'bg-gradient-to-br from-cyan-500 to-blue-500' },
  material: { icon: FileText, label: 'Materi', badgeLight: 'bg-amber-100 text-amber-700', badgeDark: 'dark:bg-amber-500/20 dark:text-amber-400', iconBg: 'bg-gradient-to-br from-amber-500 to-orange-500' },
  assignment: { icon: ClipboardList, label: 'Tugas', badgeLight: 'bg-blue-100 text-blue-700', badgeDark: 'dark:bg-blue-500/20 dark:text-blue-400', iconBg: 'bg-gradient-to-br from-blue-500 to-indigo-600' },
  announcement: { icon: Megaphone, label: 'Pengumuman', badgeLight: 'bg-rose-100 text-rose-700', badgeDark: 'dark:bg-rose-500/20 dark:text-rose-400', iconBg: 'bg-gradient-to-br from-rose-500 to-pink-600' },
  discussion: { icon: MessageSquare, label: 'Diskusi', badgeLight: 'bg-cyan-100 text-cyan-700', badgeDark: 'dark:bg-cyan-500/20 dark:text-cyan-400', iconBg: 'bg-gradient-to-br from-cyan-500 to-blue-500' },
} as const

type SearchType = keyof typeof TYPE_CONFIG

/* ─────────────────── Helpers ─────────────────── */

function getRecentSearches(): string[] {
  if (typeof window === 'undefined') return []
  try {
    const stored = localStorage.getItem('lms_recent_searches')
    return stored ? JSON.parse(stored) : []
  } catch {
    return []
  }
}

function saveRecentSearch(query: string) {
  if (typeof window === 'undefined') return
  const recent = getRecentSearches().filter(s => s !== query)
  recent.unshift(query)
  localStorage.setItem('lms_recent_searches', JSON.stringify(recent.slice(0, 5)))
}

function searchAllData(allData: Record<string, any[]>, term: string): SearchResult[] {
  const searchResults: SearchResult[] = []

  ;(allData.users || []).forEach((u: any) => {
    if (u.name?.toLowerCase().includes(term) || u.email?.toLowerCase().includes(term)) {
      searchResults.push({ id: `user-${u.id}`, type: 'user', title: u.name, subtitle: u.email, link: 'users' })
    }
  })

  ;(allData.classes || []).forEach((c: any) => {
    if (c.name?.toLowerCase().includes(term) || c.description?.toLowerCase().includes(term)) {
      searchResults.push({ id: `class-${c.id}`, type: 'class', title: c.name, subtitle: c.subjectType || 'Kelas', link: 'class-detail', extraId: c.id })
    }
  })

  ;(allData.subjects || []).forEach((s: any) => {
    if (s.name?.toLowerCase().includes(term) || s.code?.toLowerCase().includes(term)) {
      searchResults.push({ id: `subject-${s.id}`, type: 'subject', title: s.name, subtitle: s.code || 'Mata Pelajaran', link: 'subjects' })
    }
  })

  ;(allData.materials || []).forEach((m: any) => {
    if (m.title?.toLowerCase().includes(term) || m.description?.toLowerCase().includes(term)) {
      searchResults.push({ id: `material-${m.id}`, type: 'material', title: m.title, subtitle: m.subject?.name || 'Materi', link: 'materials' })
    }
  })

  ;(allData.assignments || []).forEach((a: any) => {
    if (a.title?.toLowerCase().includes(term) || a.description?.toLowerCase().includes(term)) {
      searchResults.push({ id: `assignment-${a.id}`, type: 'assignment', title: a.title, subtitle: `Deadline: ${new Date(a.deadline).toLocaleDateString('id-ID')}`, link: 'assignment-detail', extraId: a.id })
    }
  })

  ;(allData.announcements || []).forEach((a: any) => {
    if (a.title?.toLowerCase().includes(term) || a.content?.toLowerCase().includes(term)) {
      searchResults.push({ id: `announcement-${a.id}`, type: 'announcement', title: a.title, subtitle: a.author?.name || 'Pengumuman', link: 'announcements' })
    }
  })

  ;(allData.discussions || []).forEach((d: any) => {
    if (d.title?.toLowerCase().includes(term) || d.content?.toLowerCase().includes(term)) {
      searchResults.push({ id: `discussion-${d.id}`, type: 'discussion', title: d.title, subtitle: d.author?.name || 'Diskusi', link: 'discussions' })
    }
  })

  searchResults.sort((a, b) => {
    const aExact = a.title.toLowerCase().startsWith(term) ? 0 : 1
    const bExact = b.title.toLowerCase().startsWith(term) ? 0 : 1
    return aExact - bExact
  })

  return searchResults.slice(0, 20)
}

/* ─────────────────── Component ─────────────────── */

export function SearchModal() {
  const { setView, setSelectedClassId, setSelectedAssignmentId } = useLMSStore()
  const { user } = useAuthStore()
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<SearchResult[]>([])
  const [loading, setLoading] = useState(false)
  const [activeIndex, setActiveIndex] = useState(-1)
  const [recentSearches, setRecentSearches] = useState<string[]>(getRecentSearches)
  const [allData, setAllData] = useState<Record<string, any[]>>({})
  const debounceRef = useRef<ReturnType<typeof setTimeout>>()
  const inputRef = useRef<HTMLInputElement>(null)
  const dataFetchedRef = useRef(false)

  // Keyboard shortcut: Ctrl+K / Cmd+K + custom event
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault()
        setOpen(prev => !prev)
      }
    }
    const handleOpenSearch = () => setOpen(true)
    window.addEventListener('keydown', handleKeyDown)
    window.addEventListener('open-search', handleOpenSearch)
    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      window.removeEventListener('open-search', handleOpenSearch)
    }
  }, [])

  // Focus input when modal opens
  useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 100)
    }
  }, [open])

  // Handle modal open/close changes
  const handleOpenChange = useCallback((isOpen: boolean) => {
    setOpen(isOpen)
    if (isOpen) {
      // Fetch data on first open
      if (!dataFetchedRef.current) {
        dataFetchedRef.current = true
        setLoading(true)
        Promise.all([
          fetch('/api/users'),
          fetch('/api/classes'),
          fetch('/api/subjects'),
          fetch('/api/materials'),
          fetch('/api/assignments'),
          fetch('/api/announcements'),
          fetch('/api/discussions'),
        ]).then(([usersRes, classesRes, subjectsRes, materialsRes, assignmentsRes, announcementsRes, discussionsRes]) =>
          Promise.all([
            usersRes.ok ? usersRes.json() : Promise.resolve([]),
            classesRes.ok ? classesRes.json() : Promise.resolve([]),
            subjectsRes.ok ? subjectsRes.json() : Promise.resolve([]),
            materialsRes.ok ? materialsRes.json() : Promise.resolve([]),
            assignmentsRes.ok ? assignmentsRes.json() : Promise.resolve([]),
            announcementsRes.ok ? announcementsRes.json() : Promise.resolve([]),
            discussionsRes.ok ? discussionsRes.json() : Promise.resolve([]),
          ])
        ).then(([users, classes, subjects, materials, assignments, announcements, discussions]) => {
          setAllData({ users, classes, subjects, materials, assignments, announcements, discussions })
          setLoading(false)
        }).catch(() => {
          setLoading(false)
        })
      }
    } else {
      // Reset state when closing
      setQuery('')
      setResults([])
      setActiveIndex(-1)
    }
  }, [])

  // Debounced search via timeout
  const updateQuery = useCallback((newQuery: string) => {
    setQuery(newQuery)
    if (debounceRef.current) clearTimeout(debounceRef.current)

    if (!newQuery.trim()) {
      setResults([])
      setActiveIndex(-1)
      return
    }

    debounceRef.current = setTimeout(() => {
      const term = newQuery.toLowerCase().trim()
      const found = searchAllData(allData, term)
      setResults(found)
      setActiveIndex(-1)
      setLoading(false)
    }, 300)
  }, [allData])

  // Cleanup debounce on unmount
  useEffect(() => {
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current)
    }
  }, [])

  // Compute results derived from query + allData (replaces effect-based setState)
  const computedResults = useMemo(() => {
    if (query.trim() && Object.keys(allData).length > 0) {
      const term = query.toLowerCase().trim()
      return searchAllData(allData, term)
    }
    return results
  }, [query, allData, results])

  // Use computed results when available, fallback to direct results
  const effectiveResults = computedResults

  // Group results by type for categorized display
  const groupedResults = useMemo(() => {
    const groups: Record<string, SearchResult[]> = {}
    effectiveResults.forEach(r => {
      if (!groups[r.type]) groups[r.type] = []
      groups[r.type].push(r)
    })
    return groups
  }, [effectiveResults])

  const flatResults = useMemo(() => effectiveResults, [effectiveResults])

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setActiveIndex(prev => Math.min(prev + 1, flatResults.length - 1))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setActiveIndex(prev => Math.max(prev - 1, -1))
    } else if (e.key === 'Enter' && activeIndex >= 0) {
      e.preventDefault()
      handleResultClick(flatResults[activeIndex])
    } else if (e.key === 'Escape') {
      setOpen(false)
    }
  }

  const handleResultClick = (result: SearchResult) => {
    saveRecentSearch(query)
    setRecentSearches(getRecentSearches())

    if (result.extraId) {
      if (result.link === 'class-detail') {
        setSelectedClassId(result.extraId)
      } else if (result.link === 'assignment-detail') {
        setSelectedAssignmentId(result.extraId)
      }
    } else {
      setView(result.link)
    }

    setOpen(false)
  }

  const handleRecentClick = (q: string) => {
    updateQuery(q)
  }

  const clearRecentSearches = () => {
    localStorage.removeItem('lms_recent_searches')
    setRecentSearches([])
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent
        className="glass-strong rounded-2xl border-white/20 dark:border-white/10 shadow-2xl p-0 gap-0 max-w-[560px] w-[95vw] animate-scale-in"
        showCloseButton={false}
      >
        <DialogTitle className="sr-only">Pencarian Global</DialogTitle>
        {/* Search Input */}
        <div className="flex items-center gap-3 px-4 py-3 border-b border-border/50">
          <Search className="w-5 h-5 text-muted-foreground shrink-0" />
          <input
            ref={inputRef}
            type="text"
            placeholder="Cari pengguna, kelas, materi, tugas..."
            className="flex-1 bg-transparent text-sm text-foreground placeholder:text-muted-foreground outline-none"
            value={query}
            onChange={e => updateQuery(e.target.value)}
            onKeyDown={handleKeyDown}
          />
          {query && (
            <button
              onClick={() => { updateQuery(''); inputRef.current?.focus() }}
              className="shrink-0 text-muted-foreground hover:text-foreground transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          )}
          <kbd className="hidden sm:inline-flex items-center gap-0.5 px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground bg-muted rounded border border-border/50">
            ESC
          </kbd>
        </div>

        {/* Results / Recent Searches */}
        <ScrollArea className="max-h-[400px]">
          {!query.trim() ? (
            /* Recent Searches */
            <div className="p-3">
              {recentSearches.length > 0 && (
                <>
                  <div className="flex items-center justify-between px-2 mb-2">
                    <span className="text-xs font-medium text-muted-foreground">Pencarian Terakhir</span>
                    <button
                      onClick={clearRecentSearches}
                      className="text-[10px] text-muted-foreground hover:text-foreground transition-colors"
                    >
                      Hapus
                    </button>
                  </div>
                  <div className="space-y-0.5">
                    {recentSearches.map((q, idx) => (
                      <button
                        key={idx}
                        onClick={() => handleRecentClick(q)}
                        className="w-full flex items-center gap-2 px-2 py-2 rounded-lg text-sm text-foreground hover:bg-white/10 dark:hover:bg-white/5 transition-colors text-left"
                      >
                        <Clock className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
                        <span className="truncate">{q}</span>
                      </button>
                    ))}
                  </div>
                </>
              )}

              {recentSearches.length === 0 && (
                <div className="py-8 text-center">
                  <div className="w-12 h-12 rounded-2xl glass-card flex items-center justify-center mx-auto mb-3">
                    <Command className="w-5 h-5 text-muted-foreground/50" />
                  </div>
                  <p className="text-sm text-muted-foreground">Mulai mengetik untuk mencari</p>
                  <p className="text-xs text-muted-foreground/60 mt-1">
                    Tekan <kbd className="px-1 py-0.5 text-[10px] bg-muted rounded border border-border/50">Ctrl+K</kbd> untuk membuka pencarian
                  </p>
                </div>
              )}

              {/* Quick Navigation */}
              <div className="mt-4">
                <span className="text-xs font-medium text-muted-foreground px-2">Navigasi Cepat</span>
                <div className="grid grid-cols-2 gap-1.5 mt-2">
                  {[
                    { label: 'Dashboard', icon: GraduationCap, view: 'dashboard' as ViewType, bg: 'from-violet-500 to-purple-600' },
                    { label: 'Kelas', icon: School, view: 'classes' as ViewType, bg: 'from-blue-500 to-indigo-600' },
                    { label: 'Materi', icon: FileText, view: 'materials' as ViewType, bg: 'from-amber-500 to-orange-500' },
                    { label: 'Tugas', icon: ClipboardList, view: 'assignments' as ViewType, bg: 'from-cyan-500 to-blue-500' },
                    { label: 'Absensi', icon: ClipboardCheck, view: 'attendance' as ViewType, bg: 'from-green-500 to-green-600' },
                    { label: 'Analitik', icon: BarChart3, view: 'analytics' as ViewType, bg: 'from-purple-500 to-violet-600' },
                    { label: 'Chat', icon: MessageCircle, view: 'chat' as ViewType, bg: 'from-violet-500 to-purple-600' },
                    { label: 'Pengaturan', icon: Settings, view: 'settings' as ViewType, bg: 'from-slate-500 to-slate-600' },
                    { label: 'Pengumuman', icon: Megaphone, view: 'announcements' as ViewType, bg: 'from-rose-500 to-pink-600' },
                    { label: 'Kalender', icon: CalendarDays, view: 'calendar' as ViewType, bg: 'from-cyan-500 to-blue-500' },
                    { label: 'Jadwal Pelajaran', icon: CalendarClock, view: 'timetable' as ViewType, bg: 'from-amber-500 to-orange-500' },
                    { label: 'AI Assistant', icon: Bot, view: 'ai-assistant' as ViewType, bg: 'from-violet-500 to-purple-600' },
                  ].map(item => (
                    <button
                      key={item.view}
                      onClick={() => { setView(item.view); handleOpenChange(false) }}
                      className="flex items-center gap-2 px-2.5 py-2 rounded-lg text-xs font-medium text-foreground hover:bg-white/10 dark:hover:bg-white/5 transition-colors text-left"
                    >
                      <div className={`w-6 h-6 rounded-md bg-gradient-to-br ${item.bg} flex items-center justify-center shrink-0`}>
                        <item.icon className="w-3 h-3 text-white" />
                      </div>
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ) : loading && allData.users === undefined ? (
            <div className="p-6 text-center">
              <div className="w-8 h-8 rounded-lg gradient-primary animate-pulse mx-auto mb-2" />
              <p className="text-xs text-muted-foreground">Mencari...</p>
            </div>
          ) : flatResults.length === 0 ? (
            <div className="p-8 text-center">
              <Search className="w-8 h-8 mx-auto text-muted-foreground/40 mb-2" />
              <p className="text-sm font-medium text-muted-foreground">Tidak ditemukan</p>
              <p className="text-xs text-muted-foreground/60 mt-1">
                Tidak ada hasil untuk &quot;{query}&quot;
              </p>
            </div>
          ) : (
            /* Categorized Results */
            <div className="py-2">
              {Object.entries(groupedResults).map(([type, items]) => {
                const config = TYPE_CONFIG[type as SearchType]
                const Icon = config.icon

                return (
                  <div key={type}>
                    {/* Section Header */}
                    <div className="flex items-center gap-2 px-4 py-1.5">
                      <Icon className="w-3 h-3 text-muted-foreground" />
                      <span className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">
                        {config.label}
                      </span>
                      <Badge
                        variant="outline"
                        className="text-[9px] px-1 py-0 h-3.5 border-0 bg-muted/50 text-muted-foreground"
                      >
                        {items.length}
                      </Badge>
                    </div>

                    {/* Items */}
                    {items.map(item => {
                      const globalIdx = flatResults.indexOf(item)
                      const isActive = globalIdx === activeIndex

                      return (
                        <button
                          key={item.id}
                          onClick={() => handleResultClick(item)}
                          onMouseEnter={() => setActiveIndex(globalIdx)}
                          className={`
                            w-full flex items-center gap-3 px-4 py-2.5 text-left
                            transition-colors duration-100
                            ${isActive ? 'bg-white/10 dark:bg-white/5' : 'hover:bg-white/5 dark:hover:bg-white/[0.02]'}
                          `}
                        >
                          <div className={`w-8 h-8 rounded-lg ${config.iconBg} flex items-center justify-center shrink-0 shadow-sm`}>
                            <Icon className="w-3.5 h-3.5 text-white" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-foreground truncate">{item.title}</p>
                            <p className="text-xs text-muted-foreground truncate">{item.subtitle}</p>
                          </div>
                          <Badge
                            variant="outline"
                            className={`text-[9px] px-1.5 py-0 h-4 border-0 shrink-0 ${config.badgeLight} ${config.badgeDark}`}
                          >
                            {config.label}
                          </Badge>
                        </button>
                      )
                    })}

                    <Separator className="bg-border/30 my-1" />
                  </div>
                )
              })}
            </div>
          )}
        </ScrollArea>

        {/* Footer */}
        <div className="flex items-center justify-between px-4 py-2 border-t border-border/50 text-[10px] text-muted-foreground/60">
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1">
              <kbd className="px-1 py-0.5 bg-muted rounded border border-border/50">↑↓</kbd>
              Navigasi
            </span>
            <span className="flex items-center gap-1">
              <kbd className="px-1 py-0.5 bg-muted rounded border border-border/50">↵</kbd>
              Buka
            </span>
            <span className="flex items-center gap-1">
              <kbd className="px-1 py-0.5 bg-muted rounded border border-border/50">esc</kbd>
              Tutup
            </span>
          </div>
          <span>{flatResults.length > 0 ? `${flatResults.length} hasil` : ''}</span>
        </div>
      </DialogContent>
    </Dialog>
  )
}
