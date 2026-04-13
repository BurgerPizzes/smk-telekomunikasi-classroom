import { NextRequest, NextResponse } from "next/server"
import { db } from "@/lib/db"

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const classId = searchParams.get("classId")
    const subjectId = searchParams.get("subjectId")
    const type = searchParams.get("type")

    const where: any = {}
    if (classId) where.classId = classId
    if (subjectId) where.subjectId = subjectId
    if (type) where.type = type

    const materials = await db.material.findMany({
      where,
      include: {
        class: { select: { id: true, name: true } },
        subject: { select: { id: true, name: true, type: true } },
        uploader: { select: { id: true, name: true } },
      },
      orderBy: { createdAt: "desc" },
    })

    return NextResponse.json(materials)
  } catch (error) {
    return NextResponse.json({ error: "Gagal mengambil data materi" }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { title, content, fileUrl, videoUrl, type, classId, subjectId, uploaderId } = body

    if (!title || !classId || !uploaderId) {
      return NextResponse.json({ error: "Judul, kelas, dan pengupload wajib diisi" }, { status: 400 })
    }

    const material = await db.material.create({
      data: {
        title,
        content: content || null,
        fileUrl: fileUrl || null,
        videoUrl: videoUrl || null,
        type: type || "text",
        classId,
        subjectId: subjectId || null,
        uploaderId,
      },
      include: {
        class: { select: { id: true, name: true } },
        subject: { select: { id: true, name: true } },
        uploader: { select: { id: true, name: true } },
      },
    })

    return NextResponse.json(material, { status: 201 })
  } catch (error) {
    return NextResponse.json({ error: "Gagal membuat materi" }, { status: 500 })
  }
}

export async function PUT(req: NextRequest) {
  try {
    const body = await req.json()
    const { id, title, content, fileUrl, videoUrl, type, subjectId } = body

    if (!id) return NextResponse.json({ error: "ID wajib diisi" }, { status: 400 })

    const data: any = {}
    if (title !== undefined) data.title = title
    if (content !== undefined) data.content = content
    if (fileUrl !== undefined) data.fileUrl = fileUrl
    if (videoUrl !== undefined) data.videoUrl = videoUrl
    if (type !== undefined) data.type = type
    if (subjectId !== undefined) data.subjectId = subjectId

    const material = await db.material.update({ where: { id }, data })
    return NextResponse.json(material)
  } catch (error) {
    return NextResponse.json({ error: "Gagal memperbarui materi" }, { status: 500 })
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const id = searchParams.get("id")

    if (!id) return NextResponse.json({ error: "ID wajib diisi" }, { status: 400 })

    await db.material.delete({ where: { id } })
    return NextResponse.json({ message: "Materi berhasil dihapus" })
  } catch (error) {
    return NextResponse.json({ error: "Gagal menghapus materi" }, { status: 500 })
  }
}
