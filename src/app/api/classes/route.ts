import { NextRequest, NextResponse } from "next/server"
import { db } from "@/lib/db"
import { generateJoinCode } from "@/lib/utils-lms"

// GET /api/classes
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const teacherId = searchParams.get("teacherId")
    const userId = searchParams.get("userId")
    const subjectType = searchParams.get("subjectType")

    const where: any = {}
    if (teacherId) where.teacherId = teacherId
    if (subjectType) where.subjectType = subjectType
    if (userId) {
      where.members = { some: { userId } }
    }

    const classes = await db.class.findMany({
      where,
      include: {
        teacher: { select: { id: true, name: true, email: true } },
        members: {
          include: { user: { select: { id: true, name: true, email: true, role: true } } },
        },
        _count: { select: { materials: true, assignments: true, members: true } },
      },
      orderBy: { createdAt: "desc" },
    })

    return NextResponse.json(classes)
  } catch (error) {
    return NextResponse.json({ error: "Gagal mengambil data kelas" }, { status: 500 })
  }
}

// POST /api/classes
export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { name, description, subjectType, academicYear, semester, teacherId } = body

    if (!name || !teacherId) {
      return NextResponse.json({ error: "Nama kelas dan guru wajib diisi" }, { status: 400 })
    }

    const joinCode = generateJoinCode()

    const newClass = await db.class.create({
      data: {
        name,
        description: description || null,
        joinCode,
        subjectType: subjectType || "PPLG",
        academicYear: academicYear || null,
        semester: semester || null,
        teacherId,
      },
      include: {
        teacher: { select: { id: true, name: true, email: true } },
      },
    })

    // Auto-add teacher as member
    await db.classUser.create({
      data: { classId: newClass.id, userId: teacherId, role: "guru" },
    })

    return NextResponse.json(newClass, { status: 201 })
  } catch (error) {
    return NextResponse.json({ error: "Gagal membuat kelas" }, { status: 500 })
  }
}

// PUT /api/classes
export async function PUT(req: NextRequest) {
  try {
    const body = await req.json()
    const { id, name, description, subjectType, academicYear, semester, teacherId } = body

    if (!id) {
      return NextResponse.json({ error: "ID kelas wajib diisi" }, { status: 400 })
    }

    const data: any = {}
    if (name !== undefined) data.name = name
    if (description !== undefined) data.description = description
    if (subjectType !== undefined) data.subjectType = subjectType
    if (academicYear !== undefined) data.academicYear = academicYear
    if (semester !== undefined) data.semester = semester
    if (teacherId !== undefined) data.teacherId = teacherId

    const updated = await db.class.update({
      where: { id },
      data,
      include: {
        teacher: { select: { id: true, name: true, email: true } },
      },
    })

    return NextResponse.json(updated)
  } catch (error) {
    return NextResponse.json({ error: "Gagal memperbarui kelas" }, { status: 500 })
  }
}

// DELETE /api/classes
export async function DELETE(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const id = searchParams.get("id")

    if (!id) {
      return NextResponse.json({ error: "ID kelas wajib diisi" }, { status: 400 })
    }

    await db.class.delete({ where: { id } })
    return NextResponse.json({ message: "Kelas berhasil dihapus" })
  } catch (error) {
    return NextResponse.json({ error: "Gagal menghapus kelas" }, { status: 500 })
  }
}
