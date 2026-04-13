import ZAI from 'z-ai-web-dev-sdk'
import { NextRequest, NextResponse } from 'next/server'

// Reuse ZAI instance across requests
let zaiInstance: any = null

async function getZAI() {
  if (!zaiInstance) {
    zaiInstance = await ZAI.create()
  }
  return zaiInstance
}

export async function POST(req: NextRequest) {
  try {
    const { message, history } = await req.json()

    if (!message) {
      return NextResponse.json({ error: 'Message is required' }, { status: 400 })
    }

    const zai = await getZAI()

    const systemPrompt = `Kamu adalah Asisten Belajar AI untuk siswa SMK Telekomunikasi Tunas Harapan.
Kamu membantu siswa dengan:
- Menjelaskan konsep pelajaran dengan bahasa yang mudah dipahami
- Membantu mengerjakan tugas dan PR (tapi tidak memberikan jawaban langsung, melainkan membimbing)
- Memberikan tips belajar yang efektif
- Menjelaskan materi PPLG (Pemrograman Perangkat Lunak dan Gim), Normatif, dan Adaptif
- Membantu debugging kode pemrograman
- Memberikan motivasi belajar

Jawab selalu dalam Bahasa Indonesia yang baik dan benar. Gunakan contoh yang relevan dengan siswa SMK.
Jika ditanya di luar konteks pendidikan, arahkan kembali ke topik belajar.
Bersikap ramah, sabar, dan mendukung.
Gunakan format markdown untuk membuat jawaban lebih terstruktur (bullet points, code blocks, dll).`

    const messages = [
      { role: 'assistant' as const, content: systemPrompt },
      ...(history || []).slice(-10), // Keep last 10 messages for context
      { role: 'user' as const, content: message },
    ]

    const completion = await zai.chat.completions.create({
      messages,
      thinking: { type: 'disabled' },
    })

    const response = completion.choices[0]?.message?.content

    if (!response) {
      return NextResponse.json({ error: 'Empty AI response' }, { status: 500 })
    }

    return NextResponse.json({ response, success: true })
  } catch (error: any) {
    console.error('AI Chat error:', error)
    return NextResponse.json(
      {
        error: 'Gagal mendapatkan respons AI',
        details: error.message,
      },
      { status: 500 }
    )
  }
}
