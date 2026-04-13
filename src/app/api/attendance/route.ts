import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const classId = searchParams.get('classId')
    const studentId = searchParams.get('studentId')
    const date = searchParams.get('date')

    const where: any = {}
    if (classId) where.classId = classId
    if (studentId) where.studentId = studentId
    if (date) {
      const d = new Date(date)
      const start = new Date(d.getFullYear(), d.getMonth(), d.getDate())
      const end = new Date(start)
      end.setDate(end.getDate() + 1)
      where.date = { gte: start, lt: end }
    }

    const attendances = await db.attendance.findMany({
      where,
      include: {
        student: { select: { id: true, name: true, email: true, nipNis: true } },
        class: { select: { id: true, name: true } },
        markedBy: { select: { id: true, name: true } },
      },
      orderBy: { date: 'desc' },
    })

    return NextResponse.json(attendances)
  } catch (error) {
    console.error('Attendance GET error:', error)
    return NextResponse.json({ error: 'Failed to fetch attendance' }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { classId, studentId, date, status, note, markedById } = body

    if (!classId || !studentId || !date || !markedById) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    const attendanceDate = new Date(date)
    // Normalize to start of day
    const start = new Date(attendanceDate.getFullYear(), attendanceDate.getMonth(), attendanceDate.getDate())

    // Upsert: create or update for same class/student/date
    const attendance = await db.attendance.upsert({
      where: {
        classId_studentId_date: {
          classId,
          studentId,
          date: start,
        },
      },
      create: {
        classId,
        studentId,
        date: start,
        status: status || 'present',
        note,
        markedById,
      },
      update: {
        status: status || 'present',
        note,
        markedById,
      },
      include: {
        student: { select: { id: true, name: true, email: true } },
        class: { select: { id: true, name: true } },
      },
    })

    return NextResponse.json(attendance)
  } catch (error) {
    console.error('Attendance POST error:', error)
    return NextResponse.json({ error: 'Failed to save attendance' }, { status: 500 })
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const id = searchParams.get('id')
    if (!id) return NextResponse.json({ error: 'ID required' }, { status: 400 })

    await db.attendance.delete({ where: { id } })
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Attendance DELETE error:', error)
    return NextResponse.json({ error: 'Failed to delete attendance' }, { status: 500 })
  }
}
