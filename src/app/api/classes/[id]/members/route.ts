import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const members = await db.classUser.findMany({
      where: { classId: id },
      include: {
        user: { select: { id: true, name: true, email: true, nipNis: true, role: true } },
      },
      orderBy: { user: { name: 'asc' } },
    })

    const result = members.map(m => ({
      id: m.id,
      userId: m.user.id,
      role: m.role,
      joinedAt: m.joinedAt,
      user: m.user,
    }))

    return NextResponse.json(result)
  } catch (error) {
    console.error('Class members GET error:', error)
    return NextResponse.json({ error: 'Failed to fetch members' }, { status: 500 })
  }
}
