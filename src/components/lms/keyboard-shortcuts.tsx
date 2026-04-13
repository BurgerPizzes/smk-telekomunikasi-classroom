'use client'

import { useState, useEffect } from 'react'
import {
  Dialog,
  DialogContent,
  DialogTitle,
} from '@/components/ui/dialog'
import { Separator } from '@/components/ui/separator'
import {
  Keyboard,
  Search,
  Home,
  Moon,
  ArrowUp,
  CornerDownLeft,
  HelpCircle,
  Bot,
  CalendarDays,
  XCircle,
} from 'lucide-react'
import { useLMSStore } from '@/stores/lms-store'

const shortcutGroups = [
  {
    title: 'Navigasi',
    items: [
      { keys: ['⌘', 'K'], description: 'Buka pencarian global', icon: Search },
      { keys: ['?'], description: 'Buka pintasan keyboard', icon: HelpCircle },
      { keys: ['G', 'D'], description: 'Ke Dashboard', icon: Home },
      { keys: ['G', 'A'], description: 'Ke AI Assistant', icon: Bot },
      { keys: ['G', 'C'], description: 'Ke Kalender', icon: CalendarDays },
    ],
  },
  {
    title: 'Umum',
    items: [
      { keys: ['D'], description: 'Toggle mode gelap/terang', icon: Moon },
      { keys: ['Esc'], description: 'Tutup dialog/modal', icon: XCircle },
    ],
  },
  {
    title: 'Pencarian',
    items: [
      { keys: ['↑', '↓'], description: 'Navigasi hasil', icon: ArrowUp },
      { keys: ['↵'], description: 'Buka hasil', icon: CornerDownLeft },
      { keys: ['Esc'], description: 'Tutup pencarian', icon: XCircle },
    ],
  },
]

export function KeyboardShortcuts() {
  const [open, setOpen] = useState(false)
  const { toggleTheme, setView } = useLMSStore()

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // ? key to open shortcuts
      if (e.key === '?' && !e.metaKey && !e.ctrlKey && !e.altKey) {
        const active = document.activeElement
        if (active?.tagName === 'INPUT' || active?.tagName === 'TEXTAREA') return
        e.preventDefault()
        setOpen(prev => !prev)
      }

      // D key to toggle dark mode
      if (e.key === 'd' && !e.metaKey && !e.ctrlKey && !e.altKey) {
        const active = document.activeElement
        if (active?.tagName === 'INPUT' || active?.tagName === 'TEXTAREA') return
        // Only if no dialog is open
        if (!open) {
          toggleTheme()
        }
      }

      // G then D/A/C shortcuts (vim-style)
      if (e.key === 'g' && !e.metaKey && !e.ctrlKey && !e.altKey) {
        const active = document.activeElement
        if (active?.tagName === 'INPUT' || active?.tagName === 'TEXTAREA') return
        
        const handleNextKey = (nextE: KeyboardEvent) => {
          if (nextE.key === 'd') { setView('dashboard'); setOpen(false) }
          if (nextE.key === 'a') { setView('ai-assistant'); setOpen(false) }
          if (nextE.key === 'c') { setView('calendar'); setOpen(false) }
          window.removeEventListener('keydown', handleNextKey)
        }
        window.addEventListener('keydown', handleNextKey, { once: true })
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [open, toggleTheme, setView])

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="glass-strong rounded-2xl border-white/20 dark:border-white/10 shadow-2xl p-0 gap-0 max-w-[480px] w-[95vw] animate-scale-in">
        <DialogTitle className="sr-only">Pintasan Keyboard</DialogTitle>
        
        {/* Header */}
        <div className="flex items-center gap-3 px-5 py-4 border-b border-border/50">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center shadow-lg">
            <Keyboard className="w-5 h-5 text-white" />
          </div>
          <div>
            <h2 className="text-base font-semibold text-foreground">Pintasan Keyboard</h2>
            <p className="text-xs text-muted-foreground">Gunakan keyboard untuk navigasi lebih cepat</p>
          </div>
        </div>

        {/* Shortcuts List */}
        <div className="px-5 py-4 space-y-5 max-h-[400px] overflow-y-auto">
          {shortcutGroups.map((group, gi) => (
            <div key={gi}>
              <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
                {group.title}
              </h3>
              <div className="space-y-1.5">
                {group.items.map((item, ii) => {
                  const Icon = item.icon
                  return (
                    <div
                      key={ii}
                      className="flex items-center gap-3 py-1.5 px-2 rounded-lg hover:bg-white/5 dark:hover:bg-white/[0.02] transition-colors"
                    >
                      <Icon className="w-4 h-4 text-muted-foreground shrink-0" />
                      <span className="text-sm text-foreground flex-1">{item.description}</span>
                      <div className="flex items-center gap-1">
                        {item.keys.map((key, ki) => (
                          <span key={ki}>
                            <kbd className="inline-flex items-center justify-center min-w-[24px] h-6 px-1.5 text-[11px] font-medium text-muted-foreground bg-muted rounded border border-border/50">
                              {key}
                            </kbd>
                            {ki < item.keys.length - 1 && (
                              <span className="text-muted-foreground/40 mx-0.5 text-xs">+</span>
                            )}
                          </span>
                        ))}
                      </div>
                    </div>
                  )
                })}
              </div>
              {gi < shortcutGroups.length - 1 && (
                <Separator className="bg-border/30 mt-3" />
              )}
            </div>
          ))}
        </div>

        {/* Footer */}
        <div className="px-5 py-3 border-t border-border/50 text-center">
          <p className="text-[10px] text-muted-foreground/50">
            Tekan <kbd className="px-1 py-0.5 text-[10px] bg-muted rounded border border-border/50">?</kbd> kapan saja untuk membuka panel ini
          </p>
        </div>
      </DialogContent>
    </Dialog>
  )
}
