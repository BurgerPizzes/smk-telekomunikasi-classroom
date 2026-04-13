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
import { BookOpen, Plus, Pencil, Trash2, Loader2, FileText, ClipboardList } from 'lucide-react'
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
      case 'PPLG': return 'bg-emerald-100 text-emerald-800'
      case 'Normatif': return 'bg-amber-100 text-amber-800'
      case 'Adaptif': return 'bg-sky-100 text-sky-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  if (loading) return <div className="flex items-center justify-center h-64"><Loader2 className="w-8 h-8 animate-spin text-emerald-500" /></div>

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Mata Pelajaran</h2>
          <p className="text-sm text-gray-500 mt-1">Kelola mata pelajaran berdasarkan jenis</p>
        </div>
        <Button onClick={() => { setSelectedSubject(null); setForm({ name: '', code: '', type: 'PPLG', description: '' }); setDialogOpen(true) }} className="bg-emerald-600 hover:bg-emerald-700">
          <Plus className="w-4 h-4 mr-2" /> Tambah Mapel
        </Button>
      </div>

      <div className="flex gap-2">
        {['all', 'PPLG', 'Normatif', 'Adaptif'].map(t => (
          <Button key={t} variant={typeFilter === t ? 'default' : 'outline'} size="sm" onClick={() => setTypeFilter(t)} className={typeFilter === t ? 'bg-emerald-600' : ''}>
            {t === 'all' ? 'Semua' : t}
          </Button>
        ))}
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-3 gap-3">
        {['PPLG', 'Normatif', 'Adaptif'].map(type => (
          <Card key={type} className="border-l-4" style={{ borderLeftColor: type === 'PPLG' ? '#10b981' : type === 'Normatif' ? '#f59e0b' : '#0ea5e9' }}>
            <CardContent className="p-4">
              <p className="text-2xl font-bold">{subjects.filter(s => s.type === type).length}</p>
              <p className="text-xs text-gray-500">{type}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Kode</TableHead>
                <TableHead>Nama</TableHead>
                <TableHead>Jenis</TableHead>
                <TableHead>Materi</TableHead>
                <TableHead>Tugas</TableHead>
                <TableHead className="text-right">Aksi</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.length === 0 ? (
                <TableRow><TableCell colSpan={6} className="text-center py-8 text-gray-500">Tidak ada data</TableCell></TableRow>
              ) : filtered.map(s => (
                <TableRow key={s.id}>
                  <TableCell><code className="bg-gray-100 px-2 py-0.5 rounded text-sm">{s.code}</code></TableCell>
                  <TableCell className="font-medium">{s.name}</TableCell>
                  <TableCell><Badge className={getTypeBadge(s.type)}>{s.type}</Badge></TableCell>
                  <TableCell>{s._count?.materials || 0}</TableCell>
                  <TableCell>{s._count?.assignments || 0}</TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-1">
                      <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => { setSelectedSubject(s); setForm({ name: s.name, code: s.code, type: s.type, description: s.description || '' }); setDialogOpen(true) }}>
                        <Pencil className="w-3.5 h-3.5" />
                      </Button>
                      <Button variant="ghost" size="icon" className="h-8 w-8 text-red-500" onClick={() => { setSelectedSubject(s); setDeleteDialogOpen(true) }}>
                        <Trash2 className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader><DialogTitle>{selectedSubject ? 'Edit' : 'Tambah'} Mata Pelajaran</DialogTitle></DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2"><Label>Nama</Label><Input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="Nama mata pelajaran" /></div>
            <div className="space-y-2"><Label>Kode</Label><Input value={form.code} onChange={e => setForm({ ...form, code: e.target.value })} placeholder="Contoh: PPLG-101" /></div>
            <div className="space-y-2"><Label>Jenis</Label><Select value={form.type} onValueChange={v => setForm({ ...form, type: v })}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="PPLG">PPLG</SelectItem><SelectItem value="Normatif">Normatif</SelectItem><SelectItem value="Adaptif">Adaptif</SelectItem></SelectContent></Select></div>
            <div className="space-y-2"><Label>Deskripsi</Label><Input value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} placeholder="Deskripsi (opsional)" /></div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>Batal</Button>
            <Button onClick={handleSave} disabled={saving || !form.name || !form.code} className="bg-emerald-600 hover:bg-emerald-700">{saving && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}{selectedSubject ? 'Simpan' : 'Tambah'}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader><AlertDialogTitle>Hapus Mata Pelajaran</AlertDialogTitle><AlertDialogDescription>Yakin ingin menghapus <strong>{selectedSubject?.name}</strong>?</AlertDialogDescription></AlertDialogHeader>
          <AlertDialogFooter><AlertDialogCancel>Batal</AlertDialogCancel><AlertDialogAction onClick={handleDelete} className="bg-red-600">Hapus</AlertDialogAction></AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
