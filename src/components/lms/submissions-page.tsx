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
import { Progress } from '@/components/ui/progress'
import { Library, Loader2, Clock, CheckCircle2, Send, FileUp, GraduationCap, MessageSquare, ArrowLeft, Sparkles, AlertCircle, Trophy, FileText, XCircle } from 'lucide-react'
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
      // Also load assignments for better context
      const aRes = await fetch('/api/assignments')
      if (aRes.ok) setAssignments(await aRes.json())
    } catch (e) { console.error(e) }
    finally { setLoading(false) }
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
      case 'graded': return <Badge className="bg-green-100 text-green-800 dark:bg-green-500/20 dark:text-green-400 border-0"><CheckCircle2 className="w-3 h-3 mr-1" /> Dinilai</Badge>
      case 'late': return <Badge className="bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-400 border-0"><Clock className="w-3 h-3 mr-1" /> Terlambat</Badge>
      default: return <Badge className="bg-blue-100 text-blue-800 dark:bg-blue-500/20 dark:text-blue-400 border-0"><Send className="w-3 h-3 mr-1" /> Dikumpulkan</Badge>
    }
  }

  if (loading) return <div className="flex items-center justify-center h-64"><Loader2 className="w-8 h-8 animate-spin text-violet-500" /></div>

  // Assignment detail view
  if (selectedAssignmentId && assignment) {
    const mySubmission = user?.role === 'siswa' ? submissions.find((s: any) => s.studentId === user?.id) : null
    const isOverdue = new Date(assignment.deadline) < new Date()
    const daysLeft = Math.ceil((new Date(assignment.deadline).getTime() - Date.now()) / (1000 * 60 * 60 * 24))

    return (
      <div className="space-y-6 page-enter">
        <Button variant="ghost" onClick={() => setSelectedAssignmentId(null)} className="text-muted-foreground hover:text-foreground btn-press rounded-xl">
          <ArrowLeft className="w-4 h-4 mr-2" /> Kembali ke Tugas
        </Button>

        {/* Assignment Info Card */}
        <div className="glass-card-enhanced rounded-2xl overflow-hidden noise-bg">
          <div className="relative z-10">
            {/* Decorative top bar */}
            <div className={`h-1.5 ${isOverdue ? 'bg-gradient-to-r from-rose-500 to-red-600' : daysLeft <= 3 ? 'bg-gradient-to-r from-amber-500 to-orange-500' : 'gradient-primary'}`} />
            <div className="p-6">
              <div className="flex flex-col sm:flex-row items-start justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <div className="w-10 h-10 rounded-xl icon-gradient-blue flex items-center justify-center">
                      <FileText className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <h3 className="text-xl font-bold gradient-text">{assignment.title}</h3>
                      <p className="text-xs text-muted-foreground">{assignment.class?.name} • {assignment.subject?.name}</p>
                    </div>
                  </div>
                  {assignment.description && (
                    <p className="text-sm text-muted-foreground mt-3 whitespace-pre-wrap">{assignment.description}</p>
                  )}
                </div>
                <div className="flex flex-col items-end gap-2 shrink-0">
                  <Badge className={`${isOverdue ? 'bg-rose-100 text-rose-800 dark:bg-rose-500/20 dark:text-rose-400' : daysLeft <= 3 ? 'bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-400' : 'bg-green-100 text-green-800 dark:bg-green-500/20 dark:text-green-400'} border-0`}>
                    {isOverdue ? 'Deadline lewat' : daysLeft <= 0 ? 'Hari ini' : `${daysLeft} hari lagi`}
                  </Badge>
                  <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
                    <Clock className="w-3.5 h-3.5" />
                    {new Date(assignment.deadline).toLocaleString('id-ID')}
                  </div>
                  <Badge variant="outline" className="text-xs">
                    <Trophy className="w-3 h-3 mr-1" /> Nilai Maks: {assignment.maxScore}
                  </Badge>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Student View */}
        {user?.role === 'siswa' ? (
          mySubmission ? (
            <div className="glass-card-enhanced rounded-2xl p-6 noise-bg animate-scale-in">
              <div className="relative z-10">
                <div className="flex items-center gap-2 mb-4">
                  <div className="w-8 h-8 rounded-lg icon-gradient-green flex items-center justify-center">
                    <CheckCircle2 className="w-4 h-4 text-white" />
                  </div>
                  <h4 className="font-semibold text-foreground">Pengumpulan Anda</h4>
                  {getStatusBadge(mySubmission.status)}
                </div>

                {mySubmission.content && (
                  <div className="glass-card rounded-xl p-4 mb-4">
                    <p className="text-xs font-medium text-muted-foreground mb-2">Jawaban:</p>
                    <p className="text-sm text-foreground whitespace-pre-wrap">{mySubmission.content}</p>
                  </div>
                )}

                {mySubmission.fileUrl && (
                  <div className="flex items-center gap-2 mb-4">
                    <FileUp className="w-4 h-4 text-violet-500" />
                    <a href={mySubmission.fileUrl} target="_blank" rel="noopener noreferrer" className="text-sm text-violet-600 dark:text-violet-400 hover:underline">
                      Lihat file terlampir
                    </a>
                  </div>
                )}

                <p className="text-xs text-muted-foreground mb-4">
                  Dikumpulkan: {new Date(mySubmission.submittedAt).toLocaleString('id-ID')}
                </p>

                {/* Grade Result */}
                {mySubmission.grade ? (
                  <div className="glass-card rounded-xl p-5 border-l-4 border-l-violet-500 animate-slide-up">
                    <div className="flex items-center gap-3 mb-3">
                      <div className="w-10 h-10 rounded-xl icon-gradient-purple flex items-center justify-center">
                        <GraduationCap className="w-5 h-5 text-white" />
                      </div>
                      <div>
                        <p className="text-2xl font-bold gradient-text">
                          {mySubmission.grade.score}<span className="text-sm text-muted-foreground font-normal">/{assignment.maxScore}</span>
                        </p>
                        <p className="text-xs text-muted-foreground">Nilai</p>
                      </div>
                    </div>
                    <div className="mb-3">
                      <Progress
                        value={(mySubmission.grade.score / assignment.maxScore) * 100}
                        className={`h-2 ${mySubmission.grade.score / assignment.maxScore >= 0.8 ? 'progress-gradient-purple' : mySubmission.grade.score / assignment.maxScore >= 0.6 ? 'progress-gradient-amber' : 'progress-gradient-rose'}`}
                      />
                    </div>
                    {mySubmission.grade.feedback && (
                      <div className="mt-3 p-3 rounded-lg bg-violet-500/5 dark:bg-violet-500/10">
                        <div className="flex items-center gap-1.5 mb-1">
                          <MessageSquare className="w-3.5 h-3.5 text-violet-500" />
                          <span className="text-xs font-medium text-violet-600 dark:text-violet-400">Feedback</span>
                        </div>
                        <p className="text-sm text-foreground">{mySubmission.grade.feedback}</p>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="glass-card rounded-xl p-4 text-center">
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-amber-500/20 to-orange-500/20 flex items-center justify-center mx-auto mb-2">
                      <Clock className="w-5 h-5 text-amber-500" />
                    </div>
                    <p className="text-sm text-muted-foreground">Menunggu penilaian dari guru</p>
                  </div>
                )}
              </div>
            </div>
          ) : !isOverdue ? (
            <div className="glass-card-enhanced rounded-2xl p-6 noise-bg">
              <div className="relative z-10">
                <div className="flex items-center gap-2 mb-4">
                  <div className="w-8 h-8 rounded-lg icon-gradient-purple flex items-center justify-center">
                    <FileUp className="w-4 h-4 text-white" />
                  </div>
                  <h4 className="font-semibold text-foreground">Kumpulkan Tugas</h4>
                </div>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label className="text-sm font-medium">Jawaban / Konten</Label>
                    <Textarea
                      value={content}
                      onChange={e => setContent(e.target.value)}
                      placeholder="Tulis jawaban Anda di sini..."
                      rows={6}
                      className="bg-white/50 dark:bg-white/5 focus:border-violet-500 focus:ring-violet-500/20 rounded-xl resize-none"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-sm font-medium">URL File (opsional)</Label>
                    <Input
                      value={fileUrl}
                      onChange={e => setFileUrl(e.target.value)}
                      placeholder="https://drive.google.com/..."
                      className="bg-white/50 dark:bg-white/5 focus:border-violet-500 focus:ring-violet-500/20 rounded-xl"
                    />
                    <p className="text-[11px] text-muted-foreground">Tautkan file Google Drive, Dropbox, atau lainnya</p>
                  </div>
                  <Button
                    onClick={handleSubmit}
                    disabled={submitting || (!content && !fileUrl)}
                    className="gradient-primary text-white btn-press rounded-xl shadow-lg hover:shadow-xl hover:shadow-violet-500/20"
                  >
                    {submitting ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Send className="w-4 h-4 mr-2" />}
                    Kumpulkan Tugas
                  </Button>
                </div>
              </div>
            </div>
          ) : (
            <div className="glass-card-enhanced rounded-2xl p-8 text-center noise-bg">
              <div className="relative z-10">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-rose-500/20 to-red-500/20 flex items-center justify-center mx-auto mb-4">
                  <XCircle className="w-8 h-8 text-rose-500" />
                </div>
                <p className="font-semibold text-rose-600 dark:text-rose-400">Deadline sudah lewat</p>
                <p className="text-sm text-muted-foreground mt-1">Anda tidak dapat mengumpulkan tugas ini lagi</p>
              </div>
            </div>
          )
        ) : (
          /* Guru/Admin View - Student submissions list */
          <div className="glass-card-enhanced rounded-2xl p-6 noise-bg">
            <div className="relative z-10">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg icon-gradient-cyan flex items-center justify-center">
                    <Sparkles className="w-4 h-4 text-white" />
                  </div>
                  <h4 className="font-semibold text-foreground">Pengumpulan Siswa</h4>
                  <Badge variant="outline" className="text-xs">{submissions.length} kumpul</Badge>
                </div>
                {assignment && submissions.length > 0 && (
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <span>Rata-rata: </span>
                    <span className="font-bold text-foreground">
                      {submissions.filter(s => s.grade).length > 0
                        ? Math.round(submissions.filter(s => s.grade).reduce((sum, s) => sum + s.grade.score, 0) / submissions.filter(s => s.grade).length)
                        : '-'
                      }/{assignment.maxScore}
                    </span>
                  </div>
                )}
              </div>

              {submissions.length === 0 ? (
                <div className="text-center py-12">
                  <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-500/20 to-indigo-500/20 flex items-center justify-center mx-auto mb-3">
                    <Library className="w-6 h-6 text-blue-400" />
                  </div>
                  <p className="text-muted-foreground">Belum ada pengumpulan</p>
                  <p className="text-xs text-muted-foreground mt-1">Siswa belum mengumpulkan tugas ini</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {submissions.map((s: any, i: number) => (
                    <div
                      key={s.id}
                      className="glass-card rounded-xl p-4 hover-lift ring-on-hover animate-slide-up"
                      style={{ animationDelay: `${i * 0.05}s`, animationFillMode: 'forwards', opacity: 0 }}
                    >
                      <div className="flex flex-col sm:flex-row items-start justify-between gap-3">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="font-medium text-sm text-foreground">{s.student?.name}</span>
                            {getStatusBadge(s.status)}
                          </div>
                          {s.content && (
                            <p className="text-sm text-muted-foreground mt-1 line-clamp-2">{s.content}</p>
                          )}
                          {s.fileUrl && (
                            <a href={s.fileUrl} target="_blank" rel="noopener noreferrer" className="text-xs text-violet-600 dark:text-violet-400 hover:underline mt-1 inline-flex items-center gap-1">
                              <FileUp className="w-3 h-3" /> Lihat file
                            </a>
                          )}
                          <p className="text-xs text-muted-foreground mt-1">
                            {new Date(s.submittedAt).toLocaleString('id-ID')}
                          </p>
                          {s.grade && (
                            <div className="mt-2 flex items-center gap-3">
                              <Badge className="bg-violet-100 text-violet-800 dark:bg-violet-500/20 dark:text-violet-400 border-0 badge-glow-purple">
                                <GraduationCap className="w-3 h-3 mr-1" /> {s.grade.score}/{assignment?.maxScore}
                              </Badge>
                              {s.grade.feedback && (
                                <span className="text-xs text-muted-foreground truncate max-w-48">{s.grade.feedback}</span>
                              )}
                            </div>
                          )}
                        </div>
                        {!s.grade && (user?.role === 'guru' || user?.role === 'admin') && (
                          <div className="shrink-0">
                            {gradingSubmission === s.id ? (
                              <div className="space-y-2 w-56 glass-card p-3 rounded-xl animate-scale-in">
                                <div className="space-y-1">
                                  <Label className="text-xs">Nilai (maks {assignment?.maxScore})</Label>
                                  <Input
                                    type="number"
                                    placeholder="0"
                                    value={gradeForm.score}
                                    onChange={e => setGradeForm({ ...gradeForm, score: e.target.value })}
                                    max={assignment?.maxScore}
                                    className="bg-white/50 dark:bg-white/5 focus:border-violet-500 focus:ring-violet-500/20 rounded-lg h-8 text-sm"
                                  />
                                </div>
                                <div className="space-y-1">
                                  <Label className="text-xs">Feedback</Label>
                                  <Input
                                    placeholder="Opsional..."
                                    value={gradeForm.feedback}
                                    onChange={e => setGradeForm({ ...gradeForm, feedback: e.target.value })}
                                    className="bg-white/50 dark:bg-white/5 focus:border-violet-500 focus:ring-violet-500/20 rounded-lg h-8 text-sm"
                                  />
                                </div>
                                <div className="flex gap-1.5">
                                  <Button size="sm" onClick={() => handleGrade(s.id)} className="gradient-primary text-white btn-press text-xs rounded-lg flex-1">
                                    Simpan
                                  </Button>
                                  <Button size="sm" variant="outline" onClick={() => setGradingSubmission(null)} className="text-xs rounded-lg">
                                    Batal
                                  </Button>
                                </div>
                              </div>
                            ) : (
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => { setGradingSubmission(s.id); setGradeForm({ score: '', feedback: '' }) }}
                                className="btn-press hover:border-violet-500 hover:text-violet-600 rounded-xl"
                              >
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
            </div>
          </div>
        )}
      </div>
    )
  }

  // Default submissions list with enhanced UI
  const pendingCount = submissions.filter(s => !s.grade).length
  const gradedCount = submissions.filter(s => s.grade).length

  return (
    <div className="space-y-6 page-enter">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold gradient-text">
            {user?.role === 'siswa' ? 'Pengumpulan Saya' : 'Pengumpulan Tugas'}
          </h2>
          <p className="text-sm text-muted-foreground mt-1">
            {user?.role === 'siswa' ? 'Pantau status pengumpulan tugas Anda' : 'Kelola dan nilai pengumpulan siswa'}
          </p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        <div className="glass-card hover-lift rounded-xl p-4 animate-slide-up stagger-1">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl icon-gradient-blue flex items-center justify-center">
              <Send className="w-5 h-5 text-white" />
            </div>
            <div>
              <p className="text-2xl font-bold text-foreground">{submissions.length}</p>
              <p className="text-xs text-muted-foreground">Total</p>
            </div>
          </div>
        </div>
        <div className="glass-card hover-lift rounded-xl p-4 animate-slide-up stagger-2">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl icon-gradient-amber flex items-center justify-center">
              <Clock className="w-5 h-5 text-white" />
            </div>
            <div>
              <p className="text-2xl font-bold text-foreground">{pendingCount}</p>
              <p className="text-xs text-muted-foreground">Menunggu</p>
            </div>
          </div>
        </div>
        <div className="glass-card hover-lift rounded-xl p-4 animate-slide-up stagger-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl icon-gradient-green flex items-center justify-center">
              <CheckCircle2 className="w-5 h-5 text-white" />
            </div>
            <div>
              <p className="text-2xl font-bold text-foreground">{gradedCount}</p>
              <p className="text-xs text-muted-foreground">Dinilai</p>
            </div>
          </div>
        </div>
      </div>

      {/* Submissions List */}
      {submissions.length === 0 ? (
        <div className="glass-card-enhanced rounded-2xl p-16 text-center noise-bg">
          <div className="relative z-10">
            <div className="w-16 h-16 mx-auto mb-4 rounded-2xl icon-gradient-purple flex items-center justify-center animate-float">
              <Library className="w-8 h-8 text-white" />
            </div>
            <p className="text-muted-foreground font-medium">Belum ada pengumpulan</p>
            <p className="text-xs text-muted-foreground mt-1">
              {user?.role === 'siswa' ? 'Kumpulkan tugas dari halaman Tugas' : 'Siswa belum mengumpulkan tugas'}
            </p>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          {submissions.map((s: any, i: number) => (
            <div
              key={s.id}
              className="glass-card hover-lift rounded-xl p-4 ring-on-hover animate-slide-up"
              style={{ animationDelay: `${i * 0.04}s`, animationFillMode: 'forwards', opacity: 0 }}
              onClick={() => {
                if (s.assignmentId) {
                  setSelectedAssignmentId(s.assignmentId)
                }
              }}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                    s.grade
                      ? 'icon-gradient-green'
                      : 'icon-gradient-blue'
                  }`}>
                    {s.grade ? <CheckCircle2 className="w-5 h-5 text-white" /> : <Clock className="w-5 h-5 text-white" />}
                  </div>
                  <div>
                    <p className="font-medium text-sm text-foreground">{s.assignment?.title}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {s.student?.name || 'Anda'} • {new Date(s.submittedAt).toLocaleDateString('id-ID')}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {getStatusBadge(s.status)}
                  {s.grade && (
                    <span className="text-sm font-bold gradient-text">
                      {s.grade.score}
                    </span>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
