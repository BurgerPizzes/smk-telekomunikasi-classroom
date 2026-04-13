import { NextRequest, NextResponse } from "next/server"
import { db } from "@/lib/db"

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const classId = searchParams.get("classId")
    const subjectId = searchParams.get("subjectId")

    const where: any = {}
    if (classId) where.classId = classId
    if (subjectId) where.subjectId = subjectId

    const assignments = await db.assignment.findMany({
      where,
      include: {
        class: { select: { id: true, name: true } },
        subject: { select: { id: true, name: true } },
        creator: { select: { id: true, name: true } },
        submissions: {
          include: {
            student: { select: { id: true, name: true, email: true } },
            grade: true,
          },
        },
        _count: { select: { submissions: true } },
      },
      orderBy: { deadline: "asc" },
    })

    return NextResponse.json(assignments)
  } catch (error) {
    return NextResponse.json({ error: "Gagal mengambil data tugas" }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { title, description, deadline, classId, subjectId, creatorId, maxScore } = body

    if (!title || !description || !deadline || !classId || !creatorId) {
      return NextResponse.json({ error: "Judul, deskripsi, deadline, kelas, dan pembuat wajib diisi" }, { status: 400 })
    }

    const assignment = await db.assignment.create({
      data: {
        title,
        description,
        deadline: new Date(deadline),
        classId,
        subjectId: subjectId || null,
        creatorId,
        maxScore: maxScore || 100,
      },
      include: {
        class: { select: { id: true, name: true } },
        creator: { select: { id: true, name: true } },
      },
    })

    return NextResponse.json(assignment, { status: 201 })
  } catch (error) {
    return NextResponse.json({ error: "Gagal membuat tugas" }, { status: 500 })
  }
}

export async function PUT(req: NextRequest) {
  try {
    const body = await req.json()
    const { id, title, description, deadline, subjectId, maxScore } = body

    if (!id) return NextResponse.json({ error: "ID wajib diisi" }, { status: 400 })

    const data: any = {}
    if (title !== undefined) data.title = title
    if (description !== undefined) data.description = description
    if (deadline !== undefined) data.deadline = new Date(deadline)
    if (subjectId !== undefined) data.subjectId = subjectId
    if (maxScore !== undefined) data.maxScore = maxScore

    const assignment = await db.assignment.update({ where: { id }, data })
    return NextResponse.json(assignment)
  } catch (error) {
    return NextResponse.json({ error: "Gagal memperbarui tugas" }, { status: 500 })
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const id = searchParams.get("id")

    if (!id) return NextResponse.json({ error: "ID wajib diisi" }, { status: 400 })

    await db.assignment.delete({ where: { id } })
    return NextResponse.json({ message: "Tugas berhasil dihapus" })
  } catch (error) {
    return NextResponse.json({ error: "Gagal menghapus tugas" }, { status: 500 })
  }
}
