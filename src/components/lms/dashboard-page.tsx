'use client'

import { useState, useEffect } from 'react'
import { useAuthStore } from '@/stores/auth-store'
import { useLMSStore } from '@/stores/lms-store'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import {
  Users, School, BookOpen, FileText, ClipboardList, Megaphone,
  MessageSquare, GraduationCap, TrendingUp, Calendar, Clock, AlertCircle,
  ArrowRight, BookMarked, Trophy, CheckCircle2,
} from 'lucide-react'

interface DashboardStats {
  totalUsers: number
  totalClasses: number
  totalSubjects: number
  totalMaterials: number
  totalAssignments: number
  totalSubmissions: number
  totalAnnouncements: number
  totalDiscussions: number
  totalGrades: number
}

export function DashboardPage() {
  const { user } = useAuthStore()
  const { setView } = useLMSStore()
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [recentAnnouncements, setRecentAnnouncements] = useState<any[]>([])
  const [recentAssignments, setRecentAssignments] = useState<any[]>([])
  const [userClasses, setUserClasses] = useState<any[]>([])
  const [grades, setGrades] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadDashboardData()
  }, [user])

  const loadDashboardData = async () => {
    try {
      const [usersRes, classesRes, subjectsRes, materialsRes, assignmentsRes, announcementsRes, discussionsRes] = await Promise.all([
        fetch('/api/users'),
        fetch(`/api/classes?userId=${user?.id}`),
        fetch('/api/subjects'),
        fetch('/api/materials'),
        fetch(`/api/assignments?classId=`),
        fetch('/api/announcements'),
        fetch('/api/discussions'),
      ])

      const users = usersRes.ok ? await usersRes.json() : []
      const classes = classesRes.ok ? await classesRes.json() : []
      const subjects = subjectsRes.ok ? await subjectsRes.json() : []
      const materials = materialsRes.ok ? await materialsRes.json() : []
      const assignments = assignmentsRes.ok ? await assignmentsRes.json() : []
      const announcements = announcementsRes.ok ? await announcementsRes.json() : []
      const discussions = discussionsRes.ok ? await discussionsRes.json() : []

      setUserClasses(classes)
      setRecentAnnouncements(announcements.slice(0, 5))
      setRecentAssignments(assignments.filter((a: any) => new Date(a.deadline) > new Date()).slice(0, 5))

      // Load grades for siswa
      if (user?.role === 'siswa') {
        const gradesRes = await fetch(`/api/grades?studentId=${user.id}`)
        if (gradesRes.ok) {
          const gradesData = await gradesRes.json()
          setGrades(gradesData)
        }
      }

      setStats({
        totalUsers: Array.isArray(users) ? users.length : 0,
        totalClasses: Array.isArray(classes) ? classes.length : 0,
        totalSubjects: Array.isArray(subjects) ? subjects.length : 0,
        totalMaterials: Array.isArray(materials) ? materials.length : 0,
        totalAssignments: Array.isArray(assignments) ? assignments.length : 0,
        totalSubmissions: 0,
        totalAnnouncements: Array.isArray(announcements) ? announcements.length : 0,
        totalDiscussions: Array.isArray(discussions) ? discussions.length : 0,
        totalGrades: grades.length,
      })
    } catch (error) {
      console.error('Failed to load dashboard data:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return <DashboardSkeleton />
  }

  if (user?.role === 'admin') return <AdminDashboard stats={stats} recentAnnouncements={recentAnnouncements} setView={setView} />
  if (user?.role === 'guru') return <GuruDashboard stats={stats} userClasses={userClasses} recentAssignments={recentAssignments} recentAnnouncements={recentAnnouncements} setView={setView} />
  return <SiswaDashboard stats={stats} userClasses={userClasses} recentAssignments={recentAssignments} recentAnnouncements={recentAnnouncements} grades={grades} setView={setView} />
}

function StatCard({ icon: Icon, label, value, color, onClick }: { icon: any; label: string; value: number | string; color: string; onClick?: () => void }) {
  const colorMap: Record<string, string> = {
    emerald: 'bg-emerald-50 text-emerald-600',
    teal: 'bg-teal-50 text-teal-600',
    sky: 'bg-sky-50 text-sky-600',
    amber: 'bg-amber-50 text-amber-600',
    rose: 'bg-rose-50 text-rose-600',
    violet: 'bg-violet-50 text-violet-600',
  }

  return (
    <Card className={`hover:shadow-md transition-shadow cursor-pointer ${onClick ? '' : ''}`} onClick={onClick}>
      <CardContent className="p-5">
        <div className="flex items-center gap-4">
          <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${colorMap[color] || colorMap.emerald}`}>
            <Icon className="w-5 h-5" />
          </div>
          <div>
            <p className="text-2xl font-bold text-gray-900">{value}</p>
            <p className="text-sm text-gray-500">{label}</p>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

function AdminDashboard({ stats, recentAnnouncements, setView }: { stats: DashboardStats | null; recentAnnouncements: any[]; setView: (v: any) => void }) {
  return (
    <div className="space-y-6">
      {/* Welcome */}
      <div className="bg-gradient-to-r from-emerald-600 to-teal-600 rounded-2xl p-6 text-white">
        <h2 className="text-2xl font-bold">Selamat Datang, Administrator! 👋</h2>
        <p className="text-emerald-100 mt-1">Kelola sistem pembelajaran SMK Telekomunikasi Tunas Harapan</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard icon={Users} label="Total Pengguna" value={stats?.totalUsers || 0} color="emerald" onClick={() => setView('users')} />
        <StatCard icon={School} label="Total Kelas" value={stats?.totalClasses || 0} color="sky" onClick={() => setView('classes')} />
        <StatCard icon={BookOpen} label="Mata Pelajaran" value={stats?.totalSubjects || 0} color="teal" onClick={() => setView('subjects')} />
        <StatCard icon={FileText} label="Total Materi" value={stats?.totalMaterials || 0} color="amber" onClick={() => setView('materials')} />
        <StatCard icon={ClipboardList} label="Total Tugas" value={stats?.totalAssignments || 0} color="violet" onClick={() => setView('assignments')} />
        <StatCard icon={Megaphone} label="Pengumuman" value={stats?.totalAnnouncements || 0} color="rose" onClick={() => setView('announcements')} />
        <StatCard icon={MessageSquare} label="Diskusi" value={stats?.totalDiscussions || 0} color="sky" onClick={() => setView('discussions')} />
        <StatCard icon={GraduationCap} label="Nilai" value={stats?.totalGrades || 0} color="emerald" onClick={() => setView('grades')} />
      </div>

      {/* Recent Announcements */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-base">Pengumuman Terbaru</CardTitle>
            <Button variant="ghost" size="sm" onClick={() => setView('announcements')} className="text-emerald-600">
              Lihat Semua <ArrowRight className="w-4 h-4 ml-1" />
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {recentAnnouncements.length === 0 ? (
            <p className="text-sm text-gray-500 py-4 text-center">Belum ada pengumuman</p>
          ) : (
            <div className="space-y-3">
              {recentAnnouncements.map((a: any) => (
                <div key={a.id} className="flex items-start gap-3 p-3 rounded-lg hover:bg-gray-50">
                  <div className={`w-2 h-2 rounded-full mt-2 ${a.priority === 'urgent' ? 'bg-red-500' : a.priority === 'important' ? 'bg-amber-500' : 'bg-green-500'}`} />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">{a.title}</p>
                    <p className="text-xs text-gray-500 mt-0.5">{a.author?.name} • {new Date(a.createdAt).toLocaleDateString('id-ID')}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

function GuruDashboard({ stats, userClasses, recentAssignments, recentAnnouncements, setView }: any) {
  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-emerald-600 to-teal-600 rounded-2xl p-6 text-white">
        <h2 className="text-2xl font-bold">Selamat Datang, Guru! 👋</h2>
        <p className="text-emerald-100 mt-1">Kelola kelas dan materi pembelajaran Anda</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard icon={School} label="Kelas Saya" value={userClasses?.length || 0} color="emerald" onClick={() => setView('classes')} />
        <StatCard icon={FileText} label="Materi" value={stats?.totalMaterials || 0} color="teal" onClick={() => setView('materials')} />
        <StatCard icon={ClipboardList} label="Tugas Aktif" value={recentAssignments?.length || 0} color="sky" onClick={() => setView('assignments')} />
        <StatCard icon={Megaphone} label="Pengumuman" value={stats?.totalAnnouncements || 0} color="amber" onClick={() => setView('announcements')} />
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* My Classes */}
        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-base">Kelas Saya</CardTitle>
              <Button variant="ghost" size="sm" onClick={() => setView('classes')} className="text-emerald-600">
                Lihat Semua <ArrowRight className="w-4 h-4 ml-1" />
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            {userClasses?.length === 0 ? (
              <p className="text-sm text-gray-500 text-center py-4">Belum ada kelas</p>
            ) : (
              <div className="space-y-2">
                {userClasses?.slice(0, 4).map((c: any) => (
                  <div key={c.id} className="flex items-center gap-3 p-3 rounded-lg bg-gray-50 hover:bg-gray-100">
                    <div className="w-10 h-10 rounded-lg bg-emerald-100 flex items-center justify-center">
                      <School className="w-4 h-4 text-emerald-600" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900">{c.name}</p>
                      <p className="text-xs text-gray-500">{c._count?.members || 0} anggota</p>
                    </div>
                    <Badge variant="outline" className="text-xs">{c.subjectType}</Badge>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Upcoming Assignments */}
        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-base">Tugas Mendatang</CardTitle>
              <Button variant="ghost" size="sm" onClick={() => setView('assignments')} className="text-emerald-600">
                Lihat Semua <ArrowRight className="w-4 h-4 ml-1" />
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            {recentAssignments?.length === 0 ? (
              <p className="text-sm text-gray-500 text-center py-4">Tidak ada tugas mendatang</p>
            ) : (
              <div className="space-y-2">
                {recentAssignments?.map((a: any) => (
                  <div key={a.id} className="flex items-center gap-3 p-3 rounded-lg bg-gray-50 hover:bg-gray-100">
                    <div className="w-10 h-10 rounded-lg bg-sky-100 flex items-center justify-center">
                      <ClipboardList className="w-4 h-4 text-sky-600" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900 truncate">{a.title}</p>
                      <div className="flex items-center gap-1 text-xs text-gray-500">
                        <Clock className="w-3 h-3" />
                        {new Date(a.deadline).toLocaleDateString('id-ID')}
                      </div>
                    </div>
                    <Badge variant="outline" className="text-xs">{a._count?.submissions || 0} kumpul</Badge>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

function SiswaDashboard({ stats, userClasses, recentAssignments, recentAnnouncements, grades, setView }: any) {
  const avgScore = grades?.length > 0 
    ? Math.round(grades.reduce((sum: number, g: any) => sum + g.score, 0) / grades.length) 
    : 0

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-emerald-600 to-teal-600 rounded-2xl p-6 text-white">
        <h2 className="text-2xl font-bold">Selamat Datang! 👋</h2>
        <p className="text-emerald-100 mt-1">Akses materi, kerjakan tugas, dan pantau nilai Anda</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard icon={School} label="Kelas Saya" value={userClasses?.length || 0} color="emerald" onClick={() => setView('classes')} />
        <StatCard icon={ClipboardList} label="Tugas Aktif" value={recentAssignments?.length || 0} color="sky" onClick={() => setView('assignments')} />
        <StatCard icon={Trophy} label="Rata-rata Nilai" value={avgScore || '-'} color="amber" onClick={() => setView('grades')} />
        <StatCard icon={Megaphone} label="Pengumuman" value={stats?.totalAnnouncements || 0} color="rose" onClick={() => setView('announcements')} />
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Upcoming Assignments */}
        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-base flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-amber-500" />
                Tugas Mendatang
              </CardTitle>
              <Button variant="ghost" size="sm" onClick={() => setView('assignments')} className="text-emerald-600">
                Lihat Semua <ArrowRight className="w-4 h-4 ml-1" />
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            {recentAssignments?.length === 0 ? (
              <p className="text-sm text-gray-500 text-center py-4">Tidak ada tugas mendatang 🎉</p>
            ) : (
              <div className="space-y-2">
                {recentAssignments?.map((a: any) => {
                  const daysLeft = Math.ceil((new Date(a.deadline).getTime() - Date.now()) / (1000 * 60 * 60 * 24))
                  return (
                    <div key={a.id} className="flex items-center gap-3 p-3 rounded-lg bg-gray-50 hover:bg-gray-100">
                      <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${daysLeft <= 3 ? 'bg-red-100' : 'bg-sky-100'}`}>
                        <ClipboardList className={`w-4 h-4 ${daysLeft <= 3 ? 'text-red-600' : 'text-sky-600'}`} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-900 truncate">{a.title}</p>
                        <div className="flex items-center gap-1 text-xs text-gray-500">
                          <Clock className="w-3 h-3" />
                          {daysLeft <= 0 ? 'Sudah deadline' : `${daysLeft} hari lagi`}
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Recent Grades */}
        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-base flex items-center gap-2">
                <GraduationCap className="w-4 h-4 text-emerald-500" />
                Nilai Terbaru
              </CardTitle>
              <Button variant="ghost" size="sm" onClick={() => setView('grades')} className="text-emerald-600">
                Lihat Semua <ArrowRight className="w-4 h-4 ml-1" />
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            {grades?.length === 0 ? (
              <p className="text-sm text-gray-500 text-center py-4">Belum ada nilai</p>
            ) : (
              <div className="space-y-2">
                {grades?.slice(0, 5).map((g: any) => (
                  <div key={g.id} className="flex items-center gap-3 p-3 rounded-lg bg-gray-50">
                    <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${g.score >= 80 ? 'bg-green-100' : g.score >= 60 ? 'bg-amber-100' : 'bg-red-100'}`}>
                      <span className={`text-sm font-bold ${g.score >= 80 ? 'text-green-700' : g.score >= 60 ? 'text-amber-700' : 'text-red-700'}`}>
                        {g.score}
                      </span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900 truncate">{g.assignment?.title || 'Tugas'}</p>
                      <p className="text-xs text-gray-500">{g.feedback || 'Tanpa feedback'}</p>
                    </div>
                    {g.score >= 80 ? <CheckCircle2 className="w-4 h-4 text-green-500" /> : null}
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

function DashboardSkeleton() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="h-32 bg-gradient-to-r from-emerald-600 to-teal-600 rounded-2xl" />
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map(i => (
          <div key={i} className="h-24 bg-gray-100 rounded-xl" />
        ))}
      </div>
      <div className="grid md:grid-cols-2 gap-6">
        <div className="h-64 bg-gray-100 rounded-xl" />
        <div className="h-64 bg-gray-100 rounded-xl" />
      </div>
    </div>
  )
}
