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
import { ClipboardList, Plus, Clock, Loader2, CheckCircle2, AlertCircle, ArrowRight } from 'lucide-react'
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
    if (diff < 0) return { label: 'Sudah deadline', color: 'bg-red-100 text-red-800', icon: <AlertCircle className="w-3.5 h-3.5" /> }
    if (diff < 3 * 24 * 60 * 60 * 1000) return { label: `${Math.ceil(diff / (24*60*60*1000))} hari lagi`, color: 'bg-amber-100 text-amber-800', icon: <Clock className="w-3.5 h-3.5" /> }
    return { label: `${Math.ceil(diff / (24*60*60*1000))} hari lagi`, color: 'bg-green-100 text-green-800', icon: <CheckCircle2 className="w-3.5 h-3.5" /> }
  }

  if (loading) return <div className="flex items-center justify-center h-64"><Loader2 className="w-8 h-8 animate-spin text-emerald-500" /></div>

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Tugas</h2>
          <p className="text-sm text-gray-500 mt-1">{user?.role === 'siswa' ? 'Tugas yang perlu dikerjakan' : 'Kelola tugas pembelajaran'}</p>
        </div>
        {(user?.role === 'admin' || user?.role === 'guru') && (
          <Button onClick={() => setDialogOpen(true)} className="bg-emerald-600 hover:bg-emerald-700">
            <Plus className="w-4 h-4 mr-2" /> Buat Tugas
          </Button>
        )}
      </div>

      <Select value={classFilter} onValueChange={setClassFilter}>
        <SelectTrigger className="w-full sm:w-56"><SelectValue placeholder="Filter Kelas" /></SelectTrigger>
        <SelectContent>
          <SelectItem value="all">Semua Kelas</SelectItem>
          {classes.map((c: any) => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}
        </SelectContent>
      </Select>

      {filtered.length === 0 ? (
        <Card><CardContent className="py-16 text-center"><ClipboardList className="w-12 h-12 text-gray-300 mx-auto mb-4" /><p className="text-gray-500">Belum ada tugas</p></CardContent></Card>
      ) : (
        <div className="space-y-3">
          {filtered.map((a: any) => {
            const dl = getDeadlineStatus(a.deadline)
            return (
              <Card key={a.id} className="hover:shadow-md transition-shadow cursor-pointer" onClick={() => setSelectedAssignmentId(a.id)}>
                <CardContent className="p-5">
                  <div className="flex items-start gap-4">
                    <div className="w-10 h-10 rounded-lg bg-sky-50 flex items-center justify-center shrink-0">
                      <ClipboardList className="w-5 h-5 text-sky-600" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h3 className="font-semibold text-gray-900">{a.title}</h3>
                          <p className="text-sm text-gray-500 mt-0.5 line-clamp-1">{a.description}</p>
                        </div>
                        <ArrowRight className="w-4 h-4 text-gray-400 shrink-0 mt-1" />
                      </div>
                      <div className="flex flex-wrap items-center gap-3 mt-3">
                        <Badge className={dl.color}>{dl.icon} {dl.label}</Badge>
                        <span className="text-xs text-gray-400">{a.class?.name}</span>
                        {a.subject && <Badge variant="outline" className="text-xs">{a.subject.name}</Badge>}
                        <span className="text-xs text-gray-400">Skor: {a.maxScore}</span>
                        {(user?.role === 'guru' || user?.role === 'admin') && (
                          <span className="text-xs text-gray-400">{a._count?.submissions || 0} pengumpulan</span>
                        )}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>
      )}

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader><DialogTitle>Buat Tugas Baru</DialogTitle></DialogHeader>
          <div className="space-y-4 py-2 max-h-[60vh] overflow-y-auto">
            <div className="space-y-2"><Label>Judul</Label><Input value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} placeholder="Judul tugas" /></div>
            <div className="space-y-2"><Label>Deskripsi</Label><Textarea value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} placeholder="Deskripsi tugas..." rows={4} /></div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2"><Label>Deadline</Label><Input type="datetime-local" value={form.deadline} onChange={e => setForm({ ...form, deadline: e.target.value })} /></div>
              <div className="space-y-2"><Label>Skor Maks</Label><Input type="number" value={form.maxScore} onChange={e => setForm({ ...form, maxScore: e.target.value })} /></div>
            </div>
            <div className="space-y-2"><Label>Kelas</Label><Select value={form.classId} onValueChange={v => setForm({ ...form, classId: v })}><SelectTrigger><SelectValue placeholder="Pilih Kelas" /></SelectTrigger><SelectContent>{classes.map((c: any) => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}</SelectContent></Select></div>
            <div className="space-y-2"><Label>Mata Pelajaran</Label><Select value={form.subjectId} onValueChange={v => setForm({ ...form, subjectId: v })}><SelectTrigger><SelectValue placeholder="Pilih Mapel" /></SelectTrigger><SelectContent><SelectItem value="">Tidak ada</SelectItem>{subjects.map((s: any) => <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>)}</SelectContent></Select></div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>Batal</Button>
            <Button onClick={handleSave} disabled={saving || !form.title || !form.classId || !form.deadline} className="bg-emerald-600 hover:bg-emerald-700">{saving && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}Buat</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
