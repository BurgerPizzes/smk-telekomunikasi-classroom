'use client'

import { useState, useEffect, useMemo } from 'react'
import { useAuthStore } from '@/stores/auth-store'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import {
  MessageSquare, Plus, Reply, Loader2, Send, Sparkles,
  Hash, Clock, Flame, MessagesSquare,
} from 'lucide-react'
import { useToast } from '@/hooks/use-toast'

export function DiscussionsPage() {
  const { user } = useAuthStore()
  const { toast } = useToast()
  const [discussions, setDiscussions] = useState<any[]>([])
  const [classes, setClasses] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [saving, setSaving] = useState(false)
  const [classFilter, setClassFilter] = useState('all')
  const [replyingTo, setReplyingTo] = useState<string | null>(null)
  const [replyContent, setReplyContent] = useState('')
  const [form, setForm] = useState({ title: '', content: '', classId: '' })

  useEffect(() => { loadData() }, [user])

  const loadData = async () => {
    try {
      const [dRes, cRes] = await Promise.all([
        fetch('/api/discussions?parentId=null'),
        fetch(user?.role === 'admin' ? '/api/classes' : `/api/classes?userId=${user?.id}`),
      ])
      if (dRes.ok) setDiscussions(await dRes.json())
      if (cRes.ok) setClasses(await cRes.json())
    } catch (e) { console.error(e) }
    finally { setLoading(false) }
  }

  const filtered = discussions.filter(d => classFilter === 'all' || d.classId === classFilter)

  // Compute stats
  const stats = useMemo(() => {
    const totalDiscussions = filtered.length
    const totalReplies = filtered.reduce((sum, d) => sum + countReplies(d), 0)
    const activeDiscussions = filtered.filter(d => {
      const oneDayAgo = new Date()
      oneDayAgo.setDate(oneDayAgo.getDate() - 1)
      return new Date(d.createdAt) > oneDayAgo || d.replies?.some((r: any) => new Date(r.createdAt) > oneDayAgo)
    }).length
    return { totalDiscussions, totalReplies, activeDiscussions }
  }, [filtered])

  const countReplies = (d: any): number => {
    if (!d.replies?.length) return 0
    return d.replies.length + d.replies.reduce((sum: number, r: any) => sum + countReplies(r), 0)
  }

  const getReplyCount = (d: any): number => countReplies(d)

  const handleSave = async () => {
    setSaving(true)
    try {
      const res = await fetch('/api/discussions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, authorId: user?.id, title: form.title || null }),
      })
      if (res.ok) {
        toast({ title: 'Berhasil', description: 'Diskusi berhasil dibuat' })
        loadData()
        setDialogOpen(false)
        setForm({ title: '', content: '', classId: '' })
      } else {
        const data = await res.json()
        toast({ title: 'Gagal', description: data.error, variant: 'destructive' })
      }
    } catch (e) {
      toast({ title: 'Error', description: 'Terjadi kesalahan', variant: 'destructive' })
    } finally { setSaving(false) }
  }

  const handleReply = async (parentId: string) => {
    if (!replyContent.trim()) return
    setSaving(true)
    try {
      const parent = discussions.find(d => d.id === parentId)
      const res = await fetch('/api/discussions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: replyContent, classId: parent?.classId, authorId: user?.id, parentId }),
      })
      if (res.ok) {
        toast({ title: 'Berhasil', description: 'Balasan terkirim' })
        setReplyingTo(null)
        setReplyContent('')
        loadData()
      }
    } catch (e) {
      toast({ title: 'Error', description: 'Terjadi kesalahan', variant: 'destructive' })
    } finally { setSaving(false) }
  }

  const handleDelete = async (id: string) => {
    try {
      const res = await fetch(`/api/discussions?id=${id}`, { method: 'DELETE' })
      if (res.ok) { toast({ title: 'Berhasil', description: 'Diskusi dihapus' }); loadData() }
    } catch (e) {
      toast({ title: 'Error', description: 'Gagal menghapus', variant: 'destructive' })
    }
  }

  const getRoleBadge = (role: string) => {
    switch (role) {
      case 'admin': return 'bg-rose-100 text-rose-700 dark:bg-rose-500/20 dark:text-rose-400'
      case 'guru': return 'bg-violet-100 text-violet-700 dark:bg-violet-500/20 dark:text-violet-400'
      default: return 'bg-cyan-100 text-cyan-700 dark:bg-cyan-500/20 dark:text-cyan-400'
    }
  }

  const renderDiscussion = (d: any, depth = 0) => {
    const isParent = depth === 0

    return (
      <div
        key={d.id}
        className={`
          ${isParent
            ? 'border-l-4 border-l-violet-500'
            : 'ml-4 sm:ml-6 border-l-2 border-violet-500/30 pl-3 sm:pl-4'
          }
          animate-fade-in
        `}
      >
        <div
          className={`
            ${isParent
              ? 'p-4 sm:p-5'
              : 'p-3 sm:p-4 rounded-xl bg-violet-50/50 dark:bg-violet-500/5 rounded-tl-none'
            }
            transition-colors
          `}
        >
          <div className="flex items-start gap-3">
            <Avatar className={`shrink-0 ${isParent ? 'w-9 h-9' : 'w-7 h-7'}`}>
              <AvatarFallback
                className={`text-xs ${
                  isParent
                    ? 'bg-gradient-to-br from-violet-500 to-blue-600 text-white'
                    : 'bg-violet-100 text-violet-700 dark:bg-violet-500/20 dark:text-violet-400'
                }`}
              >
                {d.author?.name?.charAt(0)}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className={`text-sm font-medium ${isParent ? 'font-semibold' : ''}`}>
                  {d.author?.name}
                </span>
                <Badge className={`text-[10px] px-1.5 py-0 ${getRoleBadge(d.author?.role)}`}>
                  {d.author?.role === 'guru' ? 'Guru' : d.author?.role === 'admin' ? 'Admin' : 'Siswa'}
                </Badge>
                <span className="text-xs text-muted-foreground">{new Date(d.createdAt).toLocaleString('id-ID')}</span>
              </div>
              {d.title && (
                <h4 className="font-semibold mt-1.5 text-foreground">{d.title}</h4>
              )}
              <p className={`text-sm text-muted-foreground mt-1 whitespace-pre-wrap ${isParent ? '' : 'text-[13px]'}`}>
                {d.content}
              </p>
              <div className="flex items-center gap-2 mt-2">
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-7 text-xs hover:bg-violet-500/10 hover:text-violet-600 dark:hover:text-violet-400"
                  onClick={() => { setReplyingTo(replyingTo === d.id ? null : d.id); setReplyContent('') }}
                >
                  <Reply className="w-3 h-3 mr-1" /> Balas
                </Button>
                {d.authorId === user?.id && (
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-7 text-xs text-rose-500 hover:bg-rose-500/10"
                    onClick={() => handleDelete(d.id)}
                  >
                    Hapus
                  </Button>
                )}
              </div>
              {replyingTo === d.id && (
                <div className="mt-3 flex gap-2">
                  <Input
                    value={replyContent}
                    onChange={e => setReplyContent(e.target.value)}
                    placeholder="Tulis balasan..."
                    className="text-sm glass focus:border-violet-500 focus:ring-violet-500/20"
                    onKeyDown={e => { if (e.key === 'Enter' && replyContent.trim()) handleReply(d.id) }}
                  />
                  <Button
                    size="sm"
                    onClick={() => handleReply(d.id)}
                    disabled={saving || !replyContent.trim()}
                    className="gradient-primary text-white btn-press hover:opacity-90 shrink-0"
                  >
                    <Send className="w-3 h-3" />
                  </Button>
                </div>
              )}
            </div>
          </div>
        </div>
        {d.replies?.map((r: any) => renderDiscussion(r, depth + 1))}
      </div>
    )
  }

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <Loader2 className="w-8 h-8 animate-spin text-violet-500" />
    </div>
  )

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 animate-slide-up">
        <div>
          <h2 className="text-2xl font-bold bg-gradient-to-r from-violet-600 via-blue-600 to-cyan-600 bg-clip-text text-transparent">
            Forum Diskusi
          </h2>
          <p className="text-sm text-muted-foreground mt-1">Diskusikan topik dengan teman sekelas</p>
        </div>
        <Button onClick={() => setDialogOpen(true)} className="gradient-primary text-white btn-press hover:opacity-90">
          <Plus className="w-4 h-4 mr-2" /> Mulai Diskusi
        </Button>
      </div>

      {/* Statistik Diskusi */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {/* Total Diskusi */}
        <div className="gradient-border-wrap animate-slide-up stagger-1 opacity-0" style={{ animationFillMode: 'forwards' }}>
          <div className="gradient-border-inner glass-card rounded-2xl p-5 hover-lift glow-purple-soft transition-all duration-300">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl flex items-center justify-center icon-gradient-purple shadow-lg">
                <MessageSquare className="w-5 h-5 text-white" />
              </div>
              <div className="min-w-0">
                <p className="text-2xl font-bold tabular-nums text-foreground">{stats.totalDiscussions}</p>
                <p className="text-sm text-muted-foreground truncate">Total Diskusi</p>
              </div>
            </div>
          </div>
        </div>

        {/* Balasan Terbaru */}
        <div className="gradient-border-wrap animate-slide-up stagger-2 opacity-0" style={{ animationFillMode: 'forwards' }}>
          <div className="gradient-border-inner glass-card rounded-2xl p-5 hover-lift glow-blue-soft transition-all duration-300">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl flex items-center justify-center icon-gradient-blue shadow-lg">
                <MessagesSquare className="w-5 h-5 text-white" />
              </div>
              <div className="min-w-0">
                <p className="text-2xl font-bold tabular-nums text-foreground">{stats.totalReplies}</p>
                <p className="text-sm text-muted-foreground truncate">Balasan Terbaru</p>
              </div>
            </div>
          </div>
        </div>

        {/* Diskusi Aktif */}
        <div className="gradient-border-wrap animate-slide-up stagger-3 opacity-0" style={{ animationFillMode: 'forwards' }}>
          <div className="gradient-border-inner glass-card rounded-2xl p-5 hover-lift glow-cyan-soft transition-all duration-300">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl flex items-center justify-center icon-gradient-cyan shadow-lg">
                <Flame className="w-5 h-5 text-white" />
              </div>
              <div className="min-w-0">
                <p className="text-2xl font-bold tabular-nums text-foreground">{stats.activeDiscussions}</p>
                <p className="text-sm text-muted-foreground truncate">Diskusi Aktif</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Class Filter */}
      <div className="animate-slide-up stagger-4">
        <Select value={classFilter} onValueChange={setClassFilter}>
          <SelectTrigger className="w-full sm:w-56 glass focus:border-violet-500 focus:ring-violet-500/20">
            <SelectValue placeholder="Filter Kelas" />
          </SelectTrigger>
          <SelectContent className="glass">
            <SelectItem value="all">Semua Kelas</SelectItem>
            {classes.map((c: any) => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>

      {/* Discussion List */}
      {filtered.length === 0 ? (
        <div className="glass-card p-16 text-center animate-fade-in">
          <div className="w-16 h-16 rounded-2xl gradient-primary flex items-center justify-center text-white mx-auto mb-4 animate-float">
            <MessageSquare className="w-8 h-8" />
          </div>
          <p className="text-muted-foreground">Belum ada diskusi</p>
          <p className="text-xs text-muted-foreground mt-1">Mulai diskusi baru untuk berinteraksi dengan teman sekelas</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((d, i) => {
            const replyCount = getReplyCount(d)
            return (
              <div
                key={d.id}
                className={`
                  glass-card-enhanced rounded-2xl overflow-visible
                  hover-lift ring-on-hover
                  animate-slide-up stagger-${Math.min(i + 1, 8)}
                  opacity-0
                `}
                style={{ animationFillMode: 'forwards' }}
              >
                {/* Reply count badge with glow */}
                {replyCount > 0 && (
                  <div className="absolute -top-2 -right-2 z-10">
                    <Badge className="gradient-primary text-white text-[10px] px-2 py-0.5 badge-glow-purple shadow-lg">
                      <Reply className="w-2.5 h-2.5 mr-0.5" />
                      {replyCount}
                    </Badge>
                  </div>
                )}
                <div className="relative">
                  {renderDiscussion(d)}
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Create Discussion Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-lg glass-strong border-white/20">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg gradient-primary flex items-center justify-center text-white">
                <Sparkles className="w-4 h-4" />
              </div>
              <span className="bg-gradient-to-r from-violet-600 to-blue-600 bg-clip-text text-transparent">
                Mulai Diskusi Baru
              </span>
            </DialogTitle>
          </DialogHeader>
          <div className="relative noise-bg rounded-xl p-5 space-y-4">
            <div className="relative z-10 space-y-4">
              <div className="space-y-2">
                <Label>Judul (opsional)</Label>
                <Input
                  value={form.title}
                  onChange={e => setForm({ ...form, title: e.target.value })}
                  placeholder="Topik diskusi"
                  className="glass focus:border-violet-500 focus:ring-violet-500/20"
                />
              </div>
              <div className="space-y-2">
                <Label>Kelas</Label>
                <Select value={form.classId} onValueChange={v => setForm({ ...form, classId: v })}>
                  <SelectTrigger className="glass focus:border-violet-500 focus:ring-violet-500/20">
                    <SelectValue placeholder="Pilih Kelas" />
                  </SelectTrigger>
                  <SelectContent className="glass">
                    {classes.map((c: any) => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Pesan</Label>
                <Textarea
                  value={form.content}
                  onChange={e => setForm({ ...form, content: e.target.value })}
                  placeholder="Tulis pesan diskusi..."
                  rows={5}
                  className="glass focus:border-violet-500 focus:ring-violet-500/20"
                />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)} className="glass hover:bg-white/10">Batal</Button>
            <Button
              onClick={handleSave}
              disabled={saving || !form.content || !form.classId}
              className="gradient-primary text-white btn-press hover:opacity-90"
            >
              {saving && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              Kirim
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
