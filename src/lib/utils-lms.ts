export function generateJoinCode(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"
  let code = ""
  for (let i = 0; i < 6; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length))
  }
  return code
}

export function formatDate(date: Date | string): string {
  return new Date(date).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  })
}

export function formatDateTime(date: Date | string): string {
  return new Date(date).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  })
}

export function isOverdue(deadline: Date | string): boolean {
  return new Date(deadline) < new Date()
}

export function getSubjectTypeLabel(type: string): string {
  switch (type) {
    case "PPLG": return "PPLG (Pengembangan Perangkat Lunak & Gim)"
    case "Normatif": return "Normatif"
    case "Adaptif": return "Adaptif"
    default: return type
  }
}

export function getRoleLabel(role: string): string {
  switch (role) {
    case "admin": return "Administrator"
    case "guru": return "Guru"
    case "siswa": return "Siswa"
    default: return role
  }
}

export function getPriorityLabel(priority: string): string {
  switch (priority) {
    case "urgent": return "Mendesak"
    case "important": return "Penting"
    case "normal": return "Biasa"
    default: return priority
  }
}

export function getPriorityColor(priority: string): string {
  switch (priority) {
    case "urgent": return "bg-red-100 text-red-800 border-red-200"
    case "important": return "bg-amber-100 text-amber-800 border-amber-200"
    case "normal": return "bg-green-100 text-green-800 border-green-200"
    default: return "bg-gray-100 text-gray-800 border-gray-200"
  }
}
