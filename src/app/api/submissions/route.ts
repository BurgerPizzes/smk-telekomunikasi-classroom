import { NextRequest, NextResponse } from "next/server"
import { db } from "@/lib/db"

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const assignmentId = searchParams.get("assignmentId")
    const studentId = searchParams.get("studentId")

    const where: any = {}
    if (assignmentId) where.assignmentId = assignmentId
    if (studentId) where.studentId = studentId

    const submissions = await db.submission.findMany({
      where,
      include: {
        assignment: {
          select: { id: true, title: true, maxScore: true, deadline: true, classId: true },
        },
        student: { select: { id: true, name: true, email: true } },
        grade: true,
      },
      orderBy: { submittedAt: "desc" },
    })

    return NextResponse.json(submissions)
  } catch (error) {
    return NextResponse.json({ error: "Gagal mengambil data pengumpulan" }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { assignmentId, studentId, content, fileUrl, status } = body

    if (!assignmentId || !studentId) {
      return NextResponse.json({ error: "Tugas dan siswa wajib diisi" }, { status: 400 })
    }

    // Check if already submitted
    const existing = await db.submission.findFirst({
      where: { assignmentId, studentId },
    })
    if (existing) {
      return NextResponse.json({ error: "Anda sudah mengumpulkan tugas ini" }, { status: 400 })
    }

    const submission = await db.submission.create({
      data: {
        assignmentId,
        studentId,
        content: content || null,
        fileUrl: fileUrl || null,
        status: status || "submitted",
      },
      include: {
        assignment: { select: { id: true, title: true, maxScore: true } },
        student: { select: { id: true, name: true } },
      },
    })

    return NextResponse.json(submission, { status: 201 })
  } catch (error) {
    return NextResponse.json({ error: "Gagal mengumpulkan tugas" }, { status: 500 })
  }
}

export async function PUT(req: NextRequest) {
  try {
    const body = await req.json()
    const { id, content, fileUrl, status } = body

    if (!id) return NextResponse.json({ error: "ID wajib diisi" }, { status: 400 })

    const data: any = {}
    if (content !== undefined) data.content = content
    if (fileUrl !== undefined) data.fileUrl = fileUrl
    if (status !== undefined) data.status = status

    const submission = await db.submission.update({ where: { id }, data })
    return NextResponse.json(submission)
  } catch (error) {
    return NextResponse.json({ error: "Gagal memperbarui pengumpulan" }, { status: 500 })
  }
}
