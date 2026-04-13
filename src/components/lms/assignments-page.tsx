'use client'

import { useState, useEffect } from 'react'
import { useAuthStore } from '@/stores/auth-store'
import { useLMSStore } from '@/stores/lms-store'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { ClipboardList, Plus, Clock, Loader2, CheckCircle2, AlertCircle, ArrowRight, BookOpen, Sparkles, Users, Trophy } from 'lucide-react'
import { useToast } from '@/hooks/use-toast'

export function AssignmentsPage() {
  const { user } = useAuthStore()
  const { setSelectedAssignmentId } = useLMSStore()
  const { toast } = useToast()
  const [assignments, setAssignments] = useState<any[]>([])
  const [classes, setClasses] = useState<any[]>([])
  const [subjects, setSubjects] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [saving, setSaving] = useState(false)
  const [classFilter, setClassFilter] = useState('all')
  const [form, setForm] = useState({ title: '', description: '', deadline: '', classId: '', subjectId: '', maxScore: '100' })

  useEffect(() => { loadData() }, [user])

  const loadData = async () => {
    try {
      const [aRes, cRes, sRes] = await Promise.all([
        fetch('/api/assignments'),
        fetch(user?.role === 'admin' ? '/api/classes' : `/api/classes?userId=${user?.id}`),
        fetch('/api/subjects'),
      ])
      if (aRes.ok) setAssignments(await aRes.json())
      if (cRes.ok) setClasses(await cRes.json())
      if (sRes.ok) setSubjects(await sRes.json())
    } catch (e) { console.error(e) }
    finally { setLoading(false) }
  }

  const filtered = assignments.filter(a => classFilter === 'all' || a.classId === classFilter)

  const handleSave = async () => {
    setSaving(true)
    try {
      const res = await fetch('/api/assignments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, creatorId: user?.id, subjectId: form.subjectId || null, maxScore: parseFloat(form.maxScore) }),
      })
      if (res.ok) {
        toast({ title: 'Berhasil', description: 'Tugas berhasil dibuat' })
        loadData()
        setDialogOpen(false)
        setForm({ title: '', description: '', deadline: '', classId: '', subjectId: '', maxScore: '100' })
      } else {
        const data = await res.json()
        toast({ title: 'Gagal', description: data.error, variant: 'destructive' })
      }
    } catch (e) {
      toast({ title: 'Error', description: 'Terjadi kesalahan', variant: 'destructive' })
    } finally { setSaving(false) }
  }

  const getDeadlineStatus = (deadline: string) => {
    const now = new Date()
    const dl = new Date(deadline)
    const diff = dl.getTime() - now.getTime()
    if (diff < 0) return {
      label: 'Sudah deadline',
      color: 'bg-rose-100 text-rose-800 dark:bg-rose-500/20 dark:text-rose-300',
      borderColor: 'border-l-rose-500',
      icon: <AlertCircle className="w-3.5 h-3.5" />,
      gradient: 'bg-gradient-to-r from-rose-500 to-red-500',
    }
    if (diff < 3 * 24 * 60 * 60 * 1000) return {
      label: `${Math.ceil(diff / (24*60*60*1000))} hari lagi`,
      color: 'bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300',
      borderColor: 'border-l-amber-500',
      icon: <Clock className="w-3.5 h-3.5" />,
      gradient: 'bg-gradient-to-r from-amber-500 to-orange-500',
    }
    return {
      label: `${Math.ceil(diff / (24*60*60*1000))} hari lagi`,
      color: 'bg-green-100 text-green-800 dark:bg-green-500/20 dark:text-green-300',
      borderColor: 'border-l-green-500',
      icon: <CheckCircle2 className="w-3.5 h-3.5" />,
      gradient: 'bg-gradient-to-r from-green-500 to-green-600',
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
            Tugas
          </h2>
          <p className="text-sm text-muted-foreground mt-1">
            {user?.role === 'siswa' ? 'Tugas yang perlu dikerjakan' : 'Kelola tugas pembelajaran'}
          </p>
        </div>
        {(user?.role === 'admin' || user?.role === 'guru') && (
          <Button
            onClick={() => setDialogOpen(true)}
            className="gradient-primary text-white btn-press hover:opacity-90"
          >
            <Plus className="w-4 h-4 mr-2" /> Buat Tugas
          </Button>
        )}
      </div>

      {/* Filter */}
      <div className="animate-slide-up stagger-1">
        <Select value={classFilter} onValueChange={setClassFilter}>
          <SelectTrigger className="w-full sm:w-56 glass border-white/20 dark:border-white/10 focus:border-violet-500 focus:ring-violet-500/20">
            <SelectValue placeholder="Filter Kelas" />
          </SelectTrigger>
          <SelectContent className="glass-strong border-white/20 dark:border-white/10">
            <SelectItem value="all">Semua Kelas</SelectItem>
            {classes.map((c: any) => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>

      {/* Content */}
      {filtered.length === 0 ? (
        <div className="glass-card rounded-xl py-16 text-center animate-slide-up stagger-2">
          <div className="flex flex-col items-center gap-3">
            <div className="gradient-primary text-white w-14 h-14 rounded-2xl flex items-center justify-center animate-float">
              <ClipboardList className="w-7 h-7" />
            </div>
            <p className="text-muted-foreground">Belum ada tugas</p>
            <p className="text-xs text-muted-foreground/60">Tugas yang dibuat akan muncul di sini</p>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((a: any, idx: number) => {
            const dl = getDeadlineStatus(a.deadline)
            return (
              <div
                key={a.id}
                className={`glass-card hover-lift rounded-xl border-l-4 ${dl.borderColor} cursor-pointer animate-slide-up stagger-${Math.min((idx % 8) + 1, 8)} transition-all`}
                onClick={() => setSelectedAssignmentId(a.id)}
              >
                <div className="p-5">
                  <div className="flex items-start gap-4">
                    {/* Icon with gradient */}
                    <div className={`${dl.gradient} text-white w-11 h-11 rounded-xl flex items-center justify-center shrink-0`}>
                      <ClipboardList className="w-5 h-5" />
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <h3 className="font-semibold text-foreground truncate">{a.title}</h3>
                          <p className="text-sm text-muted-foreground mt-0.5 line-clamp-1">{a.description}</p>
                        </div>
                        <ArrowRight className="w-4 h-4 text-muted-foreground/50 shrink-0 mt-1 group-hover:translate-x-1 transition-transform" />
                      </div>

                      <div className="flex flex-wrap items-center gap-2 mt-3">
                        {/* Deadline badge */}
                        <Badge className={`${dl.color} border-0 font-medium gap-1`}>
                          {dl.icon} {dl.label}
                        </Badge>

                        {/* Class */}
                        <span className="inline-flex items-center gap-1 text-xs text-muted-foreground bg-white/5 dark:bg-white/5 px-2 py-1 rounded-md">
                          <BookOpen className="w-3 h-3" />
                          {a.class?.name}
                        </span>

                        {/* Subject */}
                        {a.subject && (
                          <Badge variant="outline" className="text-xs border-violet-300 dark:border-violet-600 text-violet-700 dark:text-violet-300">
                            <Sparkles className="w-3 h-3 mr-1" />
                            {a.subject.name}
                          </Badge>
                        )}

                        {/* Max Score */}
                        <span className="inline-flex items-center gap-1 text-xs text-muted-foreground bg-white/5 dark:bg-white/5 px-2 py-1 rounded-md">
                          <Trophy className="w-3 h-3" />
                          {a.maxScore}
                        </span>

                        {/* Submission count (guru/admin only) */}
                        {(user?.role === 'guru' || user?.role === 'admin') && (
                          <span className="inline-flex items-center gap-1 text-xs text-muted-foreground bg-white/5 dark:bg-white/5 px-2 py-1 rounded-md">
                            <Users className="w-3 h-3" />
                            {a._count?.submissions || 0} pengumpulan
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Create Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-lg glass-card border-white/20 dark:border-white/10">
          <DialogHeader>
            <DialogTitle className="bg-gradient-to-r from-violet-600 via-blue-600 to-cyan-600 bg-clip-text text-transparent text-xl">
              Buat Tugas Baru
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2 max-h-[60vh] overflow-y-auto custom-scrollbar">
            <div className="space-y-2">
              <Label className="text-sm font-medium">Judul</Label>
              <Input
                value={form.title}
                onChange={e => setForm({ ...form, title: e.target.value })}
                placeholder="Judul tugas"
                className="glass border-white/20 dark:border-white/10 focus:border-violet-500 focus:ring-violet-500/20 transition-all"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-sm font-medium">Deskripsi</Label>
              <Textarea
                value={form.description}
                onChange={e => setForm({ ...form, description: e.target.value })}
                placeholder="Deskripsi tugas..."
                rows={4}
                className="glass border-white/20 dark:border-white/10 focus:border-violet-500 focus:ring-violet-500/20 transition-all resize-none"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label className="text-sm font-medium">Deadline</Label>
                <Input
                  type="datetime-local"
                  value={form.deadline}
                  onChange={e => setForm({ ...form, deadline: e.target.value })}
                  className="glass border-white/20 dark:border-white/10 focus:border-violet-500 focus:ring-violet-500/20 transition-all"
                />
              </div>
              <div className="space-y-2">
                <Label className="text-sm font-medium">Skor Maks</Label>
                <Input
                  type="number"
                  value={form.maxScore}
                  onChange={e => setForm({ ...form, maxScore: e.target.value })}
                  className="glass border-white/20 dark:border-white/10 focus:border-violet-500 focus:ring-violet-500/20 transition-all"
                />
              </div>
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
              <Label className="text-sm font-medium">Mata Pelajaran</Label>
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
              disabled={saving || !form.title || !form.classId || !form.deadline}
              className="gradient-primary text-white btn-press hover:opacity-90"
            >
              {saving && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              Buat
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
