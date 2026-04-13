import { NextRequest, NextResponse } from "next/server"
import { db } from "@/lib/db"

// POST /api/classes/join - Join class with code
export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { joinCode, userId } = body

    if (!joinCode || !userId) {
      return NextResponse.json({ error: "Kode kelas dan user ID wajib diisi" }, { status: 400 })
    }

    const classData = await db.class.findUnique({ where: { joinCode } })
    if (!classData) {
      return NextResponse.json({ error: "Kode kelas tidak valid" }, { status: 404 })
    }

    const existing = await db.classUser.findUnique({
      where: { classId_userId: { classId: classData.id, userId } },
    })
    if (existing) {
      return NextResponse.json({ error: "Anda sudah bergabung di kelas ini" }, { status: 400 })
    }

    await db.classUser.create({
      data: { classId: classData.id, userId, role: "siswa" },
    })

    return NextResponse.json({ message: "Berhasil bergabung ke kelas", class: classData })
  } catch (error) {
    return NextResponse.json({ error: "Gagal bergabung ke kelas" }, { status: 500 })
  }
}
