import { NextRequest, NextResponse } from "next/server"
import { db } from "@/lib/db"

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const classId = searchParams.get("classId")
    const parentId = searchParams.get("parentId")

    const where: any = {}
    if (classId) where.classId = classId
    if (parentId === "null") where.parentId = null
    else if (parentId) where.parentId = parentId

    const discussions = await db.discussion.findMany({
      where,
      include: {
        author: { select: { id: true, name: true, role: true, avatar: true } },
        replies: {
          include: {
            author: { select: { id: true, name: true, role: true, avatar: true } },
            replies: {
              include: {
                author: { select: { id: true, name: true, role: true } },
              },
            },
          },
        },
        _count: { select: { replies: true } },
      },
      orderBy: { createdAt: "desc" },
    })

    return NextResponse.json(discussions)
  } catch (error) {
    return NextResponse.json({ error: "Gagal mengambil data diskusi" }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { title, content, classId, authorId, parentId } = body

    if (!content || !classId || !authorId) {
      return NextResponse.json({ error: "Konten, kelas, dan penulis wajib diisi" }, { status: 400 })
    }

    const discussion = await db.discussion.create({
      data: {
        title: title || null,
        content,
        classId,
        authorId,
        parentId: parentId || null,
      },
      include: {
        author: { select: { id: true, name: true, role: true } },
      },
    })

    return NextResponse.json(discussion, { status: 201 })
  } catch (error) {
    return NextResponse.json({ error: "Gagal membuat diskusi" }, { status: 500 })
  }
}

export async function PUT(req: NextRequest) {
  try {
    const body = await req.json()
    const { id, title, content } = body

    if (!id) return NextResponse.json({ error: "ID wajib diisi" }, { status: 400 })

    const data: any = {}
    if (title !== undefined) data.title = title
    if (content !== undefined) data.content = content

    const discussion = await db.discussion.update({ where: { id }, data })
    return NextResponse.json(discussion)
  } catch (error) {
    return NextResponse.json({ error: "Gagal memperbarui diskusi" }, { status: 500 })
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const id = searchParams.get("id")

    if (!id) return NextResponse.json({ error: "ID wajib diisi" }, { status: 400 })

    await db.discussion.delete({ where: { id } })
    return NextResponse.json({ message: "Diskusi berhasil dihapus" })
  } catch (error) {
    return NextResponse.json({ error: "Gagal menghapus diskusi" }, { status: 500 })
  }
}
