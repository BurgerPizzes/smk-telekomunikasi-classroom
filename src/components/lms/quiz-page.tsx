'use client'

import { useState, useEffect, useCallback } from 'react'
import { useAuthStore } from '@/stores/auth-store'
import { useLMSStore } from '@/stores/lms-store'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import {
  HelpCircle, Plus, Clock, Target, CheckCircle2, XCircle,
  ChevronRight, Trash2, Edit3, Play, Eye, Timer, Award,
  AlertTriangle, FileText, ArrowLeft, Send, Loader2
} from 'lucide-react'

interface QuizQuestion {
  id: string
  quizId: string
  question: string
  type: string
  options: string
  answer: string
  points: number
  order: number
}

interface Quiz {
  id: string
  title: string
  description?: string
  classId: string
  subjectId?: string
  creatorId: string
  timeLimit: number
  maxAttempts: number
  isPublished: boolean
  startDate?: string
  endDate?: string
  createdAt: string
  class?: { id: string; name: string }
  subject?: { id: string; name: string; type?: string }
  creator?: { id: string; name: string }
  questions?: QuizQuestion[]
  _count?: { questions: number; attempts: number }
}

interface ClassItem {
  id: string
  name: string
}

interface AttemptData {
  attempt: { id: string; quizId: string; status: string; startedAt: string }
  questions: QuizQuestion[]
  timeLimit: number
  resumed: boolean
}

/* ─────────── Teacher/Admin View ─────────── */
function TeacherQuizView() {
  const { user } = useAuthStore()
  const [quizzes, setQuizzes] = useState<Quiz[]>([])
  const [classes, setClasses] = useState<ClassItem[]>([])
  const [loading, setLoading] = useState(true)
  const [showCreate, setShowCreate] = useState(false)
  const [showQuestions, setShowQuestions] = useState<string | null>(null)
  const [selectedQuiz, setSelectedQuiz] = useState<Quiz | null>(null)

  // Form state
  const [formTitle, setFormTitle] = useState('')
  const [formDesc, setFormDesc] = useState('')
  const [formClassId, setFormClassId] = useState('')
  const [formTimeLimit, setFormTimeLimit] = useState(30)
  const [formMaxAttempts, setFormMaxAttempts] = useState(1)
  const [formIsPublished, setFormIsPublished] = useState(false)
  const [formEndDate, setFormEndDate] = useState('')

  // Question form
  const [qQuestion, setQQuestion] = useState('')
  const [qType, setQType] = useState('multiple_choice')
  const [qOptions, setQOptions] = useState('["","","",""]')
  const [qAnswer, setQAnswer] = useState('')
  const [qPoints, setQPoints] = useState(10)
  const [quizQuestions, setQuizQuestions] = useState<QuizQuestion[]>([])

  const fetchQuizzes = useCallback(async () => {
    try {
      const res = await fetch('/api/quizzes')
      if (res.ok) setQuizzes(await res.json())
    } catch { /* ignore */ }
    setLoading(false)
  }, [])

  const fetchClasses = useCallback(async () => {
    try {
      const res = await fetch('/api/classes')
      if (res.ok) {
        const data = await res.json()
        setClasses(data.map((c: { id: string; name: string }) => ({ id: c.id, name: c.name })))
      }
    } catch { /* ignore */ }
  }, [])

  useEffect(() => {
    const load = async () => {
      await fetchQuizzes()
      await fetchClasses()
      setLoading(false)
    }
    load()
  }, [])

  const handleCreate = async () => {
    if (!formTitle || !formClassId) return
    try {
      const res = await fetch('/api/quizzes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: formTitle, description: formDesc, classId: formClassId,
          creatorId: user?.id, timeLimit: formTimeLimit, maxAttempts: formMaxAttempts,
          isPublished: formIsPublished, endDate: formEndDate || undefined,
        })
      })
      if (res.ok) {
        setShowCreate(false)
        resetForm()
        fetchQuizzes()
      }
    } catch { /* ignore */ }
  }

  const resetForm = () => {
    setFormTitle(''); setFormDesc(''); setFormClassId(''); setFormTimeLimit(30)
    setFormMaxAttempts(1); setFormIsPublished(false); setFormEndDate('')
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Hapus kuis ini?')) return
    try {
      await fetch(`/api/quizzes/${id}`, { method: 'DELETE' })
      fetchQuizzes()
    } catch { /* ignore */ }
  }

  const handleTogglePublish = async (quiz: Quiz) => {
    try {
      await fetch(`/api/quizzes/${quiz.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isPublished: !quiz.isPublished })
      })
      fetchQuizzes()
    } catch { /* ignore */ }
  }

  const fetchQuestions = async (quizId: string) => {
    try {
      const res = await fetch(`/api/quizzes/${quizId}/questions`)
      if (res.ok) setQuizQuestions(await res.json())
    } catch { /* ignore */ }
  }

  const handleAddQuestion = async () => {
    if (!showQuestions || !qQuestion || !qAnswer) return
    try {
      const res = await fetch(`/api/quizzes/${showQuestions}/questions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: qQuestion, type: qType,
          options: qType === 'essay' ? '[]' : qOptions,
          answer: qAnswer, points: qPoints,
        })
      })
      if (res.ok) {
        setQQuestion(''); setQAnswer(''); setQOptions('["","","",""]'); setQPoints(10)
        fetchQuestions(showQuestions)
      }
    } catch { /* ignore */ }
  }

  const handleDeleteQuestion = async (quizId: string, questionId: string) => {
    try {
      await fetch(`/api/quizzes/${quizId}/questions`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ questionId })
      })
      fetchQuestions(quizId)
    } catch { /* ignore */ }
  }

  // ─── Question Manager View ───
  if (showQuestions) {
    return (
      <div className="space-y-6 animate-fade-in">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="sm" onClick={() => { setShowQuestions(null); setQuizQuestions([]) }}
            className="text-muted-foreground hover:text-foreground">
            <ArrowLeft className="w-4 h-4 mr-1" /> Kembali
          </Button>
          <h2 className="text-lg font-bold gradient-text">Kelola Soal</h2>
        </div>

        {/* Add Question Form */}
        <div className="glass-card-enhanced noise-bg p-5 rounded-xl space-y-4">
          <h3 className="font-semibold flex items-center gap-2">
            <Plus className="w-4 h-4 text-violet-500" /> Tambah Soal
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <Label className="text-sm text-muted-foreground">Pertanyaan</Label>
              <Textarea value={qQuestion} onChange={e => setQQuestion(e.target.value)}
                placeholder="Tulis pertanyaan..." className="mt-1" rows={2} />
            </div>
            <div>
              <Label className="text-sm text-muted-foreground">Tipe</Label>
              <Select value={qType} onValueChange={setQType}>
                <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="multiple_choice">Pilihan Ganda</SelectItem>
                  <SelectItem value="true_false">Benar/Salah</SelectItem>
                  <SelectItem value="essay">Esai</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="text-sm text-muted-foreground">Poin</Label>
              <Input type="number" value={qPoints} onChange={e => setQPoints(Number(e.target.value))}
                className="mt-1" min={1} />
            </div>
            {qType === 'multiple_choice' && (
              <div className="md:col-span-2 space-y-2">
                <Label className="text-sm text-muted-foreground">Opsi (JSON array)</Label>
                <Input value={qOptions} onChange={e => setQOptions(e.target.value)}
                  placeholder='["Opsi A","Opsi B","Opsi C","Opsi D"]' className="mt-1" />
              </div>
            )}
            <div className="md:col-span-2">
              <Label className="text-sm text-muted-foreground">
                Jawaban {qType === 'multiple_choice' ? '(huruf opsi, misal: A)' : qType === 'true_false' ? '(true/false)' : '(kunci jawaban)'}
              </Label>
              <Input value={qAnswer} onChange={e => setQAnswer(e.target.value)}
                placeholder={qType === 'true_false' ? 'true atau false' : 'Jawaban benar'}
                className="mt-1" />
            </div>
          </div>
          <Button onClick={handleAddQuestion}
            className="bg-gradient-to-r from-violet-600 to-blue-600 text-white btn-press">
            <Plus className="w-4 h-4 mr-1" /> Tambah Soal
          </Button>
        </div>

        {/* Questions List */}
        <div className="space-y-3">
          {quizQuestions.length === 0 ? (
            <div className="glass-card rounded-xl p-8 text-center">
              <HelpCircle className="w-12 h-12 mx-auto text-muted-foreground/30 mb-3 animate-float" />
              <p className="text-muted-foreground">Belum ada soal. Tambahkan soal di atas.</p>
            </div>
          ) : quizQuestions.map((q, i) => (
            <div key={q.id} className="glass-card rounded-xl p-4 ring-on-hover animate-slide-up"
              style={{ animationDelay: `${i * 50}ms` }}>
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <Badge variant="outline" className="text-[10px]">
                      {q.type === 'multiple_choice' ? 'PG' : q.type === 'true_false' ? 'B/S' : 'Esai'}
                    </Badge>
                    <span className="text-xs text-muted-foreground">{q.points} poin</span>
                  </div>
                  <p className="text-sm font-medium">{q.question}</p>
                  <p className="text-xs text-violet-500 mt-1">Jawaban: {q.answer}</p>
                </div>
                <Button variant="ghost" size="icon"
                  onClick={() => handleDeleteQuestion(showQuestions, q.id)}
                  className="text-muted-foreground hover:text-red-500 shrink-0">
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      </div>
    )
  }

  // ─── Quiz Detail View ───
  if (selectedQuiz) {
    const quiz = selectedQuiz
    return (
      <div className="space-y-6 animate-fade-in">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="sm" onClick={() => setSelectedQuiz(null)}
            className="text-muted-foreground hover:text-foreground">
            <ArrowLeft className="w-4 h-4 mr-1" /> Kembali
          </Button>
          <h2 className="text-lg font-bold gradient-text">{quiz.title}</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            { icon: Clock, label: 'Waktu', value: `${quiz.timeLimit} menit`, color: 'text-blue-500' },
            { icon: Target, label: 'Maks Percobaan', value: `${quiz.maxAttempts}x`, color: 'text-violet-500' },
            { icon: Award, label: 'Total Percobaan', value: `${quiz._count?.attempts || 0}`, color: 'text-cyan-500' },
          ].map((s, i) => (
            <div key={i} className="glass-card rounded-xl p-4 animate-slide-up"
              style={{ animationDelay: `${i * 100}ms` }}>
              <s.icon className={`w-5 h-5 ${s.color} mb-2`} />
              <p className="text-xs text-muted-foreground">{s.label}</p>
              <p className="text-lg font-bold">{s.value}</p>
            </div>
          ))}
        </div>

        <div className="flex gap-3">
          <Button onClick={() => { setShowQuestions(quiz.id); fetchQuestions(quiz.id) }}
            className="bg-gradient-to-r from-violet-600 to-blue-600 text-white btn-press">
            <Edit3 className="w-4 h-4 mr-1" /> Kelola Soal
          </Button>
          <Button variant="outline" onClick={() => handleTogglePublish(quiz)}
            className={quiz.isPublished
              ? 'border-amber-500/30 text-amber-600 hover:bg-amber-500/10'
              : 'border-green-500/30 text-green-600 hover:bg-green-500/10'}>
            {quiz.isPublished ? 'Batalkan Publikasi' : 'Publikasikan'}
          </Button>
          <Button variant="outline" onClick={() => handleDelete(quiz.id)}
            className="border-red-500/30 text-red-500 hover:bg-red-500/10">
            <Trash2 className="w-4 h-4 mr-1" /> Hapus
          </Button>
        </div>

        {quiz.description && (
          <div className="glass-card rounded-xl p-4">
            <p className="text-sm text-muted-foreground">{quiz.description}</p>
          </div>
        )}
      </div>
    )
  }

  // ─── Quiz List View ───
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold gradient-text">Kuis</h2>
          <p className="text-sm text-muted-foreground mt-1">Kelola kuis dan ujian untuk kelas</p>
        </div>
        <Button onClick={() => setShowCreate(true)}
          className="bg-gradient-to-r from-violet-600 to-blue-600 text-white btn-press">
          <Plus className="w-4 h-4 mr-1" /> Buat Kuis
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { label: 'Total Kuis', value: quizzes.length, color: 'from-violet-500 to-purple-500' },
          { label: 'Dipublikasi', value: quizzes.filter(q => q.isPublished).length, color: 'from-green-500 to-emerald-500' },
          { label: 'Draft', value: quizzes.filter(q => !q.isPublished).length, color: 'from-amber-500 to-orange-500' },
          { label: 'Total Percobaan', value: quizzes.reduce((s, q) => s + (q._count?.attempts || 0), 0), color: 'from-blue-500 to-cyan-500' },
        ].map((s, i) => (
          <div key={i} className="glass-card rounded-xl p-4 animate-slide-up"
            style={{ animationDelay: `${i * 80}ms` }}>
            <div className={`w-8 h-8 rounded-lg bg-gradient-to-r ${s.color} flex items-center justify-center mb-2`}>
              <span className="text-white text-sm font-bold">{s.value}</span>
            </div>
            <p className="text-xs text-muted-foreground">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Quiz Grid */}
      {loading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="w-6 h-6 animate-spin text-violet-500" />
        </div>
      ) : quizzes.length === 0 ? (
        <div className="glass-card rounded-xl p-12 text-center">
          <HelpCircle className="w-16 h-16 mx-auto text-muted-foreground/20 mb-4 animate-float" />
          <p className="text-muted-foreground font-medium">Belum ada kuis</p>
          <p className="text-sm text-muted-foreground/60 mt-1">Buat kuis pertama untuk memulai</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {quizzes.map((quiz, i) => (
            <div key={quiz.id}
              className="glass-card rounded-xl p-5 ring-on-hover card-hover-lift cursor-pointer animate-slide-up"
              style={{ animationDelay: `${i * 80}ms` }}
              onClick={() => setSelectedQuiz(quiz)}>
              <div className="flex items-start justify-between mb-3">
                <div className="flex-1">
                  <h3 className="font-semibold text-sm truncate">{quiz.title}</h3>
                  <p className="text-xs text-muted-foreground mt-0.5">{quiz.class?.name}</p>
                </div>
                <Badge className={`text-[10px] ${quiz.isPublished
                  ? 'bg-green-500/10 text-green-600 border-green-500/20'
                  : 'bg-amber-500/10 text-amber-600 border-amber-500/20'}`}>
                  {quiz.isPublished ? 'Aktif' : 'Draft'}
                </Badge>
              </div>
              <div className="flex items-center gap-3 text-xs text-muted-foreground">
                <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{quiz.timeLimit}m</span>
                <span className="flex items-center gap-1"><HelpCircle className="w-3 h-3" />{quiz._count?.questions || 0} soal</span>
                <span className="flex items-center gap-1"><Target className="w-3 h-3" />{quiz._count?.attempts || 0}x</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create Quiz Dialog */}
      <Dialog open={showCreate} onOpenChange={setShowCreate}>
        <DialogContent className="glass-card border-border/30 max-w-lg">
          <DialogHeader>
            <DialogTitle className="gradient-text flex items-center gap-2">
              <Plus className="w-5 h-5 text-violet-500" /> Buat Kuis Baru
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div>
              <Label className="text-sm text-muted-foreground">Judul Kuis *</Label>
              <Input value={formTitle} onChange={e => setFormTitle(e.target.value)}
                placeholder="Contoh: UTS Pemrograman Web" className="mt-1" />
            </div>
            <div>
              <Label className="text-sm text-muted-foreground">Deskripsi</Label>
              <Textarea value={formDesc} onChange={e => setFormDesc(e.target.value)}
                placeholder="Deskripsi singkat..." className="mt-1" rows={2} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label className="text-sm text-muted-foreground">Kelas *</Label>
                <Select value={formClassId} onValueChange={setFormClassId}>
                  <SelectTrigger className="mt-1"><SelectValue placeholder="Pilih kelas" /></SelectTrigger>
                  <SelectContent>
                    {classes.map(c => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label className="text-sm text-muted-foreground">Batas Waktu (menit)</Label>
                <Input type="number" value={formTimeLimit} onChange={e => setFormTimeLimit(Number(e.target.value))}
                  className="mt-1" min={1} />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label className="text-sm text-muted-foreground">Maks Percobaan</Label>
                <Input type="number" value={formMaxAttempts} onChange={e => setFormMaxAttempts(Number(e.target.value))}
                  className="mt-1" min={1} />
              </div>
              <div>
                <Label className="text-sm text-muted-foreground">Tanggal Selesai</Label>
                <Input type="date" value={formEndDate} onChange={e => setFormEndDate(e.target.value)}
                  className="mt-1" />
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Switch checked={formIsPublished} onCheckedChange={setFormIsPublished} />
              <Label className="text-sm">Publikasikan sekarang</Label>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowCreate(false)}>Batal</Button>
            <Button onClick={handleCreate}
              className="bg-gradient-to-r from-violet-600 to-blue-600 text-white btn-press">
              Buat Kuis
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

/* ─────────── Student View ─────────── */
function StudentQuizView() {
  const { user } = useAuthStore()
  const { setView } = useLMSStore()
  const [quizzes, setQuizzes] = useState<Quiz[]>([])
  const [loading, setLoading] = useState(true)
  const [takingQuiz, setTakingQuiz] = useState<AttemptData | null>(null)
  const [answers, setAnswers] = useState<Record<string, string>>({})
  const [timeLeft, setTimeLeft] = useState(0)
  const [submitting, setSubmitting] = useState(false)
  const [result, setResult] = useState<{ score: number; total: number; responses: { question: string; answer: string; isCorrect: boolean | null; pointsEarned: number; points: number }[] } | null>(null)

  const fetchQuizzes = useCallback(async () => {
    try {
      const res = await fetch('/api/quizzes')
      if (res.ok) {
        const allQuizzes = await res.json()
        // Filter to published quizzes only
        setQuizzes(allQuizzes.filter((q: Quiz) => q.isPublished))
      }
    } catch { /* ignore */ }
    setLoading(false)
  }, [])

  useEffect(() => {
    const load = async () => {
      await fetchQuizzes()
      setLoading(false)
    }
    load()
  }, [])

  const handleStartQuiz = async (quizId: string) => {
    try {
      const res = await fetch(`/api/quizzes/${quizId}/attempt`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ studentId: user?.id })
      })
      if (res.ok) {
        const data = await res.json()
        setTakingQuiz(data)
        setTimeLeft(data.timeLimit * 60)
        setAnswers({})
        setResult(null)
      } else {
        const err = await res.json()
        alert(err.error || 'Gagal memulai kuis')
      }
    } catch { /* ignore */ }
  }

  const handleSubmit = async (timedOut = false) => {
    if (!takingQuiz) return
    setSubmitting(true)
    try {
      const responses = Object.entries(answers).map(([questionId, answer]) => ({
        questionId, answer
      }))
      const res = await fetch(`/api/quizzes/${takingQuiz.attempt.quizId}/attempt`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          attemptId: takingQuiz.attempt.id,
          responses
        })
      })
      if (res.ok) {
        const data = await res.json()
        const totalPoints = takingQuiz.questions.reduce((s, q) => s + q.points, 0)
        setResult({
          score: data.score || 0,
          total: totalPoints,
          responses: data.responses?.map((r: { question: { question: string; points: number; answer: string }; answer: string; isCorrect: boolean | null; pointsEarned: number }) => ({
            question: r.question.question,
            answer: r.answer,
            isCorrect: r.isCorrect,
            pointsEarned: r.pointsEarned,
            points: r.question.points,
          })) || []
        })
        setTakingQuiz(null)
      }
    } catch { /* ignore */ }
    setSubmitting(false)
  }

  // Timer
  useEffect(() => {
    if (!takingQuiz || timeLeft <= 0) return
    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          // Schedule submission outside of setState
          setTimeout(() => {
            setSubmitting(true)
            const doSubmit = async () => {
              try {
                const responses = Object.entries(answers).map(([questionId, answer]) => ({ questionId, answer }))
                const res = await fetch(`/api/quizzes/${takingQuiz.attempt.quizId}/attempt`, {
                  method: 'PUT',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({ attemptId: takingQuiz.attempt.id, responses })
                })
                if (res.ok) {
                  const data = await res.json()
                  const totalPoints = takingQuiz.questions.reduce((s: number, q: QuizQuestion) => s + q.points, 0)
                  setResult({
                    score: data.score || 0,
                    total: totalPoints,
                    responses: data.responses?.map((r: { question: { question: string; points: number; answer: string }; answer: string; isCorrect: boolean | null; pointsEarned: number }) => ({
                      question: r.question.question, answer: r.answer,
                      isCorrect: r.isCorrect, pointsEarned: r.pointsEarned, points: r.question.points,
                    })) || []
                  })
                  setTakingQuiz(null)
                }
              } catch { /* ignore */ }
              setSubmitting(false)
            }
            doSubmit()
          }, 0)
          return 0
        }
        return prev - 1
      })
    }, 1000)
    return () => clearInterval(timer)
  }, [takingQuiz])

  const formatTime = (s: number) => {
    const m = Math.floor(s / 60)
    const sec = s % 60
    return `${m.toString().padStart(2, '0')}:${sec.toString().padStart(2, '0')}`
  }

  // ─── Taking Quiz View ───
  if (takingQuiz) {
    const { questions } = takingQuiz
    return (
      <div className="space-y-6 animate-fade-in">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold gradient-text">Mengerjakan Kuis</h2>
          <div className={`flex items-center gap-2 px-4 py-2 rounded-xl glass-card ${timeLeft < 60 ? 'border-red-500/50 text-red-500' : ''}`}>
            <Timer className="w-4 h-4" />
            <span className="font-mono font-bold">{formatTime(timeLeft)}</span>
          </div>
        </div>

        <div className="space-y-4">
          {questions.map((q, i) => (
            <div key={q.id} className="glass-card rounded-xl p-5 animate-slide-up"
              style={{ animationDelay: `${i * 50}ms` }}>
              <div className="flex items-center gap-2 mb-3">
                <span className="w-7 h-7 rounded-lg bg-gradient-to-r from-violet-500 to-blue-500 text-white text-xs font-bold flex items-center justify-center">
                  {i + 1}
                </span>
                <Badge variant="outline" className="text-[10px]">
                  {q.type === 'multiple_choice' ? 'Pilihan Ganda' : q.type === 'true_false' ? 'Benar/Salah' : 'Esai'}
                </Badge>
                <span className="text-xs text-muted-foreground ml-auto">{q.points} poin</span>
              </div>
              <p className="text-sm font-medium mb-3">{q.question}</p>

              {q.type === 'multiple_choice' ? (
                <div className="space-y-2">
                  {(() => {
                    try {
                      const opts = JSON.parse(q.options) as string[]
                      return opts.filter(o => o).map((opt, oi) => {
                        const letter = String.fromCharCode(65 + oi)
                        const isSelected = answers[q.id] === letter
                        return (
                          <button key={oi}
                            onClick={() => setAnswers(prev => ({ ...prev, [q.id]: letter }))}
                            className={`w-full text-left p-3 rounded-xl border sidebar-transition text-sm flex items-center gap-3
                              ${isSelected
                                ? 'border-violet-500/50 bg-violet-500/10 text-violet-300'
                                : 'border-border/30 hover:border-violet-500/30 hover:bg-white/5'}`}>
                            <span className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold shrink-0
                              ${isSelected ? 'bg-gradient-to-r from-violet-500 to-blue-500 text-white' : 'bg-muted text-muted-foreground'}`}>
                              {letter}
                            </span>
                            {opt}
                          </button>
                        )
                      })
                    } catch { return null }
                  })()}
                </div>
              ) : q.type === 'true_false' ? (
                <div className="flex gap-3">
                  {['true', 'false'].map(v => {
                    const isSelected = answers[q.id] === v
                    return (
                      <button key={v}
                        onClick={() => setAnswers(prev => ({ ...prev, [q.id]: v }))}
                        className={`flex-1 p-3 rounded-xl border sidebar-transition text-sm flex items-center justify-center gap-2
                          ${isSelected
                            ? v === 'true'
                              ? 'border-green-500/50 bg-green-500/10 text-green-400'
                              : 'border-red-500/50 bg-red-500/10 text-red-400'
                            : 'border-border/30 hover:border-violet-500/30'}`}>
                        {v === 'true' ? <CheckCircle2 className="w-4 h-4" /> : <XCircle className="w-4 h-4" />}
                        {v === 'true' ? 'Benar' : 'Salah'}
                      </button>
                    )
                  })}
                </div>
              ) : (
                <Textarea
                  value={answers[q.id] || ''}
                  onChange={e => setAnswers(prev => ({ ...prev, [q.id]: e.target.value }))}
                  placeholder="Tulis jawaban Anda..." rows={3} />
              )}
            </div>
          ))}
        </div>

        <div className="flex justify-end gap-3">
          <Button variant="outline" onClick={() => { setTakingQuiz(null); setTimeLeft(0) }}>
            Batalkan
          </Button>
          <Button onClick={() => handleSubmit()}
            disabled={submitting}
            className="bg-gradient-to-r from-violet-600 to-blue-600 text-white btn-press">
            {submitting ? <Loader2 className="w-4 h-4 mr-1 animate-spin" /> : <Send className="w-4 h-4 mr-1" />}
            Kumpulkan
          </Button>
        </div>
      </div>
    )
  }

  // ─── Result View ───
  if (result) {
    const percentage = result.total > 0 ? Math.round((result.score / result.total) * 100) : 0
    return (
      <div className="space-y-6 animate-fade-in max-w-2xl mx-auto">
        <div className="glass-card-enhanced noise-bg rounded-2xl p-8 text-center">
          <div className={`w-24 h-24 rounded-full mx-auto mb-4 flex items-center justify-center
            ${percentage >= 70 ? 'bg-gradient-to-r from-green-500 to-emerald-500' : percentage >= 50 ? 'bg-gradient-to-r from-amber-500 to-orange-500' : 'bg-gradient-to-r from-red-500 to-rose-500'}`}>
            <span className="text-3xl font-bold text-white">{percentage}%</span>
          </div>
          <h2 className="text-2xl font-bold gradient-text">Kuis Selesai!</h2>
          <p className="text-muted-foreground mt-2">
            Skor Anda: <span className="font-bold text-foreground">{result.score}</span> / {result.total} poin
          </p>
          <p className="text-sm mt-1">
            {percentage >= 80 ? '🎉 Luar biasa!' : percentage >= 60 ? '👍 Bagus!' : percentage >= 40 ? '📝 Perlu belajar lagi' : '💪 Jangan menyerah!'}
          </p>
        </div>

        <div className="space-y-3">
          <h3 className="font-semibold text-sm text-muted-foreground">Detail Jawaban</h3>
          {result.responses.map((r, i) => (
            <div key={i} className={`glass-card rounded-xl p-4 border-l-4
              ${r.isCorrect === true ? 'border-l-green-500' : r.isCorrect === false ? 'border-l-red-500' : 'border-l-amber-500'}`}>
              <div className="flex items-center gap-2 mb-1">
                <span className="text-xs font-bold">{i + 1}.</span>
                {r.isCorrect === true ? <CheckCircle2 className="w-4 h-4 text-green-500" />
                  : r.isCorrect === false ? <XCircle className="w-4 h-4 text-red-500" />
                  : <AlertTriangle className="w-4 h-4 text-amber-500" />}
                <span className="text-xs text-muted-foreground">{r.pointsEarned}/{r.points} poin</span>
              </div>
              <p className="text-sm">{r.question}</p>
              <p className="text-xs text-muted-foreground mt-1">Jawaban Anda: {r.answer}</p>
            </div>
          ))}
        </div>

        <Button onClick={() => { setResult(null); fetchQuizzes() }}
          className="w-full bg-gradient-to-r from-violet-600 to-blue-600 text-white btn-press">
          Kembali ke Daftar Kuis
        </Button>
      </div>
    )
  }

  // ─── Quiz List View ───
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold gradient-text">Kuis</h2>
        <p className="text-sm text-muted-foreground mt-1">Kerjakan kuis dan ujian yang tersedia</p>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="w-6 h-6 animate-spin text-violet-500" />
        </div>
      ) : quizzes.length === 0 ? (
        <div className="glass-card rounded-xl p-12 text-center">
          <HelpCircle className="w-16 h-16 mx-auto text-muted-foreground/20 mb-4 animate-float" />
          <p className="text-muted-foreground font-medium">Belum ada kuis tersedia</p>
          <p className="text-sm text-muted-foreground/60 mt-1">Kuis yang dipublikasikan akan muncul di sini</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {quizzes.map((quiz, i) => {
            const isExpired = quiz.endDate ? new Date(quiz.endDate) < new Date() : false
            return (
              <div key={quiz.id}
                className="glass-card rounded-xl p-5 ring-on-hover card-hover-lift animate-slide-up"
                style={{ animationDelay: `${i * 80}ms` }}>
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1">
                    <h3 className="font-semibold text-sm">{quiz.title}</h3>
                    <p className="text-xs text-muted-foreground mt-0.5">{quiz.class?.name}</p>
                  </div>
                  <Badge className={`text-[10px] ${isExpired
                    ? 'bg-red-500/10 text-red-500 border-red-500/20'
                    : 'bg-green-500/10 text-green-600 border-green-500/20'}`}>
                    {isExpired ? 'Berakhir' : 'Tersedia'}
                  </Badge>
                </div>
                {quiz.description && (
                  <p className="text-xs text-muted-foreground mb-3 line-clamp-2">{quiz.description}</p>
                )}
                <div className="flex items-center gap-3 text-xs text-muted-foreground mb-4">
                  <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{quiz.timeLimit}m</span>
                  <span className="flex items-center gap-1"><HelpCircle className="w-3 h-3" />{quiz._count?.questions || 0} soal</span>
                  <span className="flex items-center gap-1"><Target className="w-3 h-3" />{quiz.maxAttempts}x percobaan</span>
                </div>
                <Button onClick={() => handleStartQuiz(quiz.id)}
                  disabled={isExpired}
                  className={`w-full btn-press ${isExpired
                    ? 'bg-muted text-muted-foreground'
                    : 'bg-gradient-to-r from-violet-600 to-blue-600 text-white'}`}>
                  <Play className="w-4 h-4 mr-1" /> {isExpired ? 'Kuis Berakhir' : 'Mulai Kuis'}
                </Button>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

/* ─────────── Main Component ─────────── */
export function QuizPage() {
  const { user } = useAuthStore()
  const isStudent = user?.role === 'siswa'

  return isStudent ? <StudentQuizView /> : <TeacherQuizView />
}
