'use client'

import { useState, useEffect } from 'react'
import { useAuthStore } from '@/stores/auth-store'
import { useLMSStore } from '@/stores/lms-store'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { School, Plus, Trash2, Copy, Users, BookOpen, ClipboardList, Loader2, LogIn, Sparkles } from 'lucide-react'
import { useToast } from '@/hooks/use-toast'

export function ClassesPage() {
  const { user } = useAuthStore()
  const { setSelectedClassId } = useLMSStore()
  const { toast } = useToast()
  const [classes, setClasses] = useState<any[]>([])
  const [gurus, setGurus] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [joinDialogOpen, setJoinDialogOpen] = useState(false)
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [selectedClass, setSelectedClass] = useState<any>(null)
  const [saving, setSaving] = useState(false)
  const [joinCode, setJoinCode] = useState('')
  const [subjectFilter, setSubjectFilter] = useState('all')
  const [form, setForm] = useState({
    name: '', description: '', subjectType: 'PPLG', academicYear: '2024/2025', semester: '1', teacherId: '',
  })

  useEffect(() => {
    loadClasses()
    loadGurus()
  }, [user])

  const loadClasses = async () => {
    try {
      const url = user?.role === 'admin'
        ? '/api/classes'
        : `/api/classes?userId=${user?.id}`
      const res = await fetch(url)
      if (res.ok) setClasses(await res.json())
    } catch (error) {
      console.error(error)
    } finally {
      setLoading(false)
    }
  }

  const loadGurus = async () => {
    try {
      const res = await fetch('/api/users?role=guru')
      if (res.ok) setGurus(await res.json())
    } catch (error) {
      console.error(error)
    }
  }

  const filteredClasses = classes.filter((c: any) => {
    return subjectFilter === 'all' || c.subjectType === subjectFilter
  })

  const handleSave = async () => {
    setSaving(true)
    try {
      const body = { ...form, teacherId: form.teacherId || user?.id }
      const res = await fetch('/api/classes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      })
      if (res.ok) {
        toast({ title: 'Berhasil', description: 'Kelas berhasil dibuat' })
        loadClasses()
        setDialogOpen(false)
        setForm({ name: '', description: '', subjectType: 'PPLG', academicYear: '2024/2025', semester: '1', teacherId: '' })
      } else {
        const data = await res.json()
        toast({ title: 'Gagal', description: data.error, variant: 'destructive' })
      }
    } catch (error) {
      toast({ title: 'Error', description: 'Terjadi kesalahan', variant: 'destructive' })
    } finally {
      setSaving(false)
    }
  }

  const handleJoin = async () => {
    if (!joinCode.trim()) return
    setSaving(true)
    try {
      const res = await fetch('/api/classes/join', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ joinCode: joinCode.toUpperCase(), userId: user?.id }),
      })
      const data = await res.json()
      if (res.ok) {
        toast({ title: 'Berhasil', description: `Berhasil bergabung ke kelas ${data.class?.name}` })
        loadClasses()
        setJoinDialogOpen(false)
        setJoinCode('')
      } else {
        toast({ title: 'Gagal', description: data.error, variant: 'destructive' })
      }
    } catch (error) {
      toast({ title: 'Error', description: 'Terjadi kesalahan', variant: 'destructive' })
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async () => {
    if (!selectedClass) return
    try {
      const res = await fetch(`/api/classes?id=${selectedClass.id}`, { method: 'DELETE' })
      if (res.ok) {
        toast({ title: 'Berhasil', description: 'Kelas berhasil dihapus' })
        loadClasses()
        setDeleteDialogOpen(false)
      }
    } catch (error) {
      toast({ title: 'Error', description: 'Gagal menghapus kelas', variant: 'destructive' })
    }
  }

  const copyJoinCode = (code: string) => {
    navigator.clipboard.writeText(code)
    toast({ title: 'Disalin!', description: `Kode kelas ${code} telah disalin` })
  }

  const getSubjectColor = (type: string) => {
    switch (type) {
      case 'PPLG': return 'from-violet-500 to-blue-600'
      case 'Normatif': return 'from-amber-500 to-orange-500'
      case 'Adaptif': return 'from-cyan-500 to-sky-600'
      default: return 'from-gray-500 to-gray-600'
    }
  }

  const getSubjectBadge = (type: string) => {
    switch (type) {
      case 'PPLG': return 'bg-violet-100 text-violet-800 dark:bg-violet-500/20 dark:text-violet-300 border-0'
      case 'Normatif': return 'bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300 border-0'
      case 'Adaptif': return 'bg-cyan-100 text-cyan-800 dark:bg-cyan-500/20 dark:text-cyan-300 border-0'
      default: return 'bg-gray-100 text-gray-800 border-0'
    }
  }

  const getSubjectIcon = (type: string) => {
    switch (type) {
      case 'PPLG': return '💻'
      case 'Normatif': return '📚'
      case 'Adaptif': return '🔬'
      default: return '📖'
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-violet-500" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 animate-slide-up">
        <div>
          <h2 className="text-2xl font-bold bg-gradient-to-r from-violet-600 via-blue-600 to-cyan-600 bg-clip-text text-transparent">
            Kelola Kelas
          </h2>
          <p className="text-sm text-muted-foreground mt-1">
            {user?.role === 'siswa' ? 'Kelas yang Anda ikuti' : 'Kelola kelas pembelajaran'}
          </p>
        </div>
        <div className="flex gap-2">
          {user?.role === 'siswa' && (
            <Button
              variant="outline"
              onClick={() => setJoinDialogOpen(true)}
              className="glass-card border-0 hover:bg-violet-500/10 hover:text-violet-500 btn-press"
            >
              <LogIn className="w-4 h-4 mr-2" /> Gabung Kelas
            </Button>
          )}
          {(user?.role === 'admin' || user?.role === 'guru') && (
            <Button
              onClick={() => setDialogOpen(true)}
              className="gradient-primary btn-press text-white border-0 shadow-lg hover:shadow-xl hover:shadow-violet-500/20"
            >
              <Plus className="w-4 h-4 mr-2" /> Buat Kelas
            </Button>
          )}
        </div>
      </div>

      {/* Filter */}
      <div className="flex gap-2 flex-wrap animate-slide-up stagger-1">
        {['all', 'PPLG', 'Normatif', 'Adaptif'].map((type) => (
          <Button
            key={type}
            variant={subjectFilter === type ? 'default' : 'outline'}
            size="sm"
            onClick={() => setSubjectFilter(type)}
            className={
              subjectFilter === type
                ? 'gradient-primary btn-press text-white border-0 shadow-md'
                : 'glass-card border-0 hover:bg-violet-500/10 hover:text-violet-500'
            }
          >
            {type === 'all' ? 'Semua' : (
              <span className="flex items-center gap-1.5">
                <span className="text-sm">{getSubjectIcon(type)}</span>
                {type}
              </span>
            )}
          </Button>
        ))}
      </div>

      {/* Classes Grid */}
      {filteredClasses.length === 0 ? (
        <div className="glass-card rounded-xl p-16 text-center animate-slide-up stagger-2">
          <div className="flex flex-col items-center gap-4">
            <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-violet-500/20 to-blue-500/20 flex items-center justify-center animate-float">
              <School className="w-10 h-10 text-violet-400" />
            </div>
            <div>
              <p className="text-lg font-medium text-muted-foreground">Belum ada kelas</p>
              <p className="text-sm text-muted-foreground/70 mt-1">Buat atau gabung ke kelas untuk memulai</p>
            </div>
            {user?.role === 'siswa' && (
              <Button
                variant="outline"
                className="mt-2 glass-card border-0 hover:bg-violet-500/10 hover:text-violet-500 btn-press"
                onClick={() => setJoinDialogOpen(true)}
              >
                <LogIn className="w-4 h-4 mr-2" /> Gabung ke Kelas
              </Button>
            )}
          </div>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredClasses.map((c: any, idx: number) => (
            <div
              key={c.id}
              className={`glass-card hover-lift rounded-xl overflow-hidden cursor-pointer group animate-slide-up`}
              style={{ animationDelay: `${idx * 0.06}s` }}
              onClick={() => setSelectedClassId(c.id)}
            >
              {/* Color bar */}
              <div className={`h-1.5 bg-gradient-to-r ${getSubjectColor(c.subjectType)}`} />

              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div className="flex-1 min-w-0">
                    <CardTitle className="text-lg group-hover:text-violet-500 transition-colors truncate">
                      {c.name}
                    </CardTitle>
                    <CardDescription className="mt-1 line-clamp-2">
                      {c.description || 'Tidak ada deskripsi'}
                    </CardDescription>
                  </div>
                  {(user?.role === 'admin' || c.teacherId === user?.id) && (
                    <div className="flex gap-1 ml-2 shrink-0" onClick={(e) => e.stopPropagation()}>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7 hover:bg-red-500/10 hover:text-red-500 transition-colors"
                        onClick={() => { setSelectedClass(c); setDeleteDialogOpen(true) }}
                      >
                        <Trash2 className="w-3 h-3" />
                      </Button>
                    </div>
                  )}
                </div>
              </CardHeader>

              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <Badge className={getSubjectBadge(c.subjectType)}>{c.subjectType}</Badge>
                    <button
                      onClick={(e) => { e.stopPropagation(); copyJoinCode(c.joinCode) }}
                      className="flex items-center gap-1 text-xs text-muted-foreground hover:text-violet-500 transition-colors group/code"
                    >
                      <Copy className="w-3 h-3 transition-transform group-hover/code:scale-110" />
                      <span className="font-mono">{c.joinCode}</span>
                    </button>
                  </div>

                  <div className="flex items-center gap-4 text-sm text-muted-foreground">
                    <div className="flex items-center gap-1 hover:text-violet-500 transition-colors">
                      <Users className="w-3.5 h-3.5" />
                      <span>{c._count?.members || c.members?.length || 0}</span>
                    </div>
                    <div className="flex items-center gap-1 hover:text-blue-500 transition-colors">
                      <BookOpen className="w-3.5 h-3.5" />
                      <span>{c._count?.materials || 0}</span>
                    </div>
                    <div className="flex items-center gap-1 hover:text-cyan-500 transition-colors">
                      <ClipboardList className="w-3.5 h-3.5" />
                      <span>{c._count?.assignments || 0}</span>
                    </div>
                  </div>

                  {c.teacher && (
                    <div className="flex items-center gap-2 pt-2 border-t border-white/10 dark:border-white/5">
                      <Avatar className="w-6 h-6 ring-1 ring-violet-500/20">
                        <AvatarFallback className="text-[10px] bg-violet-100 text-violet-700 dark:bg-violet-500/30 dark:text-violet-300">
                          {c.teacher.name?.charAt(0)}
                        </AvatarFallback>
                      </Avatar>
                      <span className="text-xs text-muted-foreground truncate">{c.teacher.name}</span>
                    </div>
                  )}
                </div>
              </CardContent>
            </div>
          ))}
        </div>
      )}

      {/* Create Class Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-md glass-card border-white/20 dark:border-white/10 bg-white/80 dark:bg-gray-900/80 backdrop-blur-xl">
          <DialogHeader>
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-500 to-blue-600 flex items-center justify-center shadow-lg shadow-violet-500/20">
                <Sparkles className="w-5 h-5 text-white" />
              </div>
              <DialogTitle className="text-lg font-bold bg-gradient-to-r from-violet-600 via-blue-600 to-cyan-600 bg-clip-text text-transparent">
                Buat Kelas Baru
              </DialogTitle>
            </div>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2 animate-fade-in" style={{ animationDelay: '0.05s' }}>
              <Label className="text-sm font-medium">Nama Kelas</Label>
              <Input
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Contoh: X PPLG 1"
                className="glass border-white/20 dark:border-white/10 focus:ring-2 focus:ring-violet-500/40 focus:border-violet-500/40"
              />
            </div>
            <div className="space-y-2 animate-fade-in" style={{ animationDelay: '0.1s' }}>
              <Label className="text-sm font-medium">Deskripsi</Label>
              <Input
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="Deskripsi kelas (opsional)"
                className="glass border-white/20 dark:border-white/10 focus:ring-2 focus:ring-violet-500/40 focus:border-violet-500/40"
              />
            </div>
            <div className="space-y-2 animate-fade-in" style={{ animationDelay: '0.15s' }}>
              <Label className="text-sm font-medium">Jenis Mata Pelajaran</Label>
              <Select value={form.subjectType} onValueChange={(v) => setForm({ ...form, subjectType: v })}>
                <SelectTrigger className="glass border-white/20 dark:border-white/10 focus:ring-2 focus:ring-violet-500/40">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="glass-card border-0">
                  <SelectItem value="PPLG">💻 PPLG</SelectItem>
                  <SelectItem value="Normatif">📚 Normatif</SelectItem>
                  <SelectItem value="Adaptif">🔬 Adaptif</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2 animate-fade-in" style={{ animationDelay: '0.2s' }}>
                <Label className="text-sm font-medium">Tahun Ajaran</Label>
                <Input
                  value={form.academicYear}
                  onChange={(e) => setForm({ ...form, academicYear: e.target.value })}
                  placeholder="2024/2025"
                  className="glass border-white/20 dark:border-white/10 focus:ring-2 focus:ring-violet-500/40 focus:border-violet-500/40"
                />
              </div>
              <div className="space-y-2 animate-fade-in" style={{ animationDelay: '0.25s' }}>
                <Label className="text-sm font-medium">Semester</Label>
                <Select value={form.semester} onValueChange={(v) => setForm({ ...form, semester: v })}>
                  <SelectTrigger className="glass border-white/20 dark:border-white/10 focus:ring-2 focus:ring-violet-500/40">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="glass-card border-0">
                    <SelectItem value="1">Semester 1</SelectItem>
                    <SelectItem value="2">Semester 2</SelectItem>
                    <SelectItem value="3">Semester 3</SelectItem>
                    <SelectItem value="4">Semester 4</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            {user?.role === 'admin' && (
              <div className="space-y-2 animate-fade-in" style={{ animationDelay: '0.3s' }}>
                <Label className="text-sm font-medium">Guru Pengampu</Label>
                <Select value={form.teacherId} onValueChange={(v) => setForm({ ...form, teacherId: v })}>
                  <SelectTrigger className="glass border-white/20 dark:border-white/10 focus:ring-2 focus:ring-violet-500/40">
                    <SelectValue placeholder="Pilih Guru" />
                  </SelectTrigger>
                  <SelectContent className="glass-card border-0">
                    {gurus.map((g: any) => (
                      <SelectItem key={g.id} value={g.id}>{g.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}
          </div>
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setDialogOpen(false)} className="glass border-white/20 dark:border-white/10">Batal</Button>
            <Button onClick={handleSave} disabled={saving || !form.name} className="gradient-primary btn-press text-white border-0 shadow-lg hover:shadow-xl hover:shadow-violet-500/20">
              {saving && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              Buat Kelas
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Join Class Dialog */}
      <Dialog open={joinDialogOpen} onOpenChange={setJoinDialogOpen}>
        <DialogContent className="sm:max-w-sm glass-card border-white/20 dark:border-white/10 bg-white/80 dark:bg-gray-900/80 backdrop-blur-xl">
          <DialogHeader>
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center shadow-lg shadow-cyan-500/20">
                <LogIn className="w-5 h-5 text-white" />
              </div>
              <DialogTitle className="text-lg font-bold bg-gradient-to-r from-cyan-600 via-blue-600 to-violet-600 bg-clip-text text-transparent">
                Gabung Kelas
              </DialogTitle>
            </div>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2 animate-fade-in" style={{ animationDelay: '0.05s' }}>
              <Label className="text-sm font-medium">Kode Kelas</Label>
              <Input
                value={joinCode}
                onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
                placeholder="Masukkan 6 karakter kode kelas"
                maxLength={6}
                className="text-center text-lg tracking-widest font-mono glass border-white/20 dark:border-white/10 focus:ring-2 focus:ring-cyan-500/40 focus:border-cyan-500/40"
              />
              <p className="text-xs text-muted-foreground">Minta kode kelas dari guru Anda</p>
            </div>
          </div>
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setJoinDialogOpen(false)} className="glass border-white/20 dark:border-white/10">Batal</Button>
            <Button onClick={handleJoin} disabled={saving || !joinCode.trim()} className="gradient-accent btn-press text-white border-0 shadow-lg hover:shadow-xl hover:shadow-cyan-500/20">
              {saving && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              Gabung
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Dialog */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent className="glass-card border-white/20 dark:border-white/10 bg-white/80 dark:bg-gray-900/80 backdrop-blur-xl">
          <AlertDialogHeader>
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-red-500 to-rose-600 flex items-center justify-center shadow-lg shadow-red-500/20">
                <Trash2 className="w-5 h-5 text-white" />
              </div>
              <AlertDialogTitle className="text-lg font-bold">Hapus Kelas</AlertDialogTitle>
            </div>
            <AlertDialogDescription className="text-muted-foreground">
              Apakah Anda yakin ingin menghapus kelas <strong className="text-foreground">{selectedClass?.name}</strong>? Semua materi, tugas, dan data terkait akan ikut terhapus.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="gap-2">
            <AlertDialogCancel className="glass border-white/20 dark:border-white/10">Batal</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-gradient-to-r from-red-500 to-rose-600 btn-press text-white border-0 shadow-lg hover:shadow-xl hover:shadow-red-500/20">Hapus</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
