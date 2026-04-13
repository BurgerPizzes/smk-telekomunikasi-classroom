import { NextResponse } from "next/server"
import { db } from "@/lib/db"
import bcrypt from "bcryptjs"

export async function POST() {
  try {
    // Check if admin already exists
    const existingAdmin = await db.user.findUnique({ where: { email: "admin@smkth.sch.id" } })
    if (existingAdmin) {
      return NextResponse.json({ message: "Data seed sudah ada", users: await db.user.count() })
    }

    const hashedPassword = await bcrypt.hash("admin123", 10)
    const guruPassword = await bcrypt.hash("guru123", 10)
    const siswaPassword = await bcrypt.hash("siswa123", 10)

    // Create admin
    const admin = await db.user.create({
      data: {
        email: "admin@smkth.sch.id",
        password: hashedPassword,
        name: "Administrator",
        role: "admin",
        nipNis: "ADM001",
        phone: "081234567890",
      },
    })

    // Create guru users
    const guru1 = await db.user.create({
      data: {
        email: "budi@smkth.sch.id",
        password: guruPassword,
        name: "Budi Santoso, S.Kom",
        role: "guru",
        nipNis: "NIP198501012010011001",
        phone: "081234567891",
      },
    })

    const guru2 = await db.user.create({
      data: {
        email: "siti@smkth.sch.id",
        password: guruPassword,
        name: "Siti Rahayu, S.Pd",
        role: "guru",
        nipNis: "NIP198602022011012002",
        phone: "081234567892",
      },
    })

    const guru3 = await db.user.create({
      data: {
        email: "ahmad@smkth.sch.id",
        password: guruPassword,
        name: "Ahmad Hidayat, M.Pd",
        role: "guru",
        nipNis: "NIP198703032012011003",
        phone: "081234567893",
      },
    })

    // Create siswa users
    const siswaNames = [
      { name: "Andi Pratama", nis: "2024001", email: "andi@siswa.sch.id" },
      { name: "Rina Wulandari", nis: "2024002", email: "rina@siswa.sch.id" },
      { name: "Dimas Saputra", nis: "2024003", email: "dimas@siswa.sch.id" },
      { name: "Putri Handayani", nis: "2024004", email: "putri@siswa.sch.id" },
      { name: "Rizky Fauzan", nis: "2024005", email: "rizky@siswa.sch.id" },
      { name: "Nadia Azzahra", nis: "2024006", email: "nadia@siswa.sch.id" },
      { name: "Fajar Nugroho", nis: "2024007", email: "fajar@siswa.sch.id" },
      { name: "Lestari Dewi", nis: "2024008", email: "lestari@siswa.sch.id" },
      { name: "Bayu Setiawan", nis: "2024009", email: "bayu@siswa.sch.id" },
      { name: "Sari Indah", nis: "2024010", email: "sari@siswa.sch.id" },
    ]

    const siswas = []
    for (const s of siswaNames) {
      const siswa = await db.user.create({
        data: {
          email: s.email,
          password: siswaPassword,
          name: s.name,
          role: "siswa",
          nipNis: s.nis,
        },
      })
      siswas.push(siswa)
    }

    // Create subjects
    const subjects = await Promise.all([
      db.subject.create({ data: { name: "Pemrograman Dasar", code: "PPLG-101", type: "PPLG", description: "Dasar-dasar pemrograman menggunakan Python dan Java" } }),
      db.subject.create({ data: { name: "Pemrograman Web", code: "PPLG-102", type: "PPLG", description: "Pengembangan web dengan HTML, CSS, JavaScript" } }),
      db.subject.create({ data: { name: "Basis Data", code: "PPLG-103", type: "PPLG", description: "Konsep database dan SQL" } }),
      db.subject.create({ data: { name: "Pemrograman Berorientasi Objek", code: "PPLG-201", type: "PPLG", description: "OOP dengan Java dan design patterns" } }),
      db.subject.create({ data: { name: "Pengembangan Game", code: "PPLG-202", type: "PPLG", description: "Game development dengan Unity" } }),
      db.subject.create({ data: { name: "Pendidikan Agama", code: "NOR-101", type: "Normatif", description: "Pendidikan Agama Islam" } }),
      db.subject.create({ data: { name: "PKn", code: "NOR-102", type: "Normatif", description: "Pendidikan Kewarganegaraan" } }),
      db.subject.create({ data: { name: "Bahasa Indonesia", code: "NOR-103", type: "Normatif", description: "Bahasa Indonesia" } }),
      db.subject.create({ data: { name: "Matematika", code: "ADP-101", type: "Adaptif", description: "Matematika" } }),
      db.subject.create({ data: { name: "Bahasa Inggris", code: "ADP-102", type: "Adaptif", description: "English Language" } }),
      db.subject.create({ data: { name: "Fisika", code: "ADP-103", type: "Adaptif", description: "Fisika Terapan" } }),
    ])

    // Create classes
    const class1 = await db.class.create({
      data: {
        name: "X PPLG 1",
        description: "Kelas PPLG semester 1",
        joinCode: "PPLG1A",
        subjectType: "PPLG",
        academicYear: "2024/2025",
        semester: "1",
        teacherId: guru1.id,
      },
    })

    const class2 = await db.class.create({
      data: {
        name: "X PPLG 2",
        description: "Kelas PPLG semester 1 - kelompok 2",
        joinCode: "PPLG2B",
        subjectType: "PPLG",
        academicYear: "2024/2025",
        semester: "1",
        teacherId: guru1.id,
      },
    })

    const class3 = await db.class.create({
      data: {
        name: "XI PPLG 1",
        description: "Kelas PPLG semester 3",
        joinCode: "PPLG1C",
        subjectType: "PPLG",
        academicYear: "2024/2025",
        semester: "3",
        teacherId: guru2.id,
      },
    })

    const class4 = await db.class.create({
      data: {
        name: "X Normatif",
        description: "Kelas mata pelajaran normatif",
        joinCode: "NORM1D",
        subjectType: "Normatif",
        academicYear: "2024/2025",
        semester: "1",
        teacherId: guru3.id,
      },
    })

    const class5 = await db.class.create({
      data: {
        name: "X Adaptif",
        description: "Kelas mata pelajaran adaptif",
        joinCode: "ADPT1E",
        subjectType: "Adaptif",
        academicYear: "2024/2025",
        semester: "1",
        teacherId: guru2.id,
      },
    })

    // Add teacher and students to classes
    const classMembers = [
      // Class 1 - 5 students
      { classId: class1.id, userId: guru1.id, role: "guru" },
      { classId: class1.id, userId: siswas[0].id, role: "siswa" },
      { classId: class1.id, userId: siswas[1].id, role: "siswa" },
      { classId: class1.id, userId: siswas[2].id, role: "siswa" },
      { classId: class1.id, userId: siswas[3].id, role: "siswa" },
      { classId: class1.id, userId: siswas[4].id, role: "siswa" },
      // Class 2 - 5 students
      { classId: class2.id, userId: guru1.id, role: "guru" },
      { classId: class2.id, userId: siswas[5].id, role: "siswa" },
      { classId: class2.id, userId: siswas[6].id, role: "siswa" },
      { classId: class2.id, userId: siswas[7].id, role: "siswa" },
      { classId: class2.id, userId: siswas[8].id, role: "siswa" },
      { classId: class2.id, userId: siswas[9].id, role: "siswa" },
      // Class 3
      { classId: class3.id, userId: guru2.id, role: "guru" },
      { classId: class3.id, userId: siswas[0].id, role: "siswa" },
      { classId: class3.id, userId: siswas[1].id, role: "siswa" },
      { classId: class3.id, userId: siswas[2].id, role: "siswa" },
      // Class 4
      { classId: class4.id, userId: guru3.id, role: "guru" },
      { classId: class4.id, userId: siswas[3].id, role: "siswa" },
      { classId: class4.id, userId: siswas[4].id, role: "siswa" },
      { classId: class4.id, userId: siswas[5].id, role: "siswa" },
      { classId: class4.id, userId: siswas[6].id, role: "siswa" },
      // Class 5
      { classId: class5.id, userId: guru2.id, role: "guru" },
      { classId: class5.id, userId: siswas[7].id, role: "siswa" },
      { classId: class5.id, userId: siswas[8].id, role: "siswa" },
      { classId: class5.id, userId: siswas[9].id, role: "siswa" },
    ]

    for (const cm of classMembers) {
      await db.classUser.create({ data: cm })
    }

    // Create sample materials
    const materials = [
      { title: "Pengenalan Python", content: "Materi dasar pemrograman Python meliputi variabel, tipe data, dan operator.", type: "text", classId: class1.id, subjectId: subjects[0].id, uploaderId: guru1.id },
      { title: "HTML & CSS Fundamental", content: "Belajar dasar HTML5 dan CSS3 untuk membangun halaman web.", type: "text", classId: class1.id, subjectId: subjects[1].id, uploaderId: guru1.id },
      { title: "Pengenalan SQL", content: "Materi pengenalan Structured Query Language untuk mengelola database.", type: "text", classId: class1.id, subjectId: subjects[2].id, uploaderId: guru1.id },
      { title: "Video Tutorial JavaScript", content: "Video pembelajaran JavaScript dasar", type: "video", videoUrl: "https://www.youtube.com/watch?v=dQw4w9WgXcQ", classId: class2.id, subjectId: subjects[1].id, uploaderId: guru1.id },
      { title: "Modul Pendidikan Agama", content: "Modul semester 1 Pendidikan Agama Islam", type: "text", classId: class4.id, subjectId: subjects[5].id, uploaderId: guru3.id },
      { title: "Matematika Diskrit", content: "Materi matematika diskrit untuk siswa SMK", type: "text", classId: class5.id, subjectId: subjects[8].id, uploaderId: guru2.id },
    ]

    for (const m of materials) {
      await db.material.create({ data: m })
    }

    // Create sample assignments
    const now = new Date()
    const assignments = [
      { title: "Tugas 1 - Program Hello World", description: "Buat program Hello World menggunakan Python dengan input dan output.", deadline: new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000), classId: class1.id, subjectId: subjects[0].id, creatorId: guru1.id, maxScore: 100 },
      { title: "Tugas 2 - Halaman Web Personal", description: "Buat halaman web personal menggunakan HTML dan CSS.", deadline: new Date(now.getTime() + 14 * 24 * 60 * 60 * 1000), classId: class1.id, subjectId: subjects[1].id, creatorId: guru1.id, maxScore: 100 },
      { title: "Tugas SQL - CRUD", description: "Buat query SQL untuk operasi CRUD pada tabel mahasiswa.", deadline: new Date(now.getTime() + 10 * 24 * 60 * 60 * 1000), classId: class1.id, subjectId: subjects[2].id, creatorId: guru1.id, maxScore: 100 },
      { title: "Tugas OOP - Class & Object", description: "Implementasikan class dan object dalam Java.", deadline: new Date(now.getTime() + 21 * 24 * 60 * 60 * 1000), classId: class3.id, subjectId: subjects[3].id, creatorId: guru2.id, maxScore: 100 },
      { title: "Essay PKn", description: "Tulis essay tentang Pancasila dalam kehidupan sehari-hari.", deadline: new Date(now.getTime() + 5 * 24 * 60 * 60 * 1000), classId: class4.id, subjectId: subjects[6].id, creatorId: guru3.id, maxScore: 80 },
      { title: "Tugas Matematika - Limit", description: "Selesaikan soal-soal limit fungsi aljabar.", deadline: new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000), classId: class5.id, subjectId: subjects[8].id, creatorId: guru2.id, maxScore: 100 },
    ]

    const createdAssignments = []
    for (const a of assignments) {
      createdAssignments.push(await db.assignment.create({ data: a }))
    }

    // Create sample submissions
    const submission1 = await db.submission.create({
      data: {
        assignmentId: createdAssignments[0].id,
        studentId: siswas[0].id,
        content: "print('Hello World')\nname = input('Masukkan nama: ')\nprint(f'Hello, {name}!')",
        status: "graded",
      },
    })

    await db.grade.create({
      data: {
        submissionId: submission1.id,
        score: 90,
        feedback: "Bagus! Tapi bisa ditambahkan validasi input.",
        gradedById: guru1.id,
        studentId: siswas[0].id,
        assignmentId: createdAssignments[0].id,
      },
    })

    const submission2 = await db.submission.create({
      data: {
        assignmentId: createdAssignments[0].id,
        studentId: siswas[1].id,
        content: "print('Hello World')",
        status: "graded",
      },
    })

    await db.grade.create({
      data: {
        submissionId: submission2.id,
        score: 70,
        feedback: "Perlu ditambahkan input dan output yang lebih lengkap.",
        gradedById: guru1.id,
        studentId: siswas[1].id,
        assignmentId: createdAssignments[0].id,
      },
    })

    await db.submission.create({
      data: {
        assignmentId: createdAssignments[1].id,
        studentId: siswas[0].id,
        content: "Halaman web personal dengan HTML dan CSS sudah selesai.",
        status: "submitted",
      },
    })

    // Create sample announcements
    await db.announcement.create({
      data: {
        title: "Selamat Datang di Semester Ganjil 2024/2025",
        content: "Selamat datang di semester ganjil tahun ajaran 2024/2025. Semoga semua siswa dapat mengikuti pembelajaran dengan baik dan mencapai hasil yang memuaskan.",
        authorId: admin.id,
        priority: "important",
      },
    })

    await db.announcement.create({
      data: {
        title: "Jadwal UTS Semester Ganjil",
        content: "Ujian Tengah Semester akan dilaksanakan pada tanggal 15-20 Oktober 2024. Harap mempersiapkan diri dengan baik.",
        classId: class1.id,
        authorId: guru1.id,
        priority: "urgent",
      },
    })

    await db.announcement.create({
      data: {
        title: "Pembaruan Materi Pemrograman Web",
        content: "Materi baru tentang CSS Flexbox dan Grid telah ditambahkan. Silakan pelajari sebelum pertemuan minggu depan.",
        classId: class1.id,
        authorId: guru1.id,
        priority: "normal",
      },
    })

    // Create sample discussions
    const disc1 = await db.discussion.create({
      data: {
        title: "Cara mengatasi error pada Python?",
        content: "Saya mendapatkan error 'TypeError: unsupported operand type(s)' saat menjumlahkan string dan integer. Bagaimana cara mengatasinya?",
        classId: class1.id,
        authorId: siswas[0].id,
      },
    })

    await db.discussion.create({
      data: {
        title: "Re: Cara mengatasi error pada Python?",
        content: "Itu karena kamu mencoba menjumlahkan tipe data yang berbeda. Gunakan int() atau str() untuk konversi tipe data terlebih dahulu. Contoh: int('5') + 3",
        classId: class1.id,
        authorId: guru1.id,
        parentId: disc1.id,
      },
    })

    await db.discussion.create({
      data: {
        title: "Tips belajar SQL",
        content: "Ada yang bisa berbagi tips belajar SQL? Saya masih bingung dengan JOIN.",
        classId: class1.id,
        authorId: siswas[2].id,
      },
    })

    return NextResponse.json({
      message: "Data seed berhasil dibuat!",
      stats: {
        users: await db.user.count(),
        classes: await db.class.count(),
        subjects: await db.subject.count(),
        materials: await db.material.count(),
        assignments: await db.assignment.count(),
        submissions: await db.submission.count(),
        announcements: await db.announcement.count(),
        discussions: await db.discussion.count(),
        grades: await db.grade.count(),
      },
      accounts: {
        admin: { email: "admin@smkth.sch.id", password: "admin123" },
        guru: { email: "budi@smkth.sch.id", password: "guru123" },
        siswa: { email: "andi@siswa.sch.id", password: "siswa123" },
      },
    })
  } catch (error) {
    console.error(error)
    return NextResponse.json({ error: "Gagal membuat data seed" }, { status: 500 })
  }
}
