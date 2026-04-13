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
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { School, Plus, Pencil, Trash2, Copy, Users, BookOpen, ClipboardList, Loader2, LogIn, Search } from 'lucide-react'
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
      case 'PPLG': return 'from-emerald-500 to-teal-500'
      case 'Normatif': return 'from-amber-500 to-orange-500'
      case 'Adaptif': return 'from-sky-500 to-cyan-500'
      default: return 'from-gray-500 to-gray-600'
    }
  }

  const getSubjectBadge = (type: string) => {
    switch (type) {
      case 'PPLG': return 'bg-emerald-100 text-emerald-800'
      case 'Normatif': return 'bg-amber-100 text-amber-800'
      case 'Adaptif': return 'bg-sky-100 text-sky-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  if (loading) {
    return <div className="flex items-center justify-center h-64"><Loader2 className="w-8 h-8 animate-spin text-emerald-500" /></div>
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Kelola Kelas</h2>
          <p className="text-sm text-gray-500 mt-1">{user?.role === 'siswa' ? 'Kelas yang Anda ikuti' : 'Kelola kelas pembelajaran'}</p>
        </div>
        <div className="flex gap-2">
          {user?.role === 'siswa' && (
            <Button variant="outline" onClick={() => setJoinDialogOpen(true)}>
              <LogIn className="w-4 h-4 mr-2" /> Gabung Kelas
            </Button>
          )}
          {(user?.role === 'admin' || user?.role === 'guru') && (
            <Button onClick={() => setDialogOpen(true)} className="bg-emerald-600 hover:bg-emerald-700">
              <Plus className="w-4 h-4 mr-2" /> Buat Kelas
            </Button>
          )}
        </div>
      </div>

      {/* Filter */}
      <div className="flex gap-2 flex-wrap">
        {['all', 'PPLG', 'Normatif', 'Adaptif'].map((type) => (
          <Button
            key={type}
            variant={subjectFilter === type ? 'default' : 'outline'}
            size="sm"
            onClick={() => setSubjectFilter(type)}
            className={subjectFilter === type ? 'bg-emerald-600 hover:bg-emerald-700' : ''}
          >
            {type === 'all' ? 'Semua' : type}
          </Button>
        ))}
      </div>

      {/* Classes Grid */}
      {filteredClasses.length === 0 ? (
        <Card>
          <CardContent className="py-16 text-center">
            <School className="w-12 h-12 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500">Belum ada kelas</p>
            {user?.role === 'siswa' && (
              <Button variant="outline" className="mt-4" onClick={() => setJoinDialogOpen(true)}>
                Gabung ke Kelas
              </Button>
            )}
          </CardContent>
        </Card>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredClasses.map((c: any) => (
            <Card key={c.id} className="hover:shadow-lg transition-all cursor-pointer group overflow-hidden" onClick={() => setSelectedClassId(c.id)}>
              {/* Color bar */}
              <div className={`h-2 bg-gradient-to-r ${getSubjectColor(c.subjectType)}`} />
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle className="text-lg group-hover:text-emerald-700 transition-colors">{c.name}</CardTitle>
                    <CardDescription className="mt-1">{c.description || 'Tidak ada deskripsi'}</CardDescription>
                  </div>
                  {(user?.role === 'admin' || c.teacherId === user?.id) && (
                    <div className="flex gap-1" onClick={(e) => e.stopPropagation()}>
                      <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => { setSelectedClass(c); setDeleteDialogOpen(true) }}>
                        <Trash2 className="w-3 h-3 text-red-500" />
                      </Button>
                    </div>
                  )}
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <Badge className={getSubjectBadge(c.subjectType)}>{c.subjectType}</Badge>
                    <button onClick={(e) => { e.stopPropagation(); copyJoinCode(c.joinCode) }} className="flex items-center gap-1 text-xs text-gray-400 hover:text-emerald-600 transition-colors">
                      <Copy className="w-3 h-3" /> {c.joinCode}
                    </button>
                  </div>
                  <div className="flex items-center gap-4 text-sm text-gray-500">
                    <div className="flex items-center gap-1">
                      <Users className="w-3.5 h-3.5" /> {c._count?.members || c.members?.length || 0}
                    </div>
                    <div className="flex items-center gap-1">
                      <BookOpen className="w-3.5 h-3.5" /> {c._count?.materials || 0}
                    </div>
                    <div className="flex items-center gap-1">
                      <ClipboardList className="w-3.5 h-3.5" /> {c._count?.assignments || 0}
                    </div>
                  </div>
                  {c.teacher && (
                    <div className="flex items-center gap-2 pt-2 border-t">
                      <Avatar className="w-6 h-6">
                        <AvatarFallback className="text-[10px] bg-emerald-100 text-emerald-700">{c.teacher.name?.charAt(0)}</AvatarFallback>
                      </Avatar>
                      <span className="text-xs text-gray-500">{c.teacher.name}</span>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Create Class Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Buat Kelas Baru</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label>Nama Kelas</Label>
              <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Contoh: X PPLG 1" />
            </div>
            <div className="space-y-2">
              <Label>Deskripsi</Label>
              <Input value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Deskripsi kelas (opsional)" />
            </div>
            <div className="space-y-2">
              <Label>Jenis Mata Pelajaran</Label>
              <Select value={form.subjectType} onValueChange={(v) => setForm({ ...form, subjectType: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="PPLG">PPLG</SelectItem>
                  <SelectItem value="Normatif">Normatif</SelectItem>
                  <SelectItem value="Adaptif">Adaptif</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label>Tahun Ajaran</Label>
                <Input value={form.academicYear} onChange={(e) => setForm({ ...form, academicYear: e.target.value })} placeholder="2024/2025" />
              </div>
              <div className="space-y-2">
                <Label>Semester</Label>
                <Select value={form.semester} onValueChange={(v) => setForm({ ...form, semester: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="1">Semester 1</SelectItem>
                    <SelectItem value="2">Semester 2</SelectItem>
                    <SelectItem value="3">Semester 3</SelectItem>
                    <SelectItem value="4">Semester 4</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            {user?.role === 'admin' && (
              <div className="space-y-2">
                <Label>Guru Pengampu</Label>
                <Select value={form.teacherId} onValueChange={(v) => setForm({ ...form, teacherId: v })}>
                  <SelectTrigger><SelectValue placeholder="Pilih Guru" /></SelectTrigger>
                  <SelectContent>
                    {gurus.map((g: any) => (
                      <SelectItem key={g.id} value={g.id}>{g.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>Batal</Button>
            <Button onClick={handleSave} disabled={saving || !form.name} className="bg-emerald-600 hover:bg-emerald-700">
              {saving && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              Buat Kelas
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Join Class Dialog */}
      <Dialog open={joinDialogOpen} onOpenChange={setJoinDialogOpen}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>Gabung Kelas</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label>Kode Kelas</Label>
              <Input
                value={joinCode}
                onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
                placeholder="Masukkan 6 karakter kode kelas"
                maxLength={6}
                className="text-center text-lg tracking-widest font-mono"
              />
              <p className="text-xs text-gray-500">Minta kode kelas dari guru Anda</p>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setJoinDialogOpen(false)}>Batal</Button>
            <Button onClick={handleJoin} disabled={saving || !joinCode.trim()} className="bg-emerald-600 hover:bg-emerald-700">
              {saving && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              Gabung
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Dialog */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Hapus Kelas</AlertDialogTitle>
            <AlertDialogDescription>
              Apakah Anda yakin ingin menghapus kelas <strong>{selectedClass?.name}</strong>? Semua materi, tugas, dan data terkait akan ikut terhapus.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Batal</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-red-600 hover:bg-red-700">Hapus</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
