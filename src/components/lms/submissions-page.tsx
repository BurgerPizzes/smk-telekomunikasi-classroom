'use client'

import { useState, useEffect } from 'react'
import { useAuthStore } from '@/stores/auth-store'
import { useLMSStore } from '@/stores/lms-store'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Library, Loader2, Clock, CheckCircle2, Send, FileUp, GraduationCap, MessageSquare } from 'lucide-react'
import { useToast } from '@/hooks/use-toast'

export function SubmissionsPage() {
  const { user } = useAuthStore()
  const { selectedAssignmentId, setSelectedAssignmentId } = useLMSStore()
  const { toast } = useToast()
  const [submissions, setSubmissions] = useState<any[]>([])
  const [assignment, setAssignment] = useState<any>(null)
  const [assignments, setAssignments] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [content, setContent] = useState('')
  const [fileUrl, setFileUrl] = useState('')
  const [gradingSubmission, setGradingSubmission] = useState<string | null>(null)
  const [gradeForm, setGradeForm] = useState({ score: '', feedback: '' })

  useEffect(() => {
    if (selectedAssignmentId) loadAssignmentDetail(selectedAssignmentId)
    else loadSubmissions()
  }, [selectedAssignmentId, user])

  const loadSubmissions = async () => {
    try {
      const url = user?.role === 'siswa' ? `/api/submissions?studentId=${user?.id}` : '/api/submissions'
      const res = await fetch(url)
      if (res.ok) setSubmissions(await res.json())
    } catch (e) { console.error(e) }
    finally { setLoading(false) }
  }

  const loadAssignments = async () => {
    try {
      const res = await fetch('/api/assignments')
      if (res.ok) setAssignments(await res.json())
    } catch (e) { console.error(e) }
  }

  const loadAssignmentDetail = async (id: string) => {
    setLoading(true)
    try {
      const [aRes, sRes] = await Promise.all([
        fetch('/api/assignments'),
        fetch(user?.role === 'siswa' ? `/api/submissions?studentId=${user?.id}` : `/api/submissions?assignmentId=${id}`),
      ])
      if (aRes.ok) {
        const all = await aRes.json()
        const a = all.find((x: any) => x.id === id)
        setAssignment(a)
      }
      if (sRes.ok) {
        const data = await sRes.json()
        setSubmissions(user?.role === 'siswa' ? data : data.filter((s: any) => s.assignmentId === id))
      }
    } catch (e) { console.error(e) }
    finally { setLoading(false) }
  }

  const handleSubmit = async () => {
    if (!assignment) return
    setSubmitting(true)
    try {
      const res = await fetch('/api/submissions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ assignmentId: assignment.id, studentId: user?.id, content, fileUrl: fileUrl || null }),
      })
      if (res.ok) {
        toast({ title: 'Berhasil', description: 'Tugas berhasil dikumpulkan' })
        setContent('')
        setFileUrl('')
        loadAssignmentDetail(assignment.id)
      } else {
        const data = await res.json()
        toast({ title: 'Gagal', description: data.error, variant: 'destructive' })
      }
    } catch (e) {
      toast({ title: 'Error', description: 'Terjadi kesalahan', variant: 'destructive' })
    } finally { setSubmitting(false) }
  }

  const handleGrade = async (submissionId: string) => {
    if (!gradeForm.score || !assignment) return
    try {
      const sub = submissions.find((s: any) => s.id === submissionId)
      const res = await fetch('/api/grades', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          submissionId,
          score: parseFloat(gradeForm.score),
          feedback: gradeForm.feedback,
          gradedById: user?.id,
          studentId: sub?.studentId,
          assignmentId: assignment.id,
        }),
      })
      if (res.ok) {
        toast({ title: 'Berhasil', description: 'Nilai berhasil diberikan' })
        setGradingSubmission(null)
        setGradeForm({ score: '', feedback: '' })
        loadAssignmentDetail(assignment.id)
      } else {
        const data = await res.json()
        toast({ title: 'Gagal', description: data.error, variant: 'destructive' })
      }
    } catch (e) {
      toast({ title: 'Error', description: 'Terjadi kesalahan', variant: 'destructive' })
    }
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'graded': return <Badge className="bg-green-100 text-green-800"><CheckCircle2 className="w-3 h-3 mr-1" /> Dinilai</Badge>
      case 'late': return <Badge className="bg-amber-100 text-amber-800"><Clock className="w-3 h-3 mr-1" /> Terlambat</Badge>
      default: return <Badge className="bg-sky-100 text-sky-800"><Send className="w-3 h-3 mr-1" /> Dikumpulkan</Badge>
    }
  }

  if (loading) return <div className="flex items-center justify-center h-64"><Loader2 className="w-8 h-8 animate-spin text-emerald-500" /></div>

  // Assignment detail view
  if (selectedAssignmentId && assignment) {
    const mySubmission = user?.role === 'siswa' ? submissions.find((s: any) => s.studentId === user?.id) : null
    const isOverdue = new Date(assignment.deadline) < new Date()

    return (
      <div className="space-y-6">
        <Button variant="ghost" onClick={() => setSelectedAssignmentId(null)} className="mb-2">← Kembali ke Tugas</Button>
        
        <Card>
          <CardHeader>
            <div className="flex items-start justify-between">
              <div>
                <CardTitle className="text-xl">{assignment.title}</CardTitle>
                <p className="text-sm text-gray-500 mt-1">{assignment.class?.name} • Skor: {assignment.maxScore}</p>
              </div>
              <Badge className={isOverdue ? 'bg-red-100 text-red-800' : 'bg-green-100 text-green-800'}>
                {isOverdue ? 'Deadline lewat' : 'Masih buka'}
              </Badge>
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-gray-700 whitespace-pre-wrap">{assignment.description}</p>
            <div className="flex items-center gap-2 mt-3 text-sm text-gray-500">
              <Clock className="w-4 h-4" /> Deadline: {new Date(assignment.deadline).toLocaleString('id-ID')}
            </div>
          </CardContent>
        </Card>

        {user?.role === 'siswa' ? (
          // Student view
          mySubmission ? (
            <Card>
              <CardHeader><CardTitle className="text-base">Pengumpulan Anda</CardTitle></CardHeader>
              <CardContent className="space-y-3">
                {getStatusBadge(mySubmission.status)}
                {mySubmission.content && <p className="text-sm text-gray-700 bg-gray-50 p-3 rounded-lg">{mySubmission.content}</p>}
                {mySubmission.fileUrl && <a href={mySubmission.fileUrl} target="_blank" className="text-sm text-emerald-600 hover:underline">Lihat file</a>}
                <p className="text-xs text-gray-400">Dikumpulkan: {new Date(mySubmission.submittedAt).toLocaleString('id-ID')}</p>
                {mySubmission.grade && (
                  <div className="mt-4 p-4 bg-emerald-50 rounded-lg border border-emerald-200">
                    <div className="flex items-center gap-2 mb-2">
                      <GraduationCap className="w-5 h-5 text-emerald-600" />
                      <span className="font-bold text-lg text-emerald-700">{mySubmission.grade.score}/{assignment.maxScore}</span>
                    </div>
                    {mySubmission.grade.feedback && <p className="text-sm text-gray-700">{mySubmission.grade.feedback}</p>}
                  </div>
                )}
              </CardContent>
            </Card>
          ) : !isOverdue ? (
            <Card>
              <CardHeader><CardTitle className="text-base">Kumpulkan Tugas</CardTitle></CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2"><Label>Jawaban / Konten</Label><Textarea value={content} onChange={e => setContent(e.target.value)} placeholder="Tulis jawaban Anda..." rows={5} /></div>
                <div className="space-y-2"><Label>URL File (opsional)</Label><Input value={fileUrl} onChange={e => setFileUrl(e.target.value)} placeholder="https://..." /></div>
                <Button onClick={handleSubmit} disabled={submitting || (!content && !fileUrl)} className="bg-emerald-600 hover:bg-emerald-700">
                  {submitting ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Send className="w-4 h-4 mr-2" />}
                  Kumpulkan
                </Button>
              </CardContent>
            </Card>
          ) : (
            <Card><CardContent className="py-8 text-center text-red-500">Deadline sudah lewat</CardContent></Card>
          )
        ) : (
          // Teacher/Admin view - list of submissions
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-base">Pengumpulan Siswa ({submissions.length})</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              {submissions.length === 0 ? (
                <p className="text-center text-gray-500 py-8">Belum ada pengumpulan</p>
              ) : (
                <div className="space-y-3">
                  {submissions.map((s: any) => (
                    <div key={s.id} className="p-4 border rounded-lg hover:bg-gray-50">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <span className="font-medium text-sm">{s.student?.name}</span>
                            {getStatusBadge(s.status)}
                          </div>
                          {s.content && <p className="text-sm text-gray-600 mt-2 line-clamp-2">{s.content}</p>}
                          <p className="text-xs text-gray-400 mt-1">{new Date(s.submittedAt).toLocaleString('id-ID')}</p>
                          {s.grade && (
                            <div className="mt-2 flex items-center gap-2">
                              <Badge className="bg-emerald-100 text-emerald-800">Nilai: {s.grade.score}/{assignment.maxScore}</Badge>
                              {s.grade.feedback && <span className="text-xs text-gray-500">{s.grade.feedback}</span>}
                            </div>
                          )}
                        </div>
                        {!s.grade && (user?.role === 'guru' || user?.role === 'admin') && (
                          <div>
                            {gradingSubmission === s.id ? (
                              <div className="space-y-2 w-48">
                                <Input type="number" placeholder="Nilai" value={gradeForm.score} onChange={e => setGradeForm({ ...gradeForm, score: e.target.value })} max={assignment.maxScore} />
                                <Input placeholder="Feedback" value={gradeForm.feedback} onChange={e => setGradeForm({ ...gradeForm, feedback: e.target.value })} />
                                <div className="flex gap-1">
                                  <Button size="sm" onClick={() => handleGrade(s.id)} className="bg-emerald-600 hover:bg-emerald-700 text-xs">Simpan</Button>
                                  <Button size="sm" variant="outline" onClick={() => setGradingSubmission(null)} className="text-xs">Batal</Button>
                                </div>
                              </div>
                            ) : (
                              <Button size="sm" variant="outline" onClick={() => { setGradingSubmission(s.id); setGradeForm({ score: '', feedback: '' }) }}>
                                <GraduationCap className="w-3 h-3 mr-1" /> Beri Nilai
                              </Button>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        )}
      </div>
    )
  }

  // Default submissions list
  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-gray-900">Pengumpulan Tugas</h2>
      {submissions.length === 0 ? (
        <Card><CardContent className="py-16 text-center"><Library className="w-12 h-12 text-gray-300 mx-auto mb-4" /><p className="text-gray-500">Belum ada pengumpulan</p></CardContent></Card>
      ) : (
        <div className="space-y-3">
          {submissions.map((s: any) => (
            <Card key={s.id} className="hover:shadow-sm">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium text-sm">{s.assignment?.title}</p>
                    <p className="text-xs text-gray-500 mt-0.5">{s.student?.name || 'Anda'} • {new Date(s.submittedAt).toLocaleDateString('id-ID')}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    {getStatusBadge(s.status)}
                    {s.grade && <span className="text-sm font-bold text-emerald-700">{s.grade.score}</span>}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
