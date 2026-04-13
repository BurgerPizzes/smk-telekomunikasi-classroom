import { NextRequest, NextResponse } from "next/server"
import { db } from "@/lib/db"

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const classId = searchParams.get("classId")

    const where: any = {}
    if (classId) where.classId = classId

    const announcements = await db.announcement.findMany({
      where,
      include: {
        class: { select: { id: true, name: true } },
        author: { select: { id: true, name: true, role: true } },
      },
      orderBy: { createdAt: "desc" },
    })

    return NextResponse.json(announcements)
  } catch (error) {
    return NextResponse.json({ error: "Gagal mengambil data pengumuman" }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { title, content, classId, authorId, priority } = body

    if (!title || !content || !authorId) {
      return NextResponse.json({ error: "Judul, konten, dan penulis wajib diisi" }, { status: 400 })
    }

    const announcement = await db.announcement.create({
      data: {
        title,
        content,
        classId: classId || null,
        authorId,
        priority: priority || "normal",
      },
      include: {
        class: { select: { id: true, name: true } },
        author: { select: { id: true, name: true } },
      },
    })

    return NextResponse.json(announcement, { status: 201 })
  } catch (error) {
    return NextResponse.json({ error: "Gagal membuat pengumuman" }, { status: 500 })
  }
}

export async function PUT(req: NextRequest) {
  try {
    const body = await req.json()
    const { id, title, content, classId, priority } = body

    if (!id) return NextResponse.json({ error: "ID wajib diisi" }, { status: 400 })

    const data: any = {}
    if (title !== undefined) data.title = title
    if (content !== undefined) data.content = content
    if (classId !== undefined) data.classId = classId
    if (priority !== undefined) data.priority = priority

    const announcement = await db.announcement.update({ where: { id }, data })
    return NextResponse.json(announcement)
  } catch (error) {
    return NextResponse.json({ error: "Gagal memperbarui pengumuman" }, { status: 500 })
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const id = searchParams.get("id")

    if (!id) return NextResponse.json({ error: "ID wajib diisi" }, { status: 400 })

    await db.announcement.delete({ where: { id } })
    return NextResponse.json({ message: "Pengumuman berhasil dihapus" })
  } catch (error) {
    return NextResponse.json({ error: "Gagal menghapus pengumuman" }, { status: 500 })
  }
}
