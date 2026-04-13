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
import { FileText, Plus, Video, File, Type, Loader2, Search, ExternalLink } from 'lucide-react'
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
      case 'video': return <Video className="w-5 h-5 text-red-500" />
      case 'pdf': return <File className="w-5 h-5 text-orange-500" />
      default: return <Type className="w-5 h-5 text-emerald-500" />
    }
  }

  const getTypeBadge = (type: string) => {
    switch (type) {
      case 'video': return 'bg-red-100 text-red-800'
      case 'pdf': return 'bg-orange-100 text-orange-800'
      default: return 'bg-emerald-100 text-emerald-800'
    }
  }

  if (loading) return <div className="flex items-center justify-center h-64"><Loader2 className="w-8 h-8 animate-spin text-emerald-500" /></div>

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Materi Pembelajaran</h2>
          <p className="text-sm text-gray-500 mt-1">Akses materi dari kelas Anda</p>
        </div>
        {(user?.role === 'admin' || user?.role === 'guru') && (
          <Button onClick={() => setDialogOpen(true)} className="bg-emerald-600 hover:bg-emerald-700">
            <Plus className="w-4 h-4 mr-2" /> Tambah Materi
          </Button>
        )}
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <Select value={classFilter} onValueChange={setClassFilter}>
          <SelectTrigger className="w-full sm:w-48"><SelectValue placeholder="Filter Kelas" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Semua Kelas</SelectItem>
            {classes.map((c: any) => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}
          </SelectContent>
        </Select>
        <div className="flex gap-2">
          {['all', 'text', 'pdf', 'video'].map(t => (
            <Button key={t} variant={typeFilter === t ? 'default' : 'outline'} size="sm" onClick={() => setTypeFilter(t)} className={typeFilter === t ? 'bg-emerald-600' : ''}>
              {t === 'all' ? 'Semua' : t === 'text' ? 'Teks' : t === 'pdf' ? 'PDF' : 'Video'}
            </Button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <Card><CardContent className="py-16 text-center"><FileText className="w-12 h-12 text-gray-300 mx-auto mb-4" /><p className="text-gray-500">Belum ada materi</p></CardContent></Card>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((m: any) => (
            <Card key={m.id} className="hover:shadow-md transition-shadow">
              <CardHeader className="pb-3">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-lg bg-gray-50 flex items-center justify-center shrink-0">
                    {getTypeIcon(m.type)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <CardTitle className="text-sm leading-tight">{m.title}</CardTitle>
                    <CardDescription className="text-xs mt-1">{m.uploader?.name} • {new Date(m.createdAt).toLocaleDateString('id-ID')}</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {m.content && (
                    <p className="text-xs text-gray-600 line-clamp-3">{m.content}</p>
                  )}
                  <div className="flex items-center justify-between">
                    <Badge className={getTypeBadge(m.type)}>{m.type === 'text' ? 'Teks' : m.type === 'pdf' ? 'PDF' : 'Video'}</Badge>
                    <span className="text-xs text-gray-400">{m.class?.name}</span>
                  </div>
                  {m.videoUrl && (
                    <Button variant="outline" size="sm" className="w-full" onClick={() => window.open(m.videoUrl, '_blank')}>
                      <ExternalLink className="w-3 h-3 mr-2" /> Tonton Video
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader><DialogTitle>Tambah Materi</DialogTitle></DialogHeader>
          <div className="space-y-4 py-2 max-h-[60vh] overflow-y-auto">
            <div className="space-y-2"><Label>Judul</Label><Input value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} placeholder="Judul materi" /></div>
            <div className="space-y-2"><Label>Kelas</Label><Select value={form.classId} onValueChange={v => setForm({ ...form, classId: v })}><SelectTrigger><SelectValue placeholder="Pilih Kelas" /></SelectTrigger><SelectContent>{classes.map((c: any) => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}</SelectContent></Select></div>
            <div className="space-y-2"><Label>Mata Pelajaran (opsional)</Label><Select value={form.subjectId} onValueChange={v => setForm({ ...form, subjectId: v })}><SelectTrigger><SelectValue placeholder="Pilih Mapel" /></SelectTrigger><SelectContent><SelectItem value="">Tidak ada</SelectItem>{subjects.map((s: any) => <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>)}</SelectContent></Select></div>
            <div className="space-y-2"><Label>Jenis</Label><Select value={form.type} onValueChange={v => setForm({ ...form, type: v })}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="text">Teks</SelectItem><SelectItem value="pdf">PDF</SelectItem><SelectItem value="video">Video</SelectItem></SelectContent></Select></div>
            {form.type === 'text' && <div className="space-y-2"><Label>Konten</Label><Textarea value={form.content} onChange={e => setForm({ ...form, content: e.target.value })} placeholder="Tulis konten materi..." rows={5} /></div>}
            {form.type === 'pdf' && <div className="space-y-2"><Label>URL File PDF</Label><Input value={form.fileUrl} onChange={e => setForm({ ...form, fileUrl: e.target.value })} placeholder="https://..." /></div>}
            {form.type === 'video' && <div className="space-y-2"><Label>URL Video</Label><Input value={form.videoUrl} onChange={e => setForm({ ...form, videoUrl: e.target.value })} placeholder="https://youtube.com/..." /></div>}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>Batal</Button>
            <Button onClick={handleSave} disabled={saving || !form.title || !form.classId} className="bg-emerald-600 hover:bg-emerald-700">{saving && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}Tambah</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
