import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const classId = searchParams.get('classId')
    const creatorId = searchParams.get('creatorId')

    const where: Record<string, string> = {}
    if (classId) where.classId = classId
    if (creatorId) where.creatorId = creatorId

    const quizzes = await db.quiz.findMany({
      where,
      include: {
        class: { select: { id: true, name: true } },
        subject: { select: { id: true, name: true, type: true } },
        creator: { select: { id: true, name: true } },
        _count: {
          select: { questions: true, attempts: true }
        }
      },
      orderBy: { createdAt: 'desc' }
    })

    return NextResponse.json(quizzes)
  } catch (error) {
    console.error('Error fetching quizzes:', error)
    return NextResponse.json({ error: 'Gagal mengambil data kuis' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { title, description, classId, subjectId, creatorId, timeLimit, maxAttempts, isPublished, startDate, endDate } = body

    if (!title || !classId || !creatorId) {
      return NextResponse.json({ error: 'Judul, kelas, dan pembuat wajib diisi' }, { status: 400 })
    }

    const quiz = await db.quiz.create({
      data: {
        title,
        description,
        classId,
        subjectId: subjectId || null,
        creatorId,
        timeLimit: timeLimit || 30,
        maxAttempts: maxAttempts || 1,
        isPublished: isPublished || false,
        startDate: startDate ? new Date(startDate) : null,
        endDate: endDate ? new Date(endDate) : null,
      },
      include: {
        class: { select: { id: true, name: true } },
        subject: { select: { id: true, name: true } },
        creator: { select: { id: true, name: true } },
      }
    })

    return NextResponse.json(quiz, { status: 201 })
  } catch (error) {
    console.error('Error creating quiz:', error)
    return NextResponse.json({ error: 'Gagal membuat kuis' }, { status: 500 })
  }
}
