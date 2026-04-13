'use client'

import { useState, useEffect, useCallback } from 'react'
import { useAuthStore } from '@/stores/auth-store'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import {
  Megaphone, Plus, AlertTriangle, AlertCircle, Info,
  Loader2, Clock, User, Sparkles, TrendingUp, Flame,
} from 'lucide-react'
import { useToast } from '@/hooks/use-toast'

// ── Animated counter hook ──────────────────────────────────────────────
function useAnimatedCounter(target: number, duration = 1000) {
  const [count, setCount] = useState(0)
  const [hasStarted, setHasStarted] = useState(false)

  const start = useCallback(() => {
    if (hasStarted) return
    setHasStarted(true)
    const startTime = performance.now()
    const step = (now: number) => {
      const elapsed = now - startTime
      const progress = Math.min(elapsed / duration, 1)
      const eased = 1 - Math.pow(1 - progress, 3)
      setCount(Math.round(eased * target))
      if (progress < 1) requestAnimationFrame(step)
    }
    requestAnimationFrame(step)
  }, [target, duration, hasStarted])

  return { count, start }
}

// ── Stat Card ──────────────────────────────────────────────────────────
function AnnouncementStatCard({
  icon: Icon,
  label,
  value,
  accent = 'violet',
  staggerIndex = 1,
}: {
  icon: any
  label: string
  value: number
  accent?: 'violet' | 'rose' | 'amber'
  staggerIndex?: number
}) {
  const { count, start } = useAnimatedCounter(value)

  useEffect(() => {
    const timer = setTimeout(start, staggerIndex * 100)
    return () => clearTimeout(timer)
  }, [start, staggerIndex])

  const accentMap: Record<string, { iconBg: string; glow: string }> = {
    violet: {
      iconBg: 'bg-gradient-to-br from-violet-500 to-purple-600',
      glow: 'glow-violet-soft',
    },
    rose: {
      iconBg: 'bg-gradient-to-br from-rose-500 to-red-600',
      glow: 'glow-rose-soft',
    },
    amber: {
      iconBg: 'bg-gradient-to-br from-amber-500 to-orange-500',
      glow: 'glow-amber-soft',
    },
  }

  const a = accentMap[accent] || accentMap.violet

  return (
    <div
      className={`gradient-border-wrap animate-slide-up stagger-${staggerIndex} opacity-0`}
      style={{ animationFillMode: 'forwards' }}
    >
      <div className={`gradient-border-inner glass-card rounded-2xl p-5 hover-lift ${a.glow} transition-all duration-300`}>
        <div className="flex items-center gap-4">
          <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${a.iconBg} shadow-lg`}>
            <Icon className="w-5 h-5 text-white" />
          </div>
          <div className="min-w-0">
            <p className="text-2xl font-bold tabular-nums text-foreground">{count}</p>
            <p className="text-sm text-muted-foreground truncate">{label}</p>
          </div>
        </div>
      </div>
    </div>
  )
}

// ── Priority helpers ───────────────────────────────────────────────────
function PriorityDot({ priority }: { priority: string }) {
  switch (priority) {
    case 'urgent':
      return (
        <span className="relative flex h-3 w-3 shrink-0">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75" />
          <span className="relative inline-flex rounded-full h-3 w-3 bg-red-500" />
        </span>
      )
    case 'important':
      return <span className="inline-flex rounded-full h-3 w-3 bg-amber-500 shrink-0" />
    default:
      return <span className="inline-flex rounded-full h-3 w-3 bg-green-500 shrink-0" />
  }
}

function getPriorityIcon(priority: string) {
  switch (priority) {
    case 'urgent': return <AlertTriangle className="w-5 h-5 text-red-500" />
    case 'important': return <AlertCircle className="w-5 h-5 text-amber-500" />
    default: return <Info className="w-5 h-5 text-violet-500" />
  }
}

function getPriorityBadge(priority: string) {
  switch (priority) {
    case 'urgent': return 'bg-red-100 text-red-800 border-red-200 dark:bg-red-500/20 dark:text-red-400 dark:border-red-500/30'
    case 'important': return 'bg-amber-100 text-amber-800 border-amber-200 dark:bg-amber-500/20 dark:text-amber-400 dark:border-amber-500/30'
    default: return 'bg-violet-100 text-violet-800 border-violet-200 dark:bg-violet-500/20 dark:text-violet-400 dark:border-violet-500/30'
  }
}

function getPriorityLabel(priority: string) {
  switch (priority) {
    case 'urgent': return 'Mendesak'
    case 'important': return 'Penting'
    default: return 'Biasa'
  }
}

function getPriorityBorder(priority: string) {
  switch (priority) {
    case 'urgent': return 'border-l-4 border-l-red-500'
    case 'important': return 'border-l-4 border-l-amber-500'
    default: return 'border-l-4 border-l-green-400'
  }
}

// ═══════════════════════════════════════════════════════════════════════
// MAIN COMPONENT
// ═══════════════════════════════════════════════════════════════════════
export function AnnouncementsPage() {
  const { user } = useAuthStore()
  const { toast } = useToast()
  const [announcements, setAnnouncements] = useState<any[]>([])
  const [classes, setClasses] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [saving, setSaving] = useState(false)
  const [classFilter, setClassFilter] = useState('all')
  const [expandedId, setExpandedId] = useState<string | null>(null)
  const [form, setForm] = useState({ title: '', content: '', classId: '', priority: 'normal' })

  useEffect(() => { loadData() }, [user])

  const loadData = async () => {
    try {
      const [aRes, cRes] = await Promise.all([
        fetch('/api/announcements'),
        fetch(user?.role === 'admin' ? '/api/classes' : `/api/classes?userId=${user?.id}`),
      ])
      if (aRes.ok) setAnnouncements(await aRes.json())
      if (cRes.ok) setClasses(await cRes.json())
    } catch (e) { console.error(e) }
    finally { setLoading(false) }
  }

  const filtered = announcements.filter(a => classFilter === 'all' || a.classId === classFilter)
  const urgentCount = announcements.filter(a => a.priority === 'urgent').length
  const importantCount = announcements.filter(a => a.priority === 'important').length

  const handleSave = async () => {
    setSaving(true)
    try {
      const res = await fetch('/api/announcements', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, authorId: user?.id, classId: form.classId || null }),
      })
      if (res.ok) {
        toast({ title: 'Berhasil', description: 'Pengumuman berhasil dibuat' })
        loadData()
        setDialogOpen(false)
        setForm({ title: '', content: '', classId: '', priority: 'normal' })
      } else {
        const data = await res.json()
        toast({ title: 'Gagal', description: data.error, variant: 'destructive' })
      }
    } catch (e) {
      toast({ title: 'Error', description: 'Terjadi kesalahan', variant: 'destructive' })
    } finally { setSaving(false) }
  }

  const handleDelete = async (id: string) => {
    try {
      const res = await fetch(`/api/announcements?id=${id}`, { method: 'DELETE' })
      if (res.ok) {
        toast({ title: 'Berhasil', description: 'Pengumuman dihapus' })
        loadData()
      }
    } catch (e) {
      toast({ title: 'Error', description: 'Gagal menghapus', variant: 'destructive' })
    }
  }

  const toggleExpand = (id: string) => {
    setExpandedId(prev => prev === id ? null : id)
  }

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <Loader2 className="w-8 h-8 animate-spin text-violet-500" />
    </div>
  )

  return (
    <div className="space-y-6">
      {/* ── Header ──────────────────────────────────────────────────── */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold bg-gradient-to-r from-violet-600 via-blue-600 to-cyan-600 bg-clip-text text-transparent">
            Pengumuman
          </h2>
          <p className="text-sm text-muted-foreground mt-1">Informasi terbaru dari sekolah dan kelas</p>
        </div>
        {(user?.role === 'admin' || user?.role === 'guru') && (
          <Button onClick={() => setDialogOpen(true)} className="gradient-primary text-white btn-press hover:opacity-90">
            <Plus className="w-4 h-4 mr-2" /> Buat Pengumuman
          </Button>
        )}
      </div>

      {/* ── Stats Section ───────────────────────────────────────────── */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <AnnouncementStatCard
          icon={Megaphone}
          label="Total Pengumuman"
          value={announcements.length}
          accent="violet"
          staggerIndex={1}
        />
        <AnnouncementStatCard
          icon={Flame}
          label="Mendesak"
          value={urgentCount}
          accent="rose"
          staggerIndex={2}
        />
        <AnnouncementStatCard
          icon={AlertCircle}
          label="Penting"
          value={importantCount}
          accent="amber"
          staggerIndex={3}
        />
      </div>

      {/* ── Filter ──────────────────────────────────────────────────── */}
      <Select value={classFilter} onValueChange={setClassFilter}>
        <SelectTrigger className="w-full sm:w-56 glass-card border-white/10">
          <SelectValue placeholder="Filter Kelas" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">Semua</SelectItem>
          <SelectItem value="general">Umum (Semua Kelas)</SelectItem>
          {classes.map((c: any) => (
            <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
          ))}
        </SelectContent>
      </Select>

      {/* ── Announcement List ───────────────────────────────────────── */}
      {filtered.length === 0 ? (
        <Card className="glass-card">
          <CardContent className="py-16 text-center">
            <div className="w-16 h-16 mx-auto mb-4 rounded-2xl gradient-primary flex items-center justify-center animate-float">
              <Megaphone className="w-8 h-8 text-white" />
            </div>
            <p className="text-muted-foreground">Belum ada pengumuman</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {filtered.map((a: any, i: number) => {
            const isExpanded = expandedId === a.id
            const isUrgent = a.priority === 'urgent'
            const isImportant = a.priority === 'important'
            const staggerClass = `stagger-${Math.min(i + 1, 8)}`

            return (
              <div
                key={a.id}
                className={`animate-slide-up ${staggerClass} opacity-0`}
                style={{ animationFillMode: 'forwards' }}
              >
                <Card
                  className={`
                    glass-card ring-on-hover hover-lift transition-all duration-300
                    ${getPriorityBorder(a.priority)}
                    ${isUrgent ? 'bg-red-50/50 dark:bg-red-950/20' : ''}
                    ${isImportant && !isUrgent ? 'bg-amber-50/30 dark:bg-amber-950/10' : ''}
                  `}
                >
                  <CardContent className="p-5">
                    <div
                      className="flex items-start gap-4 cursor-pointer"
                      onClick={() => toggleExpand(a.id)}
                    >
                      {/* Priority dot indicator */}
                      <div className="shrink-0 mt-1.5">
                        <PriorityDot priority={a.priority} />
                      </div>

                      {/* Content */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-center gap-2 min-w-0">
                            {getPriorityIcon(a.priority)}
                            <h3 className="font-semibold truncate">{a.title}</h3>
                          </div>
                          <Badge className={`${getPriorityBadge(a.priority)} shrink-0`}>
                            {getPriorityLabel(a.priority)}
                          </Badge>
                        </div>

                        {/* Collapsed / Expanded content */}
                        <p className={`text-sm text-muted-foreground mt-2 whitespace-pre-wrap ${isExpanded ? '' : 'line-clamp-2'}`}>
                          {a.content}
                        </p>

                        <div className="flex flex-wrap items-center gap-3 mt-4 text-xs text-muted-foreground">
                          <div className="flex items-center gap-1">
                            <User className="w-3 h-3" /> {a.author?.name}
                          </div>
                          <div className="flex items-center gap-1">
                            <Clock className="w-3 h-3" /> {new Date(a.createdAt).toLocaleString('id-ID')}
                          </div>
                          {a.class && <Badge variant="outline" className="text-xs">{a.class.name}</Badge>}
                          {!a.classId && (
                            <Badge variant="outline" className="text-xs border-violet-200 dark:border-violet-500/30">
                              Umum
                            </Badge>
                          )}
                        </div>
                      </div>

                      {/* Delete button */}
                      {(user?.role === 'admin' || a.authorId === user?.id) && (
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-rose-400 hover:text-rose-600 shrink-0 btn-press"
                          onClick={(e) => { e.stopPropagation(); handleDelete(a.id) }}
                        >
                          Hapus
                        </Button>
                      )}
                    </div>
                  </CardContent>

                  {/* Expanded detail view with glass-card-enhanced */}
                  {isExpanded && (
                    <div className="glass-card-enhanced rounded-b-xl mx-5 mb-5 p-5 animate-scale-in">
                      <div className="flex items-center gap-2 mb-3">
                        <TrendingUp className="w-4 h-4 text-violet-500" />
                        <span className="text-sm font-medium text-foreground">Detail Pengumuman</span>
                      </div>
                      <div className="text-sm text-muted-foreground whitespace-pre-wrap leading-relaxed">
                        {a.content}
                      </div>
                      <div className="flex flex-wrap items-center gap-3 mt-4 pt-3 border-t border-white/10 dark:border-white/5">
                        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                          <User className="w-3.5 h-3.5" />
                          <span>Diposting oleh <strong className="text-foreground">{a.author?.name}</strong></span>
                        </div>
                        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                          <Clock className="w-3.5 h-3.5" />
                          <span>{new Date(a.createdAt).toLocaleString('id-ID', { dateStyle: 'full', timeStyle: 'short' })}</span>
                        </div>
                      </div>
                    </div>
                  )}
                </Card>
              </div>
            )
          })}
        </div>
      )}

      {/* ── Create Announcement Dialog ──────────────────────────────── */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-lg glass-card border-white/10">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg gradient-primary flex items-center justify-center">
                <Sparkles className="w-4 h-4 text-white" />
              </div>
              Buat Pengumuman
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2 noise-bg relative">
            <div className="relative z-10 space-y-4">
              <div className="space-y-2">
                <Label>Judul</Label>
                <Input
                  value={form.title}
                  onChange={e => setForm({ ...form, title: e.target.value })}
                  placeholder="Judul pengumuman"
                  className="bg-white/50 dark:bg-white/5 focus:border-violet-500"
                />
              </div>
              <div className="space-y-2">
                <Label>Konten</Label>
                <Textarea
                  value={form.content}
                  onChange={e => setForm({ ...form, content: e.target.value })}
                  placeholder="Isi pengumuman..."
                  rows={5}
                  className="bg-white/50 dark:bg-white/5 focus:border-violet-500"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-2">
                  <Label>Prioritas</Label>
                  <Select value={form.priority} onValueChange={v => setForm({ ...form, priority: v })}>
                    <SelectTrigger className="bg-white/50 dark:bg-white/5"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="normal">Biasa</SelectItem>
                      <SelectItem value="important">Penting</SelectItem>
                      <SelectItem value="urgent">Mendesak</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Kelas (opsional)</Label>
                  <Select value={form.classId} onValueChange={v => setForm({ ...form, classId: v })}>
                    <SelectTrigger className="bg-white/50 dark:bg-white/5">
                      <SelectValue placeholder="Semua Kelas" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="">Semua Kelas</SelectItem>
                      {classes.map((c: any) => (
                        <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)} className="btn-press">Batal</Button>
            <Button
              onClick={handleSave}
              disabled={saving || !form.title || !form.content}
              className="gradient-primary text-white btn-press hover:opacity-90"
            >
              {saving && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              Publikasikan
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
