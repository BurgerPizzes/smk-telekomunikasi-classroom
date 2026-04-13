'use client'

import { useState, useEffect } from 'react'
import { useAuthStore } from '@/stores/auth-store'
import { useLMSStore } from '@/stores/lms-store'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import {
  ArrowLeft, School, Users, FileText, ClipboardList, MessageSquare,
  Plus, Video, File, Type, ExternalLink, Clock, Copy, Loader2,
  Send, GraduationCap, CheckCircle2, AlertCircle, Pencil, Reply,
  Sparkles, BookOpen, Trophy, Trash2, Activity,
} from 'lucide-react'
import { useToast } from '@/hooks/use-toast'

export function ClassDetailPage() {
  const { user } = useAuthStore()
  const { selectedClassId, setSelectedClassId, setView } = useLMSStore()
  const { toast } = useToast()
  const [classData, setClassData] = useState<any>(null)
  const [materials, setMaterials] = useState<any[]>([])
  const [assignments, setAssignments] = useState<any[]>([])
  const [discussions, setDiscussions] = useState<any[]>([])
  const [members, setMembers] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  // Material dialog
  const [materialDialogOpen, setMaterialDialogOpen] = useState(false)
  const [materialForm, setMaterialForm] = useState({ title: '', content: '', fileUrl: '', videoUrl: '', type: 'text', subjectId: '' })
  const [saving, setSaving] = useState(false)

  // Assignment dialog
  const [assignmentDialogOpen, setAssignmentDialogOpen] = useState(false)
  const [assignmentForm, setAssignmentForm] = useState({ title: '', description: '', deadline: '', subjectId: '', maxScore: '100' })

  // Discussion
  const [newDiscussion, setNewDiscussion] = useState('')
  const [newDiscussionTitle, setNewDiscussionTitle] = useState('')
  const [replyingTo, setReplyingTo] = useState<string | null>(null)
  const [replyContent, setReplyContent] = useState('')

  // Subjects
  const [subjects, setSubjects] = useState<any[]>([])

  useEffect(() => {
    if (selectedClassId) loadClassData()
  }, [selectedClassId])

  const loadClassData = async () => {
    setLoading(true)
    try {
      const [cRes, mRes, aRes, dRes, sRes] = await Promise.all([
        fetch('/api/classes'),
        fetch(`/api/materials?classId=${selectedClassId}`),
        fetch(`/api/assignments?classId=${selectedClassId}`),
        fetch(`/api/discussions?classId=${selectedClassId}&parentId=null`),
        fetch('/api/subjects'),
      ])

      if (cRes.ok) {
        const allClasses = await cRes.json()
        const cls = allClasses.find((c: any) => c.id === selectedClassId)
        setClassData(cls)
        setMembers(cls?.members || [])
      }
      if (mRes.ok) setMaterials(await mRes.json())
      if (aRes.ok) setAssignments(await aRes.json())
      if (dRes.ok) setDiscussions(await dRes.json())
      if (sRes.ok) setSubjects(await sRes.json())
    } catch (e) { console.error(e) }
    finally { setLoading(false) }
  }

  const copyJoinCode = () => {
    if (!classData) return
    navigator.clipboard.writeText(classData.joinCode)
    toast({ title: 'Disalin!', description: `Kode kelas ${classData.joinCode} telah disalin` })
  }

  const handleAddMaterial = async () => {
    setSaving(true)
    try {
      const res = await fetch('/api/materials', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...materialForm, classId: selectedClassId, uploaderId: user?.id, subjectId: materialForm.subjectId || null }),
      })
      if (res.ok) {
        toast({ title: 'Berhasil', description: 'Materi berhasil ditambahkan' })
        loadClassData()
        setMaterialDialogOpen(false)
        setMaterialForm({ title: '', content: '', fileUrl: '', videoUrl: '', type: 'text', subjectId: '' })
      } else {
        const data = await res.json()
        toast({ title: 'Gagal', description: data.error, variant: 'destructive' })
      }
    } catch (e) {
      toast({ title: 'Error', description: 'Terjadi kesalahan', variant: 'destructive' })
    } finally { setSaving(false) }
  }

  const handleAddAssignment = async () => {
    setSaving(true)
    try {
      const res = await fetch('/api/assignments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...assignmentForm, classId: selectedClassId, creatorId: user?.id, subjectId: assignmentForm.subjectId || null, maxScore: parseFloat(assignmentForm.maxScore) }),
      })
      if (res.ok) {
        toast({ title: 'Berhasil', description: 'Tugas berhasil dibuat' })
        loadClassData()
        setAssignmentDialogOpen(false)
        setAssignmentForm({ title: '', description: '', deadline: '', subjectId: '', maxScore: '100' })
      } else {
        const data = await res.json()
        toast({ title: 'Gagal', description: data.error, variant: 'destructive' })
      }
    } catch (e) {
      toast({ title: 'Error', description: 'Terjadi kesalahan', variant: 'destructive' })
    } finally { setSaving(false) }
  }

  const handleNewDiscussion = async () => {
    if (!newDiscussion.trim()) return
    setSaving(true)
    try {
      const res = await fetch('/api/discussions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: newDiscussionTitle || null, content: newDiscussion, classId: selectedClassId, authorId: user?.id }),
      })
      if (res.ok) {
        toast({ title: 'Berhasil', description: 'Diskusi berhasil dibuat' })
        setNewDiscussion('')
        setNewDiscussionTitle('')
        loadClassData()
      }
    } catch (e) {
      toast({ title: 'Error', description: 'Terjadi kesalahan', variant: 'destructive' })
    } finally { setSaving(false) }
  }

  const handleReply = async (parentId: string) => {
    if (!replyContent.trim()) return
    setSaving(true)
    try {
      const res = await fetch('/api/discussions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: replyContent, classId: selectedClassId, authorId: user?.id, parentId }),
      })
      if (res.ok) {
        toast({ title: 'Berhasil', description: 'Balasan terkirim' })
        setReplyingTo(null)
        setReplyContent('')
        loadClassData()
      }
    } catch (e) {
      toast({ title: 'Error', description: 'Terjadi kesalahan', variant: 'destructive' })
    } finally { setSaving(false) }
  }

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'video': return (
        <div className="w-10 h-10 rounded-xl bg-gradient-to-r from-rose-500 to-pink-400 flex items-center justify-center text-white">
          <Video className="w-5 h-5" />
        </div>
      )
      case 'pdf': return (
        <div className="w-10 h-10 rounded-xl bg-gradient-to-r from-amber-500 to-orange-400 flex items-center justify-center text-white">
          <File className="w-5 h-5" />
        </div>
      )
      default: return (
        <div className="w-10 h-10 rounded-xl gradient-primary flex items-center justify-center text-white">
          <Type className="w-5 h-5" />
        </div>
      )
    }
  }

  const getTypeBadge = (type: string) => {
    switch (type) {
      case 'video': return 'bg-rose-100 text-rose-800 dark:bg-rose-500/20 dark:text-rose-400'
      case 'pdf': return 'bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-400'
      default: return 'bg-violet-100 text-violet-800 dark:bg-violet-500/20 dark:text-violet-400'
    }
  }

  const getSubjectGradient = (type: string) => {
    switch (type) {
      case 'PPLG': return 'from-violet-500 to-blue-500'
      case 'Normatif': return 'from-amber-500 to-orange-500'
      case 'Adaptif': return 'from-cyan-500 to-blue-500'
      default: return 'from-gray-500 to-gray-600'
    }
  }

  const getDeadlineBadge = (deadline: string) => {
    const now = new Date()
    const dl = new Date(deadline)
    const diff = dl.getTime() - now.getTime()
    if (diff < 0) return <Badge className="bg-rose-100 text-rose-800 dark:bg-rose-500/20 dark:text-rose-400">Deadline lewat</Badge>
    if (diff < 3 * 24 * 60 * 60 * 1000) return <Badge className="bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-400">{Math.ceil(diff / (24*60*60*1000))} hari lagi</Badge>
    return <Badge className="bg-green-100 text-green-800 dark:bg-green-500/20 dark:text-green-400">{Math.ceil(diff / (24*60*60*1000))} hari lagi</Badge>
  }

  const getRoleBadge = (role: string) => {
    switch (role) {
      case 'guru': return 'bg-violet-100 text-violet-800 dark:bg-violet-500/20 dark:text-violet-400'
      default: return 'bg-cyan-100 text-cyan-800 dark:bg-cyan-500/20 dark:text-cyan-400'
    }
  }

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <Loader2 className="w-8 h-8 animate-spin text-violet-500" />
    </div>
  )
  if (!classData) return (
    <div className="text-center py-16">
      <div className="w-16 h-16 rounded-2xl gradient-primary flex items-center justify-center text-white mx-auto mb-4 animate-float">
        <School className="w-8 h-8" />
      </div>
      <p className="text-muted-foreground">Kelas tidak ditemukan</p>
    </div>
  )

  return (
    <div className="space-y-6">
      {/* Back button */}
      <Button
        variant="ghost"
        onClick={() => { setSelectedClassId(null); setView('classes') }}
        className="hover:bg-violet-500/10 animate-slide-up"
      >
        <ArrowLeft className="w-4 h-4 mr-2" />
        <span className="bg-gradient-to-r from-violet-600 to-blue-600 bg-clip-text text-transparent">Kembali ke Daftar Kelas</span>
      </Button>

      {/* Class Header */}
      <div className={`bg-gradient-to-r ${getSubjectGradient(classData.subjectType)} rounded-2xl p-6 text-white animate-slide-up stagger-1`}>
        <div className="flex items-start justify-between flex-wrap gap-4">
          <div>
            <h2 className="text-2xl font-bold">{classData.name}</h2>
            <p className="text-white/80 mt-1">{classData.description || 'Tidak ada deskripsi'}</p>
            <div className="flex items-center gap-4 mt-3 text-sm text-white/70 flex-wrap">
              <span className="flex items-center gap-1"><School className="w-3.5 h-3.5" /> {classData.academicYear}</span>
              <span>Semester {classData.semester}</span>
              <span className="flex items-center gap-1"><Users className="w-3.5 h-3.5" /> {members.length} anggota</span>
            </div>
          </div>
          <div className="text-right">
            <button
              onClick={copyJoinCode}
              className="px-4 py-2 bg-white/20 hover:bg-white/30 rounded-xl text-sm font-mono tracking-wider transition-colors glass backdrop-blur-sm"
            >
              <Copy className="w-3.5 h-3.5 inline mr-2" />
              {classData.joinCode}
            </button>
            <p className="text-xs text-white/60 mt-1">Klik untuk salin kode</p>
          </div>
        </div>
        {/* Quick stats */}
        <div className="flex gap-6 mt-6 flex-wrap">
          <div className="flex items-center gap-2 bg-white/10 rounded-lg px-3 py-1.5">
            <FileText className="w-4 h-4" />
            <span className="text-sm">{materials.length} Materi</span>
          </div>
          <div className="flex items-center gap-2 bg-white/10 rounded-lg px-3 py-1.5">
            <ClipboardList className="w-4 h-4" />
            <span className="text-sm">{assignments.length} Tugas</span>
          </div>
          <div className="flex items-center gap-2 bg-white/10 rounded-lg px-3 py-1.5">
            <MessageSquare className="w-4 h-4" />
            <span className="text-sm">{discussions.length} Diskusi</span>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="stream" className="space-y-4 animate-slide-up stagger-2">
        <TabsList className="glass p-1">
          <TabsTrigger value="stream" className="data-[state=active]:gradient-primary data-[state=active]:text-white transition-all">
            <Activity className="w-4 h-4 mr-2" /> Stream
          </TabsTrigger>
          <TabsTrigger value="materials" className="data-[state=active]:gradient-primary data-[state=active]:text-white transition-all">
            <FileText className="w-4 h-4 mr-2" /> Materi
          </TabsTrigger>
          <TabsTrigger value="assignments" className="data-[state=active]:gradient-primary data-[state=active]:text-white transition-all">
            <ClipboardList className="w-4 h-4 mr-2" /> Tugas
          </TabsTrigger>
          <TabsTrigger value="discussions" className="data-[state=active]:gradient-primary data-[state=active]:text-white transition-all">
            <MessageSquare className="w-4 h-4 mr-2" /> Diskusi
          </TabsTrigger>
          <TabsTrigger value="members" className="data-[state=active]:gradient-primary data-[state=active]:text-white transition-all">
            <Users className="w-4 h-4 mr-2" /> Anggota
          </TabsTrigger>
        </TabsList>

        {/* Stream Tab */}
        <TabsContent value="stream" className="space-y-4">
          {(() => {
            // Combine all activities into a single timeline
            type FeedItem = {
              id: string
              type: 'material' | 'assignment' | 'discussion'
              title: string
              description: string
              author: string
              date: Date
              icon: any
              iconBg: string
              extra?: string
            }

            const feedItems: FeedItem[] = [
              ...materials.map((m: any) => ({
                id: `m-${m.id}`,
                type: 'material' as const,
                title: m.title,
                description: m.content || (m.type === 'video' ? 'Video pembelajaran' : m.type === 'pdf' ? 'Dokumen PDF' : 'Materi teks'),
                author: m.uploader?.name || 'Guru',
                date: new Date(m.createdAt),
                icon: m.type === 'video' ? Video : m.type === 'pdf' ? File : FileText,
                iconBg: m.type === 'video' ? 'from-rose-500 to-pink-500' : m.type === 'pdf' ? 'from-amber-500 to-orange-500' : 'from-violet-500 to-blue-500',
                extra: m.type === 'video' ? 'Video' : m.type === 'pdf' ? 'PDF' : 'Teks',
              })),
              ...assignments.map((a: any) => ({
                id: `a-${a.id}`,
                type: 'assignment' as const,
                title: a.title,
                description: `Deadline: ${new Date(a.deadline).toLocaleDateString('id-ID')} • Skor: ${a.maxScore}`,
                author: a.creator?.name || 'Guru',
                date: new Date(a.createdAt),
                icon: ClipboardList,
                iconBg: 'from-blue-500 to-cyan-500',
                extra: `${a._count?.submissions || 0} pengumpulan`,
              })),
              ...discussions.map((d: any) => ({
                id: `d-${d.id}`,
                type: 'discussion' as const,
                title: d.title || 'Diskusi',
                description: d.content,
                author: d.author?.name || 'User',
                date: new Date(d.createdAt),
                icon: MessageSquare,
                iconBg: 'from-cyan-500 to-blue-500',
                extra: `${d._count?.replies || 0} balasan`,
              })),
            ]

            // Sort by date, newest first
            feedItems.sort((a, b) => b.date.getTime() - a.date.getTime())

            if (feedItems.length === 0) {
              return (
                <div className="glass-card p-12 text-center animate-fade-in">
                  <div className="w-14 h-14 rounded-2xl gradient-primary flex items-center justify-center text-white mx-auto mb-3 animate-float">
                    <Activity className="w-7 h-7" />
                  </div>
                  <p className="text-muted-foreground">Belum ada aktivitas di kelas ini</p>
                </div>
              )
            }

            const getTypeBadge = (type: string) => {
              switch (type) {
                case 'material': return 'bg-violet-100 text-violet-700 dark:bg-violet-500/20 dark:text-violet-400'
                case 'assignment': return 'bg-blue-100 text-blue-700 dark:bg-blue-500/20 dark:text-blue-400'
                case 'discussion': return 'bg-cyan-100 text-cyan-700 dark:bg-cyan-500/20 dark:text-cyan-400'
                default: return 'bg-gray-100 text-gray-700'
              }
            }

            const getTypeLabel = (type: string) => {
              switch (type) {
                case 'material': return 'Materi'
                case 'assignment': return 'Tugas'
                case 'discussion': return 'Diskusi'
                default: return type
              }
            }

            const formatRelativeTime = (date: Date) => {
              const now = new Date()
              const diffMs = now.getTime() - date.getTime()
              const diffMins = Math.floor(diffMs / 60000)
              const diffHours = Math.floor(diffMs / 3600000)
              const diffDays = Math.floor(diffMs / 86400000)
              if (diffMins < 1) return 'Baru saja'
              if (diffMins < 60) return `${diffMins} menit lalu`
              if (diffHours < 24) return `${diffHours} jam lalu`
              if (diffDays < 7) return `${diffDays} hari lalu`
              return date.toLocaleDateString('id-ID')
            }

            return (
              <div className="relative">
                {/* Timeline line */}
                <div className="absolute left-[23px] top-0 bottom-0 w-px bg-gradient-to-b from-violet-500/30 via-blue-500/20 to-transparent" />

                <div className="space-y-3">
                  {feedItems.map((item, idx) => {
                    const Icon = item.icon
                    return (
                      <div
                        key={item.id}
                        className={`relative flex gap-4 animate-slide-in-left`}
                        style={{ animationDelay: `${idx * 80}ms`, animationFillMode: 'forwards', opacity: 0 }}
                      >
                        {/* Timeline dot */}
                        <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${item.iconBg} flex items-center justify-center shrink-0 shadow-md z-10`}>
                          <Icon className="w-4 h-4 text-white" />
                        </div>

                        {/* Content card */}
                        <div className="flex-1 glass-card rounded-xl p-4 card-hover-lift ring-on-hover">
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2 mb-1">
                                <Badge variant="outline" className={`text-[9px] px-1.5 h-4 border-0 ${getTypeBadge(item.type)}`}>
                                  {getTypeLabel(item.type)}
                                </Badge>
                                <span className="text-[10px] text-muted-foreground">{formatRelativeTime(item.date)}</span>
                              </div>
                              <h4 className="text-sm font-semibold text-foreground truncate">{item.title}</h4>
                              <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2">{item.description}</p>
                            </div>
                            {item.extra && (
                              <Badge variant="outline" className="text-[9px] px-1.5 h-4 shrink-0">{item.extra}</Badge>
                            )}
                          </div>
                          <div className="flex items-center gap-1.5 mt-2 text-[10px] text-muted-foreground">
                            <span>oleh {item.author}</span>
                          </div>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>
            )
          })()}
        </TabsContent>

        {/* Materials Tab */}
        <TabsContent value="materials" className="space-y-4">
          {(user?.role === 'admin' || user?.role === 'guru') && (
            <div className="flex justify-end">
              <Button onClick={() => setMaterialDialogOpen(true)} className="gradient-primary text-white btn-press hover:opacity-90">
                <Plus className="w-4 h-4 mr-2" /> Tambah Materi
              </Button>
            </div>
          )}
          {materials.length === 0 ? (
            <div className="glass-card p-12 text-center animate-fade-in">
              <div className="w-14 h-14 rounded-2xl gradient-primary flex items-center justify-center text-white mx-auto mb-3 animate-float">
                <FileText className="w-7 h-7" />
              </div>
              <p className="text-muted-foreground">Belum ada materi di kelas ini</p>
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 gap-3">
              {materials.map((m: any, i: number) => (
                <div key={m.id} className={`glass-card hover-lift p-4 animate-slide-up stagger-${Math.min(i + 1, 8)}`}>
                  <div className="flex items-start gap-3">
                    {getTypeIcon(m.type)}
                    <div className="flex-1 min-w-0">
                      <h4 className="font-medium text-sm">{m.title}</h4>
                      {m.content && <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{m.content}</p>}
                      <div className="flex items-center gap-2 mt-2 flex-wrap">
                        <Badge className={`${getTypeBadge(m.type)} text-[10px]`}>{m.type === 'text' ? 'Teks' : m.type === 'pdf' ? 'PDF' : 'Video'}</Badge>
                        {m.subject && (
                          <span className="text-xs text-muted-foreground flex items-center gap-1">
                            <Sparkles className="w-3 h-3 text-cyan-500" /> {m.subject.name}
                          </span>
                        )}
                        <span className="text-xs text-muted-foreground">{m.uploader?.name}</span>
                      </div>
                      {m.videoUrl && (
                        <Button variant="link" size="sm" className="text-xs text-violet-600 dark:text-violet-400 p-0 h-auto mt-1 hover:text-violet-500" onClick={() => window.open(m.videoUrl, '_blank')}>
                          <ExternalLink className="w-3 h-3 mr-1" /> Buka Video
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </TabsContent>

        {/* Assignments Tab */}
        <TabsContent value="assignments" className="space-y-4">
          {(user?.role === 'admin' || user?.role === 'guru') && (
            <div className="flex justify-end">
              <Button onClick={() => setAssignmentDialogOpen(true)} className="gradient-primary text-white btn-press hover:opacity-90">
                <Plus className="w-4 h-4 mr-2" /> Buat Tugas
              </Button>
            </div>
          )}
          {assignments.length === 0 ? (
            <div className="glass-card p-12 text-center animate-fade-in">
              <div className="w-14 h-14 rounded-2xl gradient-primary flex items-center justify-center text-white mx-auto mb-3 animate-float">
                <ClipboardList className="w-7 h-7" />
              </div>
              <p className="text-muted-foreground">Belum ada tugas di kelas ini</p>
            </div>
          ) : (
            <div className="space-y-3">
              {assignments.map((a: any, i: number) => (
                <div
                  key={a.id}
                  className={`glass-card hover-lift p-4 cursor-pointer animate-slide-up stagger-${Math.min(i + 1, 8)}`}
                  onClick={() => { useLMSStore.setState({ selectedAssignmentId: a.id, currentView: 'assignment-detail' }) }}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3">
                      <div className="w-10 h-10 rounded-xl bg-gradient-to-r from-blue-500 to-cyan-400 flex items-center justify-center text-white shrink-0">
                        <ClipboardList className="w-5 h-5" />
                      </div>
                      <div>
                        <h4 className="font-medium text-sm">{a.title}</h4>
                        <p className="text-xs text-muted-foreground mt-0.5 line-clamp-1">{a.description}</p>
                      </div>
                    </div>
                    {getDeadlineBadge(a.deadline)}
                  </div>
                  <div className="flex items-center gap-3 mt-3 ml-13 text-xs text-muted-foreground flex-wrap">
                    <span className="flex items-center gap-1"><Trophy className="w-3 h-3" /> Skor: {a.maxScore}</span>
                    {a.subject && (
                      <Badge variant="outline" className="text-[10px] border-violet-500/30 text-violet-600 dark:text-violet-400">
                        <Sparkles className="w-3 h-3 mr-1" /> {a.subject.name}
                      </Badge>
                    )}
                    {(user?.role === 'guru' || user?.role === 'admin') && (
                      <span className="flex items-center gap-1"><Users className="w-3 h-3" /> {a._count?.submissions || 0} pengumpulan</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </TabsContent>

        {/* Discussions Tab */}
        <TabsContent value="discussions" className="space-y-4">
          {/* New discussion input */}
          <div className="glass-card p-4">
            <div className="space-y-3">
              <Input
                value={newDiscussionTitle}
                onChange={e => setNewDiscussionTitle(e.target.value)}
                placeholder="Topik diskusi (opsional)"
                className="text-sm glass focus:border-violet-500 focus:ring-violet-500/20"
              />
              <div className="flex gap-2">
                <Textarea
                  value={newDiscussion}
                  onChange={e => setNewDiscussion(e.target.value)}
                  placeholder="Mulai diskusi baru..."
                  rows={2}
                  className="text-sm glass focus:border-violet-500 focus:ring-violet-500/20"
                />
                <Button
                  onClick={handleNewDiscussion}
                  disabled={saving || !newDiscussion.trim()}
                  className="gradient-primary text-white btn-press hover:opacity-90 shrink-0 self-end"
                >
                  <Send className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </div>

          {discussions.length === 0 ? (
            <div className="glass-card p-12 text-center animate-fade-in">
              <div className="w-14 h-14 rounded-2xl gradient-primary flex items-center justify-center text-white mx-auto mb-3 animate-float">
                <MessageSquare className="w-7 h-7" />
              </div>
              <p className="text-muted-foreground">Belum ada diskusi</p>
            </div>
          ) : (
            <div className="space-y-2">
              {discussions.map((d: any) => (
                <DiscussionThread
                  key={d.id}
                  discussion={d}
                  user={user}
                  replyingTo={replyingTo}
                  replyContent={replyContent}
                  setReplyingTo={setReplyingTo}
                  setReplyContent={setReplyContent}
                  handleReply={handleReply}
                  saving={saving}
                  onDelete={async (id: string) => {
                    try {
                      const res = await fetch(`/api/discussions?id=${id}`, { method: 'DELETE' })
                      if (res.ok) { toast({ title: 'Berhasil', description: 'Diskusi dihapus' }); loadClassData() }
                    } catch {}
                  }}
                />
              ))}
            </div>
          )}
        </TabsContent>

        {/* Members Tab */}
        <TabsContent value="members">
          <div className="glass-card">
            <div className="divide-y divide-white/5">
              {members.map((m: any, i: number) => (
                <div key={m.id} className={`flex items-center gap-3 p-4 hover:bg-white/5 transition-colors animate-slide-up stagger-${Math.min(i + 1, 8)}`}>
                  <Avatar className="w-9 h-9">
                    <AvatarFallback className="text-xs bg-violet-100 text-violet-700 dark:bg-violet-500/20 dark:text-violet-400">
                      {m.user?.name?.charAt(0)}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1">
                    <p className="text-sm font-medium">{m.user?.name}</p>
                    <p className="text-xs text-muted-foreground">{m.user?.email}</p>
                  </div>
                  <Badge className={getRoleBadge(m.role)}>{m.role === 'guru' ? 'Guru' : 'Siswa'}</Badge>
                </div>
              ))}
            </div>
          </div>
        </TabsContent>
      </Tabs>

      {/* Add Material Dialog */}
      <Dialog open={materialDialogOpen} onOpenChange={setMaterialDialogOpen}>
        <DialogContent className="sm:max-w-lg glass-strong border-white/20">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg gradient-primary flex items-center justify-center text-white">
                <Sparkles className="w-4 h-4" />
              </div>
              <span className="bg-gradient-to-r from-violet-600 to-blue-600 bg-clip-text text-transparent">
                Tambah Materi
              </span>
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2 max-h-[60vh] overflow-y-auto">
            <div className="space-y-2">
              <Label>Judul</Label>
              <Input
                value={materialForm.title}
                onChange={e => setMaterialForm({ ...materialForm, title: e.target.value })}
                placeholder="Judul materi"
                className="glass focus:border-violet-500 focus:ring-violet-500/20"
              />
            </div>
            <div className="space-y-2">
              <Label>Jenis</Label>
              <Select value={materialForm.type} onValueChange={v => setMaterialForm({ ...materialForm, type: v })}>
                <SelectTrigger className="glass focus:border-violet-500 focus:ring-violet-500/20">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="glass">
                  <SelectItem value="text">Teks</SelectItem>
                  <SelectItem value="pdf">PDF</SelectItem>
                  <SelectItem value="video">Video</SelectItem>
                </SelectContent>
              </Select>
            </div>
            {materialForm.type === 'text' && (
              <div className="space-y-2">
                <Label>Konten</Label>
                <Textarea
                  value={materialForm.content}
                  onChange={e => setMaterialForm({ ...materialForm, content: e.target.value })}
                  rows={4}
                  className="glass focus:border-violet-500 focus:ring-violet-500/20"
                />
              </div>
            )}
            {materialForm.type === 'pdf' && (
              <div className="space-y-2">
                <Label>URL PDF</Label>
                <Input
                  value={materialForm.fileUrl}
                  onChange={e => setMaterialForm({ ...materialForm, fileUrl: e.target.value })}
                  className="glass focus:border-violet-500 focus:ring-violet-500/20"
                />
              </div>
            )}
            {materialForm.type === 'video' && (
              <div className="space-y-2">
                <Label>URL Video</Label>
                <Input
                  value={materialForm.videoUrl}
                  onChange={e => setMaterialForm({ ...materialForm, videoUrl: e.target.value })}
                  className="glass focus:border-violet-500 focus:ring-violet-500/20"
                />
              </div>
            )}
            <div className="space-y-2">
              <Label>Mapel (opsional)</Label>
              <Select value={materialForm.subjectId} onValueChange={v => setMaterialForm({ ...materialForm, subjectId: v })}>
                <SelectTrigger className="glass focus:border-violet-500 focus:ring-violet-500/20">
                  <SelectValue placeholder="Pilih Mapel" />
                </SelectTrigger>
                <SelectContent className="glass">
                  <SelectItem value="">Tidak ada</SelectItem>
                  {subjects.map((s: any) => <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setMaterialDialogOpen(false)} className="glass hover:bg-white/10">Batal</Button>
            <Button
              onClick={handleAddMaterial}
              disabled={saving || !materialForm.title}
              className="gradient-primary text-white btn-press hover:opacity-90"
            >
              {saving && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              Tambah
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Add Assignment Dialog */}
      <Dialog open={assignmentDialogOpen} onOpenChange={setAssignmentDialogOpen}>
        <DialogContent className="sm:max-w-lg glass-strong border-white/20">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-r from-blue-500 to-cyan-400 flex items-center justify-center text-white">
                <ClipboardList className="w-4 h-4" />
              </div>
              <span className="bg-gradient-to-r from-blue-600 to-cyan-600 bg-clip-text text-transparent">
                Buat Tugas
              </span>
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2 max-h-[60vh] overflow-y-auto">
            <div className="space-y-2">
              <Label>Judul</Label>
              <Input
                value={assignmentForm.title}
                onChange={e => setAssignmentForm({ ...assignmentForm, title: e.target.value })}
                className="glass focus:border-violet-500 focus:ring-violet-500/20"
              />
            </div>
            <div className="space-y-2">
              <Label>Deskripsi</Label>
              <Textarea
                value={assignmentForm.description}
                onChange={e => setAssignmentForm({ ...assignmentForm, description: e.target.value })}
                rows={3}
                className="glass focus:border-violet-500 focus:ring-violet-500/20"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label>Deadline</Label>
                <Input
                  type="datetime-local"
                  value={assignmentForm.deadline}
                  onChange={e => setAssignmentForm({ ...assignmentForm, deadline: e.target.value })}
                  className="glass focus:border-violet-500 focus:ring-violet-500/20"
                />
              </div>
              <div className="space-y-2">
                <Label>Skor Maks</Label>
                <Input
                  type="number"
                  value={assignmentForm.maxScore}
                  onChange={e => setAssignmentForm({ ...assignmentForm, maxScore: e.target.value })}
                  className="glass focus:border-violet-500 focus:ring-violet-500/20"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Mapel</Label>
              <Select value={assignmentForm.subjectId} onValueChange={v => setAssignmentForm({ ...assignmentForm, subjectId: v })}>
                <SelectTrigger className="glass focus:border-violet-500 focus:ring-violet-500/20">
                  <SelectValue placeholder="Pilih Mapel" />
                </SelectTrigger>
                <SelectContent className="glass">
                  <SelectItem value="">Tidak ada</SelectItem>
                  {subjects.map((s: any) => <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setAssignmentDialogOpen(false)} className="glass hover:bg-white/10">Batal</Button>
            <Button
              onClick={handleAddAssignment}
              disabled={saving || !assignmentForm.title || !assignmentForm.deadline}
              className="gradient-primary text-white btn-press hover:opacity-90"
            >
              {saving && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              Buat
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

// Discussion thread component
function DiscussionThread({ discussion: d, user, replyingTo, replyContent, setReplyingTo, setReplyContent, handleReply, saving, onDelete, depth = 0 }: any) {
  const getRoleBadge = (role: string) => {
    switch (role) {
      case 'admin': return 'bg-rose-100 text-rose-700 dark:bg-rose-500/20 dark:text-rose-400'
      case 'guru': return 'bg-violet-100 text-violet-700 dark:bg-violet-500/20 dark:text-violet-400'
      default: return 'bg-cyan-100 text-cyan-700 dark:bg-cyan-500/20 dark:text-cyan-400'
    }
  }

  return (
    <div className={`${depth > 0 ? 'ml-6 border-l-2 border-violet-500/20 pl-3' : 'glass-card hover-lift'} animate-fade-in`}>
      <div className="p-3 rounded-xl hover:bg-white/5 dark:hover:bg-white/5 transition-colors">
        <div className="flex items-start gap-3">
          <Avatar className="w-7 h-7 shrink-0">
            <AvatarFallback className="text-[10px] bg-violet-100 text-violet-700 dark:bg-violet-500/20 dark:text-violet-400">
              {d.author?.name?.charAt(0)}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-sm font-medium">{d.author?.name}</span>
              <Badge className={`text-[9px] px-1 py-0 ${getRoleBadge(d.author?.role)}`}>
                {d.author?.role === 'guru' ? 'Guru' : d.author?.role === 'admin' ? 'Admin' : 'Siswa'}
              </Badge>
              <span className="text-[10px] text-muted-foreground">{new Date(d.createdAt).toLocaleString('id-ID')}</span>
            </div>
            {d.title && <h5 className="font-medium text-sm mt-0.5">{d.title}</h5>}
            <p className="text-sm text-muted-foreground mt-1">{d.content}</p>
            <div className="flex items-center gap-2 mt-2">
              <Button
                variant="ghost"
                size="sm"
                className="h-6 text-xs hover:bg-violet-500/10 hover:text-violet-600 dark:hover:text-violet-400"
                onClick={() => { setReplyingTo(replyingTo === d.id ? null : d.id); setReplyContent('') }}
              >
                <Reply className="w-3 h-3 mr-1" /> Balas
              </Button>
              {d.authorId === user?.id && (
                <Button variant="ghost" size="sm" className="h-6 text-xs text-rose-500 hover:bg-rose-500/10" onClick={() => onDelete(d.id)}>
                  Hapus
                </Button>
              )}
            </div>
            {replyingTo === d.id && (
              <div className="mt-2 flex gap-2">
                <Input
                  value={replyContent}
                  onChange={e => setReplyContent(e.target.value)}
                  placeholder="Balasan..."
                  className="text-sm glass focus:border-violet-500 focus:ring-violet-500/20"
                  onKeyDown={e => { if (e.key === 'Enter' && replyContent.trim()) handleReply(d.id) }}
                />
                <Button
                  size="sm"
                  onClick={() => handleReply(d.id)}
                  disabled={saving}
                  className="gradient-primary text-white btn-press hover:opacity-90 shrink-0"
                >
                  <Send className="w-3 h-3" />
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>
      {d.replies?.map((r: any) => (
        <DiscussionThread
          key={r.id}
          discussion={r}
          user={user}
          replyingTo={replyingTo}
          replyContent={replyContent}
          setReplyingTo={setReplyingTo}
          setReplyContent={setReplyContent}
          handleReply={handleReply}
          saving={saving}
          onDelete={onDelete}
          depth={depth + 1}
        />
      ))}
    </div>
  )
}
