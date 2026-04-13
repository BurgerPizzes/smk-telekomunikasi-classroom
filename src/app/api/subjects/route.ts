import { NextRequest, NextResponse } from "next/server"
import { db } from "@/lib/db"

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const type = searchParams.get("type")

    const where: any = {}
    if (type) where.type = type

    const subjects = await db.subject.findMany({
      where,
      include: {
        _count: { select: { materials: true, assignments: true } },
      },
      orderBy: { name: "asc" },
    })

    return NextResponse.json(subjects)
  } catch (error) {
    return NextResponse.json({ error: "Gagal mengambil data mata pelajaran" }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { name, code, type, description } = body

    if (!name || !code || !type) {
      return NextResponse.json({ error: "Nama, kode, dan tipe wajib diisi" }, { status: 400 })
    }

    const subject = await db.subject.create({
      data: { name, code, type, description: description || null },
    })

    return NextResponse.json(subject, { status: 201 })
  } catch (error) {
    return NextResponse.json({ error: "Gagal membuat mata pelajaran" }, { status: 500 })
  }
}

export async function PUT(req: NextRequest) {
  try {
    const body = await req.json()
    const { id, name, code, type, description } = body

    if (!id) return NextResponse.json({ error: "ID wajib diisi" }, { status: 400 })

    const data: any = {}
    if (name !== undefined) data.name = name
    if (code !== undefined) data.code = code
    if (type !== undefined) data.type = type
    if (description !== undefined) data.description = description

    const subject = await db.subject.update({ where: { id }, data })
    return NextResponse.json(subject)
  } catch (error) {
    return NextResponse.json({ error: "Gagal memperbarui mata pelajaran" }, { status: 500 })
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const id = searchParams.get("id")

    if (!id) return NextResponse.json({ error: "ID wajib diisi" }, { status: 400 })

    await db.subject.delete({ where: { id } })
    return NextResponse.json({ message: "Mata pelajaran berhasil dihapus" })
  } catch (error) {
    return NextResponse.json({ error: "Gagal menghapus mata pelajaran" }, { status: 500 })
  }
}
