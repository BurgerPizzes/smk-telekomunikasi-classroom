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
import { FileText, Plus, Video, File, Type, Loader2, Search, ExternalLink, BookOpen, Sparkles } from 'lucide-react'
import { useToast } from '@/hooks/use-toast'

export function MaterialsPage() {
  const { user } = useAuthStore()
  const { toast } = useToast()
  const [materials, setMaterials] = useState<any[]>([])
  const [classes, setClasses] = useState<any[]>([])
  const [subjects, setSubjects] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [saving, setSaving] = useState(false)
  const [classFilter, setClassFilter] = useState('all')
  const [typeFilter, setTypeFilter] = useState('all')
  const [form, setForm] = useState({ title: '', content: '', fileUrl: '', videoUrl: '', type: 'text', classId: '', subjectId: '' })

  useEffect(() => { loadData() }, [user])

  const loadData = async () => {
    try {
      const [mRes, cRes, sRes] = await Promise.all([
        fetch('/api/materials'),
        fetch(user?.role === 'admin' ? '/api/classes' : `/api/classes?userId=${user?.id}`),
        fetch('/api/subjects'),
      ])
      if (mRes.ok) setMaterials(await mRes.json())
      if (cRes.ok) setClasses(await cRes.json())
      if (sRes.ok) setSubjects(await sRes.json())
    } catch (e) { console.error(e) }
    finally { setLoading(false) }
  }

  const filtered = materials.filter(m => {
    const matchClass = classFilter === 'all' || m.classId === classFilter
    const matchType = typeFilter === 'all' || m.type === typeFilter
    return matchClass && matchType
  })

  const handleSave = async () => {
    setSaving(true)
    try {
      const res = await fetch('/api/materials', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, uploaderId: user?.id, subjectId: form.subjectId || null }),
      })
      if (res.ok) {
        toast({ title: 'Berhasil', description: 'Materi berhasil ditambahkan' })
        loadData()
        setDialogOpen(false)
        setForm({ title: '', content: '', fileUrl: '', videoUrl: '', type: 'text', classId: '', subjectId: '' })
      } else {
        const data = await res.json()
        toast({ title: 'Gagal', description: data.error, variant: 'destructive' })
      }
    } catch (e) {
      toast({ title: 'Error', description: 'Terjadi kesalahan', variant: 'destructive' })
    } finally { setSaving(false) }
  }

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'video': return <Video className="w-5 h-5" />
      case 'pdf': return <File className="w-5 h-5" />
      default: return <Type className="w-5 h-5" />
    }
  }

  const getTypeGradient = (type: string) => {
    switch (type) {
      case 'video': return 'bg-gradient-to-br from-rose-500 to-pink-500'
      case 'pdf': return 'bg-gradient-to-br from-amber-500 to-orange-500'
      default: return 'gradient-primary'
    }
  }

  const getTypeBadge = (type: string) => {
    switch (type) {
      case 'video': return 'bg-rose-100 text-rose-800 dark:bg-rose-500/20 dark:text-rose-300'
      case 'pdf': return 'bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300'
      default: return 'bg-violet-100 text-violet-800 dark:bg-violet-500/20 dark:text-violet-300'
    }
  }

  const getTypeLabel = (type: string) => {
    switch (type) {
      case 'text': return 'Teks'
      case 'pdf': return 'PDF'
      case 'video': return 'Video'
      default: return type
    }
  }

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <Loader2 className="w-8 h-8 animate-spin text-violet-500" />
    </div>
  )

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 animate-slide-up">
        <div>
          <h2 className="text-2xl font-bold bg-gradient-to-r from-violet-600 via-blue-600 to-cyan-600 bg-clip-text text-transparent">
            Materi Pembelajaran
          </h2>
          <p className="text-sm text-muted-foreground mt-1">Akses materi dari kelas Anda</p>
        </div>
        {(user?.role === 'admin' || user?.role === 'guru') && (
          <Button
            onClick={() => setDialogOpen(true)}
            className="gradient-primary text-white btn-press hover:opacity-90"
          >
            <Plus className="w-4 h-4 mr-2" /> Tambah Materi
          </Button>
        )}
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 animate-slide-up stagger-1">
        <Select value={classFilter} onValueChange={setClassFilter}>
          <SelectTrigger className="w-full sm:w-52 glass border-white/20 dark:border-white/10 focus:border-violet-500 focus:ring-violet-500/20">
            <SelectValue placeholder="Filter Kelas" />
          </SelectTrigger>
          <SelectContent className="glass-strong border-white/20 dark:border-white/10">
            <SelectItem value="all">Semua Kelas</SelectItem>
            {classes.map((c: any) => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}
          </SelectContent>
        </Select>
        <div className="flex gap-2 flex-wrap">
          {['all', 'text', 'pdf', 'video'].map(t => (
            <Button
              key={t}
              variant={typeFilter === t ? 'default' : 'outline'}
              size="sm"
              onClick={() => setTypeFilter(t)}
              className={typeFilter === t
                ? 'gradient-primary text-white btn-press border-0'
                : 'glass-card border-white/20 dark:border-white/10 hover:bg-white/10 dark:hover:bg-white/5'
              }
            >
              {t === 'all' ? 'Semua' : getTypeLabel(t)}
            </Button>
          ))}
        </div>
      </div>

      {/* Content */}
      {filtered.length === 0 ? (
        <div className="glass-card rounded-xl py-16 text-center animate-slide-up stagger-2">
          <div className="flex flex-col items-center gap-3">
            <div className="gradient-primary text-white w-14 h-14 rounded-2xl flex items-center justify-center animate-float">
              <FileText className="w-7 h-7" />
            </div>
            <p className="text-muted-foreground">Belum ada materi</p>
            <p className="text-xs text-muted-foreground/60">Materi yang ditambahkan akan muncul di sini</p>
          </div>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((m: any, idx: number) => (
            <div
              key={m.id}
              className={`glass-card hover-lift rounded-xl overflow-hidden animate-slide-up stagger-${Math.min((idx % 8) + 1, 8)}`}
            >
              <div className="p-5">
                <div className="flex items-start gap-3">
                  <div className={`${getTypeGradient(m.type)} text-white w-10 h-10 rounded-xl flex items-center justify-center shrink-0`}>
                    {getTypeIcon(m.type)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-sm font-semibold leading-tight truncate">{m.title}</h3>
                    <p className="text-xs text-muted-foreground mt-1">
                      {m.uploader?.name} • {new Date(m.createdAt).toLocaleDateString('id-ID')}
                    </p>
                  </div>
                </div>

                <div className="mt-4 space-y-3">
                  {m.content && (
                    <p className="text-xs text-muted-foreground line-clamp-3">{m.content}</p>
                  )}
                  <div className="flex items-center justify-between">
                    <Badge className={`${getTypeBadge(m.type)} border-0 font-medium`}>
                      {getTypeLabel(m.type)}
                    </Badge>
                    <span className="text-xs text-muted-foreground/70 flex items-center gap-1">
                      <BookOpen className="w-3 h-3" />
                      {m.class?.name}
                    </span>
                  </div>
                  {m.videoUrl && (
                    <Button
                      variant="outline"
                      size="sm"
                      className="w-full glass border-white/20 dark:border-white/10 hover:bg-white/10 dark:hover:bg-white/5 text-violet-600 dark:text-violet-400"
                      onClick={() => window.open(m.videoUrl, '_blank')}
                    >
                      <ExternalLink className="w-3 h-3 mr-2" /> Tonton Video
                    </Button>
                  )}
                  {m.subject && (
                    <div className="flex items-center gap-1.5">
                      <Sparkles className="w-3 h-3 text-cyan-500" />
                      <span className="text-xs text-muted-foreground">{m.subject.name}</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-lg glass-card border-white/20 dark:border-white/10">
          <DialogHeader>
            <DialogTitle className="bg-gradient-to-r from-violet-600 via-blue-600 to-cyan-600 bg-clip-text text-transparent text-xl">
              Tambah Materi
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2 max-h-[60vh] overflow-y-auto custom-scrollbar">
            <div className="space-y-2">
              <Label className="text-sm font-medium">Judul</Label>
              <Input
                value={form.title}
                onChange={e => setForm({ ...form, title: e.target.value })}
                placeholder="Judul materi"
                className="glass border-white/20 dark:border-white/10 focus:border-violet-500 focus:ring-violet-500/20 transition-all"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-sm font-medium">Kelas</Label>
              <Select value={form.classId} onValueChange={v => setForm({ ...form, classId: v })}>
                <SelectTrigger className="glass border-white/20 dark:border-white/10 focus:border-violet-500 focus:ring-violet-500/20">
                  <SelectValue placeholder="Pilih Kelas" />
                </SelectTrigger>
                <SelectContent className="glass-strong border-white/20 dark:border-white/10">
                  {classes.map((c: any) => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label className="text-sm font-medium">Mata Pelajaran (opsional)</Label>
              <Select value={form.subjectId} onValueChange={v => setForm({ ...form, subjectId: v })}>
                <SelectTrigger className="glass border-white/20 dark:border-white/10 focus:border-violet-500 focus:ring-violet-500/20">
                  <SelectValue placeholder="Pilih Mapel" />
                </SelectTrigger>
                <SelectContent className="glass-strong border-white/20 dark:border-white/10">
                  <SelectItem value="">Tidak ada</SelectItem>
                  {subjects.map((s: any) => <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label className="text-sm font-medium">Jenis</Label>
              <Select value={form.type} onValueChange={v => setForm({ ...form, type: v })}>
                <SelectTrigger className="glass border-white/20 dark:border-white/10 focus:border-violet-500 focus:ring-violet-500/20">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="glass-strong border-white/20 dark:border-white/10">
                  <SelectItem value="text">Teks</SelectItem>
                  <SelectItem value="pdf">PDF</SelectItem>
                  <SelectItem value="video">Video</SelectItem>
                </SelectContent>
              </Select>
            </div>
            {form.type === 'text' && (
              <div className="space-y-2">
                <Label className="text-sm font-medium">Konten</Label>
                <Textarea
                  value={form.content}
                  onChange={e => setForm({ ...form, content: e.target.value })}
                  placeholder="Tulis konten materi..."
                  rows={5}
                  className="glass border-white/20 dark:border-white/10 focus:border-violet-500 focus:ring-violet-500/20 transition-all resize-none"
                />
              </div>
            )}
            {form.type === 'pdf' && (
              <div className="space-y-2">
                <Label className="text-sm font-medium">URL File PDF</Label>
                <Input
                  value={form.fileUrl}
                  onChange={e => setForm({ ...form, fileUrl: e.target.value })}
                  placeholder="https://..."
                  className="glass border-white/20 dark:border-white/10 focus:border-violet-500 focus:ring-violet-500/20 transition-all"
                />
              </div>
            )}
            {form.type === 'video' && (
              <div className="space-y-2">
                <Label className="text-sm font-medium">URL Video</Label>
                <Input
                  value={form.videoUrl}
                  onChange={e => setForm({ ...form, videoUrl: e.target.value })}
                  placeholder="https://youtube.com/..."
                  className="glass border-white/20 dark:border-white/10 focus:border-violet-500 focus:ring-violet-500/20 transition-all"
                />
              </div>
            )}
          </div>
          <DialogFooter className="gap-2">
            <Button
              variant="outline"
              onClick={() => setDialogOpen(false)}
              className="glass border-white/20 dark:border-white/10 hover:bg-white/10 dark:hover:bg-white/5"
            >
              Batal
            </Button>
            <Button
              onClick={handleSave}
              disabled={saving || !form.title || !form.classId}
              className="gradient-primary text-white btn-press hover:opacity-90"
            >
              {saving && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              Tambah
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
