import { NextRequest, NextResponse } from "next/server"
import { db } from "@/lib/db"
import bcrypt from "bcryptjs"

// GET /api/users - List users with optional role filter
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const role = searchParams.get("role")
    const search = searchParams.get("search")

    const where: any = {}
    if (role) where.role = role
    if (search) {
      where.OR = [
        { name: { contains: search } },
        { email: { contains: search } },
        { nipNis: { contains: search } },
      ]
    }

    const users = await db.user.findMany({
      where,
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
      },
      orderBy: { createdAt: "desc" },
    })

    return NextResponse.json(users)
  } catch (error) {
    return NextResponse.json({ error: "Gagal mengambil data pengguna" }, { status: 500 })
  }
}

// POST /api/users - Create user
export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { email, password, name, role, nipNis, phone } = body

    if (!email || !password || !name || !role) {
      return NextResponse.json({ error: "Email, password, nama, dan role wajib diisi" }, { status: 400 })
    }

    const existing = await db.user.findUnique({ where: { email } })
    if (existing) {
      return NextResponse.json({ error: "Email sudah terdaftar" }, { status: 400 })
    }

    const hashedPassword = await bcrypt.hash(password, 10)

    const user = await db.user.create({
      data: {
        email,
        password: hashedPassword,
        name,
        role,
        nipNis: nipNis || null,
        phone: phone || null,
      },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        nipNis: true,
        phone: true,
        isActive: true,
        createdAt: true,
      },
    })

    return NextResponse.json(user, { status: 201 })
  } catch (error) {
    return NextResponse.json({ error: "Gagal membuat pengguna" }, { status: 500 })
  }
}

// PUT /api/users - Update user
export async function PUT(req: NextRequest) {
  try {
    const body = await req.json()
    const { id, email, name, role, nipNis, phone, isActive, password } = body

    if (!id) {
      return NextResponse.json({ error: "ID pengguna wajib diisi" }, { status: 400 })
    }

    const data: any = {}
    if (email !== undefined) data.email = email
    if (name !== undefined) data.name = name
    if (role !== undefined) data.role = role
    if (nipNis !== undefined) data.nipNis = nipNis
    if (phone !== undefined) data.phone = phone
    if (isActive !== undefined) data.isActive = isActive
    if (password) data.password = await bcrypt.hash(password, 10)

    const user = await db.user.update({
      where: { id },
      data,
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        nipNis: true,
        phone: true,
        isActive: true,
        createdAt: true,
      },
    })

    return NextResponse.json(user)
  } catch (error) {
    return NextResponse.json({ error: "Gagal memperbarui pengguna" }, { status: 500 })
  }
}

// DELETE /api/users - Delete user
export async function DELETE(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const id = searchParams.get("id")

    if (!id) {
      return NextResponse.json({ error: "ID pengguna wajib diisi" }, { status: 400 })
    }

    await db.user.delete({ where: { id } })
    return NextResponse.json({ message: "Pengguna berhasil dihapus" })
  } catch (error) {
    return NextResponse.json({ error: "Gagal menghapus pengguna" }, { status: 500 })
  }
}
