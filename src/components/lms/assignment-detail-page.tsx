'use client'

import { useState, useEffect } from 'react'
import { useAuthStore } from '@/stores/auth-store'
import { useLMSStore } from '@/stores/lms-store'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Textarea } from '@/components/ui/textarea'
import { Input } from '@/components/ui/input'
import { Progress } from '@/components/ui/progress'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import {
  ArrowLeft, ClipboardList, Clock, Trophy, Send, Loader2,
  CheckCircle2, AlertCircle, XCircle, FileText, MessageSquare,
  GraduationCap, BookOpen, ChevronRight, Sparkles,
} from 'lucide-react'
import { useToast } from '@/hooks/use-toast'

export function AssignmentDetailPage() {
  const { user } = useAuthStore()
  const { selectedAssignmentId, setView } = useLMSStore()
  const { toast } = useToast()
  const [assignment, setAssignment] = useState<any>(null)
  const [submission, setSubmission] = useState<any>(null)
  const [grade, setGrade] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [content, setContent] = useState('')
  const [fileUrl, setFileUrl] = useState('')
  const [submitDialogOpen, setSubmitDialogOpen] = useState(false)

  useEffect(() => {
    if (selectedAssignmentId) loadAssignmentData()
  }, [selectedAssignmentId, user])

  const loadAssignmentData = async () => {
    setLoading(true)
    try {
      const [aRes, sRes] = await Promise.all([
        fetch('/api/assignments'),
        fetch('/api/submissions'),
      ])

      if (aRes.ok) {
        const allAssignments = await aRes.json()
        const a = allAssignments.find((a: any) => a.id === selectedAssignmentId)
        setAssignment(a)
      }

      if (sRes.ok) {
        const allSubmissions = await sRes.json()
        const mySubmission = allSubmissions.find(
          (s: any) => s.assignmentId === selectedAssignmentId && s.studentId === user?.id
        )
        setSubmission(mySubmission)

        // Load grade if submission exists
        if (mySubmission) {
          const gRes = await fetch(`/api/grades?studentId=${user?.id}`)
          if (gRes.ok) {
            const allGrades = await gRes.json()
            const myGrade = allGrades.find((g: any) => g.submissionId === mySubmission.id)
            setGrade(myGrade)
          }
        }
      }
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async () => {
    if (!content.trim()) return
    setSubmitting(true)
    try {
      const res = await fetch('/api/submissions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          assignmentId: selectedAssignmentId,
          studentId: user?.id,
          content,
          fileUrl: fileUrl || null,
          status: new Date(assignment.deadline) < new Date() ? 'late' : 'submitted',
        }),
      })

      if (res.ok) {
        toast({ title: 'Berhasil!', description: 'Tugas berhasil dikumpulkan' })
        setContent('')
        setFileUrl('')
        setSubmitDialogOpen(false)
        loadAssignmentData()
      } else {
        const data = await res.json()
        toast({ title: 'Gagal', description: data.error, variant: 'destructive' })
      }
    } catch {
      toast({ title: 'Error', description: 'Terjadi kesalahan', variant: 'destructive' })
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <Loader2 className="w-8 h-8 animate-spin text-violet-500" />
    </div>
  )

  if (!assignment) return (
    <div className="text-center py-16">
      <div className="w-16 h-16 rounded-2xl gradient-primary flex items-center justify-center text-white mx-auto mb-4 animate-float">
        <ClipboardList className="w-8 h-8" />
      </div>
      <p className="text-muted-foreground">Tugas tidak ditemukan</p>
      <Button variant="ghost" onClick={() => setView('assignments')} className="mt-3 text-violet-600 dark:text-violet-400">
        <ArrowLeft className="w-4 h-4 mr-2" /> Kembali ke Daftar Tugas
      </Button>
    </div>
  )

  const deadline = new Date(assignment.deadline)
  const now = new Date()
  const isOverdue = deadline < now
  const daysLeft = Math.ceil((deadline.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))
  const hasSubmitted = !!submission
  const isGraded = grade && submission?.status === 'graded'

  const getUrgencyStyle = () => {
    if (isOverdue) return 'from-red-600 to-rose-500'
    if (daysLeft <= 1) return 'from-red-500 to-orange-500'
    if (daysLeft <= 3) return 'from-amber-500 to-orange-500'
    return 'from-blue-500 to-cyan-500'
  }

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-600 dark:text-green-400'
    if (score >= 60) return 'text-amber-600 dark:text-amber-400'
    return 'text-rose-600 dark:text-rose-400'
  }

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Back button */}
      <Button
        variant="ghost"
        onClick={() => setView('assignments')}
        className="hover:bg-violet-500/10 animate-slide-up"
      >
        <ArrowLeft className="w-4 h-4 mr-2" />
        <span className="bg-gradient-to-r from-violet-600 to-blue-600 bg-clip-text text-transparent">Kembali ke Daftar Tugas</span>
      </Button>

      {/* Assignment Header */}
      <div className={`relative overflow-hidden rounded-2xl bg-gradient-to-r ${getUrgencyStyle()} p-6 animate-slide-up stagger-1`} style={{ animationFillMode: 'forwards', opacity: 0 }}>
        {/* Wave bottom */}
        <div className="absolute bottom-0 left-0 right-0">
          <svg viewBox="0 0 1440 60" className="w-full h-8" preserveAspectRatio="none">
            <path d="M0,30 C360,60 720,0 1080,30 C1260,45 1380,15 1440,30 L1440,60 L0,60 Z" className="fill-background/10" />
          </svg>
        </div>

        <div className="relative z-10">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-xl bg-white/20 backdrop-blur-sm flex items-center justify-center border border-white/20 shrink-0">
                <ClipboardList className="w-6 h-6 text-white" />
              </div>
              <div>
                <h2 className="text-xl sm:text-2xl font-bold text-white">{assignment.title}</h2>
                <div className="flex items-center gap-3 mt-2 text-sm text-white/70 flex-wrap">
                  {assignment.class && (
                    <span className="flex items-center gap-1"><BookOpen className="w-3.5 h-3.5" /> {assignment.class.name}</span>
                  )}
                  {assignment.subject && (
                    <span className="flex items-center gap-1"><Sparkles className="w-3.5 h-3.5" /> {assignment.subject.name}</span>
                  )}
                </div>
              </div>
            </div>
            <div className="text-right shrink-0">
              <Badge className={`text-xs px-2.5 h-6 border-0 ${
                isOverdue ? 'bg-red-500/30 text-white' :
                daysLeft <= 3 ? 'bg-amber-500/30 text-white' :
                'bg-white/20 text-white'
              }`}>
                {isOverdue ? 'Deadline Lewat' : daysLeft <= 0 ? 'Hari Ini' : `${daysLeft} hari lagi`}
              </Badge>
            </div>
          </div>
        </div>
      </div>

      {/* Assignment Details Card */}
      <div className="glass-card-enhanced noise-bg rounded-2xl p-6 animate-slide-up stagger-2" style={{ animationFillMode: 'forwards', opacity: 0 }}>
        <div className="flex items-center gap-2 mb-4">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-500 to-blue-500 flex items-center justify-center">
            <FileText className="w-4 h-4 text-white" />
          </div>
          <h3 className="font-semibold text-foreground">Deskripsi Tugas</h3>
        </div>
        <div className="prose prose-sm dark:prose-invert max-w-none">
          <p className="text-sm text-foreground/80 whitespace-pre-wrap leading-relaxed">{assignment.description}</p>
        </div>

        {/* Assignment Meta */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6 pt-4 border-t border-border/20">
          <div className="glass-card rounded-xl p-3 text-center">
            <Clock className="w-4 h-4 text-muted-foreground mx-auto mb-1" />
            <p className="text-xs text-muted-foreground">Deadline</p>
            <p className="text-sm font-semibold text-foreground">{deadline.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}</p>
          </div>
          <div className="glass-card rounded-xl p-3 text-center">
            <Trophy className="w-4 h-4 text-amber-500 mx-auto mb-1" />
            <p className="text-xs text-muted-foreground">Skor Maks</p>
            <p className="text-sm font-semibold text-foreground">{assignment.maxScore}</p>
          </div>
          <div className="glass-card rounded-xl p-3 text-center">
            <GraduationCap className="w-4 h-4 text-blue-500 mx-auto mb-1" />
            <p className="text-xs text-muted-foreground">Dibuat oleh</p>
            <p className="text-sm font-semibold text-foreground">{assignment.creator?.name || 'Guru'}</p>
          </div>
          <div className="glass-card rounded-xl p-3 text-center">
            <MessageSquare className="w-4 h-4 text-cyan-500 mx-auto mb-1" />
            <p className="text-xs text-muted-foreground">Pengumpulan</p>
            <p className="text-sm font-semibold text-foreground">{assignment._count?.submissions || 0} siswa</p>
          </div>
        </div>
      </div>

      {/* Submission Status / Grade Result */}
      {hasSubmitted ? (
        <div className="glass-card-enhanced noise-bg rounded-2xl p-6 animate-slide-up stagger-3" style={{ animationFillMode: 'forwards', opacity: 0 }}>
          <div className="flex items-center gap-2 mb-4">
            <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${
              isGraded ? 'bg-gradient-to-br from-green-500 to-green-600' : 'bg-gradient-to-br from-amber-500 to-orange-500'
            }`}>
              {isGraded ? (
                <CheckCircle2 className="w-4 h-4 text-white" />
              ) : (
                <Clock className="w-4 h-4 text-white" />
              )}
            </div>
            <h3 className="font-semibold text-foreground">
              {isGraded ? 'Tugas Dinilai' : 'Menunggu Penilaian'}
            </h3>
          </div>

          {/* Grade display */}
          {isGraded && grade && (
            <div className="mb-4 p-4 glass-card rounded-xl">
              <div className="flex items-center gap-4 mb-3">
                <div className={`w-16 h-16 rounded-xl flex items-center justify-center shadow-lg ${
                  grade.score >= 80 ? 'bg-gradient-to-br from-green-500 to-green-600' :
                  grade.score >= 60 ? 'bg-gradient-to-br from-amber-500 to-orange-500' :
                  'bg-gradient-to-br from-rose-500 to-red-600'
                }`}>
                  <span className="text-xl font-bold text-white">{grade.score}</span>
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-foreground">Nilai Anda</p>
                  <p className="text-xs text-muted-foreground">Skor maks: {assignment.maxScore}</p>
                  <div className="mt-2">
                    <Progress
                      value={(grade.score / assignment.maxScore) * 100}
                      className="h-2 progress-bar-animated"
                    />
                  </div>
                  <p className={`text-sm font-semibold mt-1 ${getScoreColor(grade.score)}`}>
                    {grade.score >= 80 ? '🎉 Sangat Baik!' : grade.score >= 60 ? '👍 Cukup Baik' : '💪 Perlu Perbaikan'}
                  </p>
                </div>
              </div>
              {grade.feedback && (
                <div className="mt-3 p-3 rounded-xl bg-violet-500/5 dark:bg-violet-500/10 border border-violet-500/10">
                  <p className="text-xs font-medium text-violet-600 dark:text-violet-400 mb-1">Feedback dari Guru:</p>
                  <p className="text-sm text-foreground/80">{grade.feedback}</p>
                </div>
              )}
            </div>
          )}

          {/* Submitted content */}
          <div className="p-3 glass-card rounded-xl">
            <p className="text-xs font-medium text-muted-foreground mb-1">Jawaban Anda:</p>
            <p className="text-sm text-foreground/80 whitespace-pre-wrap">{submission.content}</p>
            <div className="flex items-center gap-2 mt-2 text-[10px] text-muted-foreground">
              <Clock className="w-3 h-3" />
              <span>Dikumpulkan: {new Date(submission.submittedAt).toLocaleString('id-ID')}</span>
              <Badge variant="outline" className="text-[9px] px-1.5 h-4 border-0 bg-blue-100 text-blue-700 dark:bg-blue-500/20 dark:text-blue-400">
                {submission.status === 'graded' ? 'Dinilai' : submission.status === 'late' ? 'Terlambat' : 'Terkirim'}
              </Badge>
            </div>
          </div>
        </div>
      ) : (
        /* Submit Form */
        <div className="glass-card-enhanced noise-bg rounded-2xl p-6 animate-slide-up stagger-3" style={{ animationFillMode: 'forwards', opacity: 0 }}>
          <div className="flex items-center gap-2 mb-4">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center">
              <Send className="w-4 h-4 text-white" />
            </div>
            <h3 className="font-semibold text-foreground">Kumpulkan Tugas</h3>
          </div>

          {isOverdue ? (
            <div className="p-4 rounded-xl bg-red-500/5 border border-red-500/10 mb-4 flex items-center gap-3">
              <XCircle className="w-5 h-5 text-red-500 shrink-0" />
              <div>
                <p className="text-sm font-medium text-red-600 dark:text-red-400">Deadline sudah lewat</p>
                <p className="text-xs text-red-500/70">Anda masih bisa mengumpulkan, namun akan ditandai sebagai terlambat</p>
              </div>
            </div>
          ) : (
            <div className="p-3 rounded-xl bg-amber-500/5 border border-amber-500/10 mb-4 flex items-center gap-3">
              <AlertCircle className="w-5 h-5 text-amber-500 shrink-0" />
              <div>
                <p className="text-sm font-medium text-amber-600 dark:text-amber-400">
                  {daysLeft === 0 ? 'Deadline hari ini!' : `${daysLeft} hari lagi`}
                </p>
                <p className="text-xs text-amber-500/70">Pastikan untuk mengumpulkan sebelum deadline</p>
              </div>
            </div>
          )}

          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium text-foreground mb-1.5 block">Jawaban / Esai</label>
              <Textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Tulis jawaban Anda di sini..."
                rows={6}
                className="glass focus:border-violet-500 focus:ring-violet-500/20 resize-y"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-foreground mb-1.5 block">Link File (opsional)</label>
              <Input
                value={fileUrl}
                onChange={(e) => setFileUrl(e.target.value)}
                placeholder="https://docs.google.com/..."
                className="glass focus:border-violet-500 focus:ring-violet-500/20"
              />
              <p className="text-[10px] text-muted-foreground/50 mt-1">Masukkan link Google Docs, PDF, atau file lainnya</p>
            </div>

            <div className="flex justify-end gap-3">
              <Button
                variant="outline"
                onClick={() => setView('assignments')}
                className="glass hover:bg-white/10"
              >
                Batal
              </Button>
              <Button
                onClick={() => setSubmitDialogOpen(true)}
                disabled={!content.trim()}
                className="gradient-primary text-white btn-press hover:opacity-90"
              >
                <Send className="w-4 h-4 mr-2" />
                Kumpulkan
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Submit Confirmation Dialog */}
      <Dialog open={submitDialogOpen} onOpenChange={setSubmitDialogOpen}>
        <DialogContent className="glass-strong rounded-2xl border-white/20 max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg gradient-primary flex items-center justify-center text-white">
                <Send className="w-4 h-4" />
              </div>
              <span className="gradient-text">Konfirmasi Pengumpulan</span>
            </DialogTitle>
          </DialogHeader>
          <div className="py-4">
            <p className="text-sm text-muted-foreground mb-3">
              Apakah Anda yakin ingin mengumpulkan tugas ini?
            </p>
            <div className="glass-card rounded-xl p-3 space-y-2">
              <div className="flex items-center gap-2">
                <ClipboardList className="w-4 h-4 text-violet-500" />
                <span className="text-sm font-medium text-foreground">{assignment.title}</span>
              </div>
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <Clock className="w-3 h-3" />
                <span>Deadline: {deadline.toLocaleString('id-ID')}</span>
              </div>
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <Trophy className="w-3 h-3" />
                <span>Skor maks: {assignment.maxScore}</span>
              </div>
            </div>
            {isOverdue && (
              <div className="mt-3 p-2 rounded-lg bg-red-500/5 border border-red-500/10">
                <p className="text-xs text-red-500">⚠️ Pengumpulan terlambat akan ditandai</p>
              </div>
            )}
          </div>
          <div className="flex justify-end gap-3">
            <Button variant="outline" onClick={() => setSubmitDialogOpen(false)} className="glass hover:bg-white/10">
              Batal
            </Button>
            <Button
              onClick={handleSubmit}
              disabled={submitting}
              className="gradient-primary text-white btn-press hover:opacity-90"
            >
              {submitting ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Send className="w-4 h-4 mr-2" />}
              Ya, Kumpulkan
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
