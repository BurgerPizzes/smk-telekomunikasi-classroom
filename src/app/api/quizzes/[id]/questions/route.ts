import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const questions = await db.quizQuestion.findMany({
      where: { quizId: id },
      orderBy: { order: 'asc' }
    })

    return NextResponse.json(questions)
  } catch (error) {
    console.error('Error fetching questions:', error)
    return NextResponse.json({ error: 'Gagal mengambil soal' }, { status: 500 })
  }
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const body = await request.json()
    const { question, type, options, answer, points, order } = body

    if (!question || !type || !answer) {
      return NextResponse.json({ error: 'Soal, tipe, dan jawaban wajib diisi' }, { status: 400 })
    }

    // Verify quiz exists
    const quiz = await db.quiz.findUnique({ where: { id } })
    if (!quiz) {
      return NextResponse.json({ error: 'Kuis tidak ditemukan' }, { status: 404 })
    }

    const questionData = await db.quizQuestion.create({
      data: {
        quizId: id,
        question,
        type: type || 'multiple_choice',
        options: typeof options === 'string' ? options : JSON.stringify(options || []),
        answer,
        points: points || 10,
        order: order || 0,
      }
    })

    return NextResponse.json(questionData, { status: 201 })
  } catch (error) {
    console.error('Error creating question:', error)
    return NextResponse.json({ error: 'Gagal membuat soal' }, { status: 500 })
  }
}
