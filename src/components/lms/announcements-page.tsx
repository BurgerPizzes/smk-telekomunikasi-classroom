'use client'

import { useState, useEffect } from 'react'
import { useAuthStore } from '@/stores/auth-store'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Megaphone, Plus, AlertCircle, AlertTriangle, Info, Loader2, Clock, User, Sparkles } from 'lucide-react'
import { useToast } from '@/hooks/use-toast'

export function AnnouncementsPage() {
  const { user } = useAuthStore()
  const { toast } = useToast()
  const [announcements, setAnnouncements] = useState<any[]>([])
  const [classes, setClasses] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [saving, setSaving] = useState(false)
  const [classFilter, setClassFilter] = useState('all')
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

  const getPriorityIcon = (priority: string) => {
    switch (priority) {
      case 'urgent': return <AlertTriangle className="w-5 h-5 text-rose-500" />
      case 'important': return <AlertCircle className="w-5 h-5 text-amber-500" />
      default: return <Info className="w-5 h-5 text-violet-500" />
    }
  }

  const getPriorityBadge = (priority: string) => {
    switch (priority) {
      case 'urgent': return 'bg-rose-100 text-rose-800 border-rose-200 dark:bg-rose-500/20 dark:text-rose-400 dark:border-rose-500/30'
      case 'important': return 'bg-amber-100 text-amber-800 border-amber-200 dark:bg-amber-500/20 dark:text-amber-400 dark:border-amber-500/30'
      default: return 'bg-violet-100 text-violet-800 border-violet-200 dark:bg-violet-500/20 dark:text-violet-400 dark:border-violet-500/30'
    }
  }

  const getPriorityLabel = (priority: string) => {
    switch (priority) {
      case 'urgent': return 'Mendesak'
      case 'important': return 'Penting'
      default: return 'Biasa'
    }
  }

  const getPriorityBorder = (priority: string) => {
    switch (priority) {
      case 'urgent': return 'border-l-rose-500'
      case 'important': return 'border-l-amber-500'
      default: return 'border-l-violet-500'
    }
  }

  if (loading) return <div className="flex items-center justify-center h-64"><Loader2 className="w-8 h-8 animate-spin text-violet-500" /></div>

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold bg-gradient-to-r from-violet-600 via-blue-600 to-cyan-600 bg-clip-text text-transparent">Pengumuman</h2>
          <p className="text-sm text-muted-foreground mt-1">Informasi terbaru dari sekolah dan kelas</p>
        </div>
        {(user?.role === 'admin' || user?.role === 'guru') && (
          <Button onClick={() => setDialogOpen(true)} className="gradient-primary text-white btn-press hover:opacity-90">
            <Plus className="w-4 h-4 mr-2" /> Buat Pengumuman
          </Button>
        )}
      </div>

      <Select value={classFilter} onValueChange={setClassFilter}>
        <SelectTrigger className="w-full sm:w-56 glass-card border-white/10"><SelectValue placeholder="Filter Kelas" /></SelectTrigger>
        <SelectContent>
          <SelectItem value="all">Semua</SelectItem>
          <SelectItem value="general">Umum (Semua Kelas)</SelectItem>
          {classes.map((c: any) => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}
        </SelectContent>
      </Select>

      {filtered.length === 0 ? (
        <Card className="glass-card"><CardContent className="py-16 text-center">
          <div className="w-16 h-16 mx-auto mb-4 rounded-2xl gradient-primary flex items-center justify-center animate-float">
            <Megaphone className="w-8 h-8 text-white" />
          </div>
          <p className="text-muted-foreground">Belum ada pengumuman</p>
        </CardContent></Card>
      ) : (
        <div className="space-y-4">
          {filtered.map((a: any, i: number) => (
            <Card key={a.id} className={`glass-card hover-lift border-l-4 ${getPriorityBorder(a.priority)} animate-slide-up stagger-${Math.min(i + 1, 8)}`}>
              <CardContent className="p-5">
                <div className="flex items-start gap-4">
                  <div className="shrink-0 mt-0.5">{getPriorityIcon(a.priority)}</div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-semibold">{a.title}</h3>
                      <Badge className={getPriorityBadge(a.priority)}>{getPriorityLabel(a.priority)}</Badge>
                    </div>
                    <p className="text-sm text-muted-foreground mt-2 whitespace-pre-wrap">{a.content}</p>
                    <div className="flex items-center gap-4 mt-4 text-xs text-muted-foreground">
                      <div className="flex items-center gap-1">
                        <User className="w-3 h-3" /> {a.author?.name}
                      </div>
                      <div className="flex items-center gap-1">
                        <Clock className="w-3 h-3" /> {new Date(a.createdAt).toLocaleString('id-ID')}
                      </div>
                      {a.class && <Badge variant="outline" className="text-xs">{a.class.name}</Badge>}
                      {!a.classId && <Badge variant="outline" className="text-xs border-violet-200 dark:border-violet-500/30">Umum</Badge>}
                    </div>
                  </div>
                  {(user?.role === 'admin' || a.authorId === user?.id) && (
                    <Button variant="ghost" size="sm" className="text-rose-400 hover:text-rose-600 shrink-0 btn-press" onClick={() => handleDelete(a.id)}>
                      Hapus
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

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
          <div className="space-y-4 py-2">
            <div className="space-y-2"><Label>Judul</Label><Input value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} placeholder="Judul pengumuman" className="bg-white/50 dark:bg-white/5 focus:border-violet-500" /></div>
            <div className="space-y-2"><Label>Konten</Label><Textarea value={form.content} onChange={e => setForm({ ...form, content: e.target.value })} placeholder="Isi pengumuman..." rows={5} className="bg-white/50 dark:bg-white/5 focus:border-violet-500" /></div>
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
                  <SelectTrigger className="bg-white/50 dark:bg-white/5"><SelectValue placeholder="Semua Kelas" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">Semua Kelas</SelectItem>
                    {classes.map((c: any) => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)} className="btn-press">Batal</Button>
            <Button onClick={handleSave} disabled={saving || !form.title || !form.content} className="gradient-primary text-white btn-press hover:opacity-90">{saving && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}Publikasikan</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
