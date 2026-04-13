import { NextRequest, NextResponse } from "next/server"
import { db } from "@/lib/db"

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const email = searchParams.get("email")

    if (!email) {
      return NextResponse.json({ error: "Email wajib diisi" }, { status: 400 })
    }

    const user = await db.user.findUnique({
      where: { email },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        nipNis: true,
        phone: true,
        avatar: true,
        isActive: true,
        createdAt: true,
        classMemberships: {
          include: {
            class: {
              include: {
                teacher: { select: { id: true, name: true } },
                _count: { select: { members: true, materials: true, assignments: true } },
              },
            },
          },
        },
      },
    })

    if (!user) {
      return NextResponse.json({ error: "Pengguna tidak ditemukan" }, { status: 404 })
    }

    return NextResponse.json(user)
  } catch (error) {
    return NextResponse.json({ error: "Gagal mengambil data pengguna" }, { status: 500 })
  }
}
