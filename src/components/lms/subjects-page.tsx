'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog'
import { BookOpen, Plus, Pencil, Trash2, Loader2, FileText, ClipboardList, Sparkles } from 'lucide-react'
import { useToast } from '@/hooks/use-toast'

export function SubjectsPage() {
  const { toast } = useToast()
  const [subjects, setSubjects] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [selectedSubject, setSelectedSubject] = useState<any>(null)
  const [saving, setSaving] = useState(false)
  const [typeFilter, setTypeFilter] = useState('all')
  const [form, setForm] = useState({ name: '', code: '', type: 'PPLG', description: '' })

  useEffect(() => { loadSubjects() }, [])

  const loadSubjects = async () => {
    try {
      const res = await fetch('/api/subjects')
      if (res.ok) setSubjects(await res.json())
    } catch (e) { console.error(e) }
    finally { setLoading(false) }
  }

  const filtered = subjects.filter(s => typeFilter === 'all' || s.type === typeFilter)

  const handleSave = async () => {
    setSaving(true)
    try {
      const url = '/api/subjects'
      const method = selectedSubject ? 'PUT' : 'POST'
      const body = selectedSubject ? { id: selectedSubject.id, ...form } : form
      const res = await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
      if (res.ok) {
        toast({ title: 'Berhasil', description: selectedSubject ? 'Mata pelajaran diperbarui' : 'Mata pelajaran ditambahkan' })
        loadSubjects()
        setDialogOpen(false)
        setForm({ name: '', code: '', type: 'PPLG', description: '' })
        setSelectedSubject(null)
      } else {
        const data = await res.json()
        toast({ title: 'Gagal', description: data.error, variant: 'destructive' })
      }
    } catch (e) {
      toast({ title: 'Error', description: 'Terjadi kesalahan', variant: 'destructive' })
    } finally { setSaving(false) }
  }

  const handleDelete = async () => {
    if (!selectedSubject) return
    try {
      const res = await fetch(`/api/subjects?id=${selectedSubject.id}`, { method: 'DELETE' })
      if (res.ok) { toast({ title: 'Berhasil', description: 'Mata pelajaran dihapus' }); loadSubjects(); setDeleteDialogOpen(false) }
    } catch (e) { toast({ title: 'Error', description: 'Gagal menghapus', variant: 'destructive' }) }
  }

  const getTypeBadge = (type: string) => {
    switch (type) {
      case 'PPLG': return 'bg-violet-100 text-violet-800 dark:bg-violet-500/20 dark:text-violet-300'
      case 'Normatif': return 'bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300'
      case 'Adaptif': return 'bg-cyan-100 text-cyan-800 dark:bg-cyan-500/20 dark:text-cyan-300'
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-500/20 dark:text-gray-300'
    }
  }

  const getTypeGradient = (type: string) => {
    switch (type) {
      case 'PPLG': return 'gradient-primary'
      case 'Normatif': return 'bg-gradient-to-br from-amber-500 to-orange-500'
      case 'Adaptif': return 'gradient-accent'
      default: return 'gradient-primary'
    }
  }

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'PPLG': return <BookOpen className="w-5 h-5" />
      case 'Normatif': return <FileText className="w-5 h-5" />
      case 'Adaptif': return <ClipboardList className="w-5 h-5" />
      default: return <BookOpen className="w-5 h-5" />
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
            Mata Pelajaran
          </h2>
          <p className="text-sm text-muted-foreground mt-1">Kelola mata pelajaran berdasarkan jenis</p>
        </div>
        <Button
          onClick={() => { setSelectedSubject(null); setForm({ name: '', code: '', type: 'PPLG', description: '' }); setDialogOpen(true) }}
          className="gradient-primary text-white btn-press hover:opacity-90"
        >
          <Plus className="w-4 h-4 mr-2" /> Tambah Mapel
        </Button>
      </div>

      {/* Filter Pills */}
      <div className="flex gap-2 animate-slide-up stagger-1">
        {['all', 'PPLG', 'Normatif', 'Adaptif'].map(t => (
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
            {t === 'all' ? 'Semua' : t}
          </Button>
        ))}
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-3 gap-3 sm:gap-4">
        {['PPLG', 'Normatif', 'Adaptif'].map((type, idx) => (
          <div key={type} className={`glass-card hover-lift rounded-xl p-4 animate-slide-up stagger-${idx + 2}`}>
            <div className="flex items-center gap-3">
              <div className={`${getTypeGradient(type)} text-white w-10 h-10 rounded-xl flex items-center justify-center shrink-0`}>
                {getTypeIcon(type)}
              </div>
              <div>
                <p className="text-2xl font-bold">{subjects.filter(s => s.type === type).length}</p>
                <p className="text-xs text-muted-foreground">{type}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Glass Table */}
      <div className="glass-card rounded-xl overflow-hidden animate-slide-up stagger-5">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="border-white/10 dark:border-white/5 hover:bg-transparent">
                <TableHead className="text-muted-foreground font-semibold">Kode</TableHead>
                <TableHead className="text-muted-foreground font-semibold">Nama</TableHead>
                <TableHead className="text-muted-foreground font-semibold">Jenis</TableHead>
                <TableHead className="text-muted-foreground font-semibold">Materi</TableHead>
                <TableHead className="text-muted-foreground font-semibold">Tugas</TableHead>
                <TableHead className="text-muted-foreground font-semibold text-right">Aksi</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-16">
                    <div className="flex flex-col items-center gap-3">
                      <div className="gradient-primary text-white w-14 h-14 rounded-2xl flex items-center justify-center animate-float">
                        <BookOpen className="w-7 h-7" />
                      </div>
                      <p className="text-muted-foreground">Tidak ada data mata pelajaran</p>
                    </div>
                  </TableCell>
                </TableRow>
              ) : filtered.map((s, idx) => (
                <TableRow
                  key={s.id}
                  className={`border-white/5 dark:border-white/5 hover:bg-white/5 dark:hover:bg-white/5 transition-colors animate-slide-up stagger-${Math.min(idx + 1, 8)}`}
                >
                  <TableCell>
                    <code className="bg-violet-100 dark:bg-violet-500/15 text-violet-700 dark:text-violet-300 px-2.5 py-1 rounded-lg text-sm font-mono">
                      {s.code}
                    </code>
                  </TableCell>
                  <TableCell className="font-medium">{s.name}</TableCell>
                  <TableCell>
                    <Badge className={`${getTypeBadge(s.type)} border-0 font-medium`}>
                      {s.type}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <span className="inline-flex items-center gap-1 text-sm text-muted-foreground">
                      <FileText className="w-3.5 h-3.5" />
                      {s._count?.materials || 0}
                    </span>
                  </TableCell>
                  <TableCell>
                    <span className="inline-flex items-center gap-1 text-sm text-muted-foreground">
                      <ClipboardList className="w-3.5 h-3.5" />
                      {s._count?.assignments || 0}
                    </span>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 hover:bg-violet-500/10 hover:text-violet-500 transition-colors"
                        onClick={() => { setSelectedSubject(s); setForm({ name: s.name, code: s.code, type: s.type, description: s.description || '' }); setDialogOpen(true) }}
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 hover:bg-rose-500/10 hover:text-rose-500 transition-colors"
                        onClick={() => { setSelectedSubject(s); setDeleteDialogOpen(true) }}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </div>

      {/* Create/Edit Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-md glass-card border-white/20 dark:border-white/10">
          <DialogHeader>
            <DialogTitle className="bg-gradient-to-r from-violet-600 via-blue-600 to-cyan-600 bg-clip-text text-transparent text-xl">
              {selectedSubject ? 'Edit' : 'Tambah'} Mata Pelajaran
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label className="text-sm font-medium">Nama</Label>
              <Input
                value={form.name}
                onChange={e => setForm({ ...form, name: e.target.value })}
                placeholder="Nama mata pelajaran"
                className="glass border-white/20 dark:border-white/10 focus:border-violet-500 focus:ring-violet-500/20 transition-all"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-sm font-medium">Kode</Label>
              <Input
                value={form.code}
                onChange={e => setForm({ ...form, code: e.target.value })}
                placeholder="Contoh: PPLG-101"
                className="glass border-white/20 dark:border-white/10 focus:border-violet-500 focus:ring-violet-500/20 transition-all"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-sm font-medium">Jenis</Label>
              <Select value={form.type} onValueChange={v => setForm({ ...form, type: v })}>
                <SelectTrigger className="glass border-white/20 dark:border-white/10 focus:border-violet-500 focus:ring-violet-500/20">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="glass-strong border-white/20 dark:border-white/10">
                  <SelectItem value="PPLG">PPLG</SelectItem>
                  <SelectItem value="Normatif">Normatif</SelectItem>
                  <SelectItem value="Adaptif">Adaptif</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label className="text-sm font-medium">Deskripsi</Label>
              <Input
                value={form.description}
                onChange={e => setForm({ ...form, description: e.target.value })}
                placeholder="Deskripsi (opsional)"
                className="glass border-white/20 dark:border-white/10 focus:border-violet-500 focus:ring-violet-500/20 transition-all"
              />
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
              disabled={saving || !form.name || !form.code}
              className="gradient-primary text-white btn-press hover:opacity-90"
            >
              {saving && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              {selectedSubject ? 'Simpan' : 'Tambah'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Dialog */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent className="glass-card border-white/20 dark:border-white/10">
          <AlertDialogHeader>
            <AlertDialogTitle className="bg-gradient-to-r from-rose-500 to-red-500 bg-clip-text text-transparent">
              Hapus Mata Pelajaran
            </AlertDialogTitle>
            <AlertDialogDescription>
              Yakin ingin menghapus <strong>{selectedSubject?.name}</strong>? Tindakan ini tidak dapat dibatalkan.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="glass border-white/20 dark:border-white/10 hover:bg-white/10 dark:hover:bg-white/5">
              Batal
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-gradient-to-r from-rose-500 to-red-500 text-white btn-press hover:opacity-90 border-0"
            >
              Hapus
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
