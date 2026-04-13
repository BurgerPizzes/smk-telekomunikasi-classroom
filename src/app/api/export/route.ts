import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams
  const type = searchParams.get('type') || 'grades'

  try {
    let csvContent = ''
    let filename = ''

    if (type === 'grades') {
      const grades = await db.grade.findMany({
        include: {
          student: { select: { name: true, email: true, nipNis: true } },
          assignment: { select: { title: true, maxScore: true, class: { select: { name: true } } } },
          gradedBy: { select: { name: true } },
        },
        orderBy: { createdAt: 'desc' },
      })

      const header = 'Nama Siswa,Email,NIS,Kelas,Tugas,Nilai,Nilai Maks,Persentase,Feedback,Dinilai Oleh,Tanggal Dinilai\n'
      const rows = grades.map(g =>
        `"${g.student.name}","${g.student.email}","${g.student.nipNis || ''}","${g.assignment.class?.name || ''}","${g.assignment.title}",${g.score},${g.assignment.maxScore},${Math.round((g.score / g.assignment.maxScore) * 100)},"${(g.feedback || '').replace(/"/g, '""')}","${g.gradedBy?.name || ''}","${g.gradedAt ? new Date(g.gradedAt).toLocaleDateString('id-ID') : ''}"`
      ).join('\n')

      csvContent = header + rows
      filename = `nilai-export-${new Date().toISOString().split('T')[0]}.csv`

    } else if (type === 'users') {
      const users = await db.user.findMany({
        include: {
          classMemberships: { include: { class: { select: { name: true } } } },
        },
        orderBy: { name: 'asc' },
      })

      const header = 'Nama,Email,Peran,NIP/NIS,Telepon,Status,Kelas\n'
      const rows = users.map(u =>
        `"${u.name}","${u.email}","${u.role}","${u.nipNis || ''}","${u.phone || ''}","${u.isActive ? 'Aktif' : 'Nonaktif'}","${u.classMemberships.map((cm: any) => cm.class.name).join(', ')}"`
      ).join('\n')

      csvContent = header + rows
      filename = `pengguna-export-${new Date().toISOString().split('T')[0]}.csv`

    } else if (type === 'assignments') {
      const assignments = await db.assignment.findMany({
        include: {
          class: { select: { name: true } },
          subject: { select: { name: true } },
          creator: { select: { name: true } },
          _count: { select: { submissions: true } },
        },
        orderBy: { deadline: 'asc' },
      })

      const header = 'Judul,Kelas,Mata Pelajaran,Deadline,Nilai Maks,Jumlah Pengumpulan,Dibuat Oleh\n'
      const rows = assignments.map(a =>
        `"${a.title}","${a.class?.name || ''}","${a.subject?.name || ''}","${new Date(a.deadline).toLocaleDateString('id-ID')}",${a.maxScore},${a._count.submissions},"${a.creator?.name || ''}"`
      ).join('\n')

      csvContent = header + rows
      filename = `tugas-export-${new Date().toISOString().split('T')[0]}.csv`

    } else if (type === 'attendance') {
      const classes = await db.class.findMany({
        include: {
          teacher: { select: { name: true } },
          _count: { select: { members: true, materials: true, assignments: true } },
        },
        orderBy: { name: 'asc' },
      })

      const header = 'Nama Kelas,Jenis,Tahun Ajaran,Semester,Guru,Jumlah Anggota,Jumlah Materi,Jumlah Tugas\n'
      const rows = classes.map(c =>
        `"${c.name}","${c.subjectType}","${c.academicYear}","${c.semester}","${c.teacher?.name || ''}",${c._count.members},${c._count.materials},${c._count.assignments}`
      ).join('\n')

      csvContent = header + rows
      filename = `kelas-export-${new Date().toISOString().split('T')[0]}.csv`
    }

    return new NextResponse(csvContent, {
      status: 200,
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': `attachment; filename="${filename}"`,
      },
    })
  } catch (error) {
    console.error('Export error:', error)
    return NextResponse.json({ error: 'Gagal mengekspor data' }, { status: 500 })
  }
}
