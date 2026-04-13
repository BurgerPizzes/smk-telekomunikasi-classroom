import { NextRequest, NextResponse } from "next/server"
import { db } from "@/lib/db"

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const studentId = searchParams.get("studentId")
    const assignmentId = searchParams.get("assignmentId")
    const classId = searchParams.get("classId")

    const where: any = {}
    if (studentId) where.studentId = studentId
    if (assignmentId) where.assignmentId = assignmentId
    if (classId) where.assignment = { classId }

    const grades = await db.grade.findMany({
      where,
      include: {
        submission: {
          include: {
            assignment: {
              select: { id: true, title: true, maxScore: true, classId: true },
            },
          },
        },
        gradedBy: { select: { id: true, name: true } },
        student: { select: { id: true, name: true, email: true, nipNis: true } },
        assignment: {
          select: { id: true, title: true, maxScore: true, classId: true },
        },
      },
      orderBy: { createdAt: "desc" },
    })

    return NextResponse.json(grades)
  } catch (error) {
    return NextResponse.json({ error: "Gagal mengambil data nilai" }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { submissionId, score, feedback, gradedById, studentId, assignmentId } = body

    if (!submissionId || score === undefined || !gradedById || !studentId || !assignmentId) {
      return NextResponse.json({ error: "Semua field wajib diisi" }, { status: 400 })
    }

    // Check if grade already exists
    const existing = await db.grade.findUnique({ where: { submissionId } })
    if (existing) {
      return NextResponse.json({ error: "Nilai untuk pengumpulan ini sudah ada" }, { status: 400 })
    }

    const grade = await db.grade.create({
      data: {
        submissionId,
        score,
        feedback: feedback || null,
        gradedById,
        studentId,
        assignmentId,
      },
      include: {
        student: { select: { id: true, name: true } },
        gradedBy: { select: { id: true, name: true } },
      },
    })

    // Update submission status
    await db.submission.update({
      where: { id: submissionId },
      data: { status: "graded", gradedAt: new Date() },
    })

    return NextResponse.json(grade, { status: 201 })
  } catch (error) {
    return NextResponse.json({ error: "Gagal membuat nilai" }, { status: 500 })
  }
}

export async function PUT(req: NextRequest) {
  try {
    const body = await req.json()
    const { id, score, feedback } = body

    if (!id) return NextResponse.json({ error: "ID wajib diisi" }, { status: 400 })

    const data: any = {}
    if (score !== undefined) data.score = score
    if (feedback !== undefined) data.feedback = feedback

    const grade = await db.grade.update({ where: { id }, data })
    return NextResponse.json(grade)
  } catch (error) {
    return NextResponse.json({ error: "Gagal memperbarui nilai" }, { status: 500 })
  }
}
