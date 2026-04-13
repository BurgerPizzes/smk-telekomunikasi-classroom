import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

const DAYS = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat']
const TIME_SLOTS = [
  { start: '07:00', end: '07:45', label: 'Jam 1' },
  { start: '07:45', end: '08:30', label: 'Jam 2' },
  { start: '08:45', end: '09:30', label: 'Jam 3' },
  { start: '09:30', end: '10:15', label: 'Jam 4' },
  { start: '10:30', end: '11:15', label: 'Jam 5' },
  { start: '11:15', end: '12:00', label: 'Jam 6' },
  { start: '12:45', end: '13:30', label: 'Jam 7' },
  { start: '13:30', end: '14:15', label: 'Jam 8' },
]

// Deterministic hash to assign classes to time slots
function hashString(str: string): number {
  let hash = 0
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i)
    hash = ((hash << 5) - hash) + char
    hash = hash & hash
  }
  return Math.abs(hash)
}

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const userId = searchParams.get('userId')
    const role = searchParams.get('role') || 'siswa'

    if (!userId) {
      return NextResponse.json({ error: 'userId is required' }, { status: 400 })
    }

    // Get user's classes
    let classes: any[] = []
    if (role === 'admin') {
      classes = await db.class.findMany({
        include: {
          teacher: { select: { id: true, name: true } },
          _count: { select: { members: true } },
        },
      })
    } else if (role === 'guru') {
      classes = await db.class.findMany({
        where: { teacherId: userId },
        include: {
          teacher: { select: { id: true, name: true } },
          _count: { select: { members: true } },
        },
      })
    } else {
      const memberships = await db.classUser.findMany({
        where: { userId },
        include: {
          class: {
            include: {
              teacher: { select: { id: true, name: true } },
              _count: { select: { members: true } },
            },
          },
        },
      })
      classes = memberships.map(m => m.class)
    }

    // Generate timetable entries
    const timetable: any[] = []
    
    classes.forEach((cls, classIdx) => {
      // Assign 2-3 slots per class per week, deterministically
      const hash = hashString(cls.id)
      const slotsPerWeek = 2 + (hash % 2) // 2 or 3 slots
      
      for (let s = 0; s < slotsPerWeek; s++) {
        const dayIdx = (hash + s * 3) % DAYS.length
        const slotIdx = (hash + s * 2) % TIME_SLOTS.length
        
        timetable.push({
          id: `${cls.id}-${dayIdx}-${slotIdx}`,
          classId: cls.id,
          className: cls.name,
          classType: cls.subjectType,
          teacher: cls.teacher?.name || 'Guru',
          memberCount: cls._count?.members || 0,
          day: DAYS[dayIdx],
          dayIndex: dayIdx,
          startTime: TIME_SLOTS[slotIdx].start,
          endTime: TIME_SLOTS[slotIdx].end,
          slotLabel: TIME_SLOTS[slotIdx].label,
          room: `R.${Math.floor(hash % 20) + 101}`,
        })
      }
    })

    // Sort by day and time
    timetable.sort((a, b) => a.dayIndex - b.dayIndex || a.startTime.localeCompare(b.startTime))

    return NextResponse.json({
      timetable,
      days: DAYS,
      timeSlots: TIME_SLOTS,
    })
  } catch (error) {
    console.error('Timetable GET error:', error)
    return NextResponse.json({ error: 'Failed to fetch timetable' }, { status: 500 })
  }
}
