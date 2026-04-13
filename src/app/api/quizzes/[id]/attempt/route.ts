import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const { searchParams } = new URL(request.url)
    const studentId = searchParams.get('studentId')

    const where: Record<string, string | undefined> = { quizId: id }
    if (studentId) where.studentId = studentId

    const attempts = await db.quizAttempt.findMany({
      where,
      include: {
        student: { select: { id: true, name: true, email: true } },
        responses: {
          include: {
            question: { select: { id: true, question: true, type: true, points: true, answer: true } }
          }
        }
      },
      orderBy: { startedAt: 'desc' }
    })

    return NextResponse.json(attempts)
  } catch (error) {
    console.error('Error fetching attempts:', error)
    return NextResponse.json({ error: 'Gagal mengambil data percobaan' }, { status: 500 })
  }
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const body = await request.json()
    const { studentId } = body

    if (!studentId) {
      return NextResponse.json({ error: 'ID siswa wajib diisi' }, { status: 400 })
    }

    // Get quiz with questions
    const quiz = await db.quiz.findUnique({
      where: { id },
      include: { questions: { orderBy: { order: 'asc' } } }
    })

    if (!quiz) {
      return NextResponse.json({ error: 'Kuis tidak ditemukan' }, { status: 404 })
    }

    if (!quiz.isPublished) {
      return NextResponse.json({ error: 'Kuis belum dipublikasikan' }, { status: 400 })
    }

    // Check if quiz is within date range
    const now = new Date()
    if (quiz.startDate && now < quiz.startDate) {
      return NextResponse.json({ error: 'Kuis belum dimulai' }, { status: 400 })
    }
    if (quiz.endDate && now > quiz.endDate) {
      return NextResponse.json({ error: 'Kuis sudah berakhir' }, { status: 400 })
    }

    // Check max attempts
    const existingAttempts = await db.quizAttempt.count({
      where: { quizId: id, studentId }
    })

    if (existingAttempts >= quiz.maxAttempts) {
      return NextResponse.json({ error: 'Anda sudah mencapai batas percobaan' }, { status: 400 })
    }

    // Check for existing in-progress attempt
    const existingAttempt = await db.quizAttempt.findFirst({
      where: { quizId: id, studentId, status: 'in_progress' }
    })

    if (existingAttempt) {
      // Return existing attempt with questions (no answers)
      const questionsWithoutAnswers = quiz.questions.map(q => ({
        id: q.id,
        question: q.question,
        type: q.type,
        options: q.options,
        points: q.points,
        order: q.order,
      }))

      return NextResponse.json({
        attempt: existingAttempt,
        questions: questionsWithoutAnswers,
        timeLimit: quiz.timeLimit,
        resumed: true
      })
    }

    // Create new attempt
    const attempt = await db.quizAttempt.create({
      data: {
        quizId: id,
        studentId,
        status: 'in_progress',
      }
    })

    // Return questions without answers
    const questionsWithoutAnswers = quiz.questions.map(q => ({
      id: q.id,
      question: q.question,
      type: q.type,
      options: q.options,
      points: q.points,
      order: q.order,
    }))

    return NextResponse.json({
      attempt,
      questions: questionsWithoutAnswers,
      timeLimit: quiz.timeLimit,
      resumed: false
    }, { status: 201 })
  } catch (error) {
    console.error('Error starting attempt:', error)
    return NextResponse.json({ error: 'Gagal memulai kuis' }, { status: 500 })
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const body = await request.json()
    const { attemptId, responses } = body

    if (!attemptId || !responses) {
      return NextResponse.json({ error: 'Attempt ID dan jawaban wajib diisi' }, { status: 400 })
    }

    // Get attempt
    const attempt = await db.quizAttempt.findUnique({
      where: { id: attemptId },
      include: { quiz: { include: { questions: true } } }
    })

    if (!attempt || attempt.quizId !== id) {
      return NextResponse.json({ error: 'Percobaan tidak ditemukan' }, { status: 404 })
    }

    if (attempt.status !== 'in_progress') {
      return NextResponse.json({ error: 'Percobaan sudah diselesaikan' }, { status: 400 })
    }

    // Save responses and auto-grade
    let totalScore = 0
    const responseCreates = []

    for (const resp of responses) {
      const question = attempt.quiz.questions.find(q => q.id === resp.questionId)
      if (!question) continue

      let isCorrect: boolean | null = null
      let pointsEarned = 0

      if (question.type === 'multiple_choice' || question.type === 'true_false') {
        isCorrect = resp.answer.toLowerCase().trim() === question.answer.toLowerCase().trim()
        pointsEarned = isCorrect ? question.points : 0
        totalScore += pointsEarned
      }
      // Essay questions: isCorrect stays null (pending manual grading)
      // pointsEarned stays 0 until manually graded

      responseCreates.push({
        attemptId,
        questionId: resp.questionId,
        answer: resp.answer,
        isCorrect,
        pointsEarned,
      })
    }

    // Delete existing responses and create new ones
    await db.quizResponse.deleteMany({ where: { attemptId } })
    await db.quizResponse.createMany({ data: responseCreates })

    // Update attempt
    const hasEssay = attempt.quiz.questions.some(q => q.type === 'essay')
    const status = hasEssay ? 'completed' : 'completed'

    const updatedAttempt = await db.quizAttempt.update({
      where: { id: attemptId },
      data: {
        status,
        score: totalScore,
        completedAt: new Date(),
      },
      include: {
        responses: {
          include: {
            question: { select: { id: true, question: true, type: true, points: true, answer: true } }
          }
        }
      }
    })

    return NextResponse.json(updatedAttempt)
  } catch (error) {
    console.error('Error submitting attempt:', error)
    return NextResponse.json({ error: 'Gagal mengirim jawaban' }, { status: 500 })
  }
}
