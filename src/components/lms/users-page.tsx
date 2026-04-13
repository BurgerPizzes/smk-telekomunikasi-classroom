'use client'

import { useState, useEffect } from 'react'
import { useAuthStore } from '@/stores/auth-store'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog'
import { Search, Plus, Pencil, Trash2, Users, Shield, GraduationCap, UserCheck, Loader2, Filter, UserPlus, Download } from 'lucide-react'
import { useToast } from '@/hooks/use-toast'

export function UsersPage() {
  const { user: currentUser } = useAuthStore()
  const { toast } = useToast()
  const [users, setUsers] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [roleFilter, setRoleFilter] = useState('all')
  const [dialogOpen, setDialogOpen] = useState(false)
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [selectedUser, setSelectedUser] = useState<any>(null)
  const [saving, setSaving] = useState(false)
  const [form, setForm] = useState({
    name: '', email: '', password: '', role: 'siswa', nipNis: '', phone: '', isActive: true,
  })

  useEffect(() => {
    loadUsers()
  }, [])

  const loadUsers = async () => {
    try {
      const res = await fetch('/api/users')
      if (res.ok) {
        const data = await res.json()
        setUsers(data)
      }
    } catch (error) {
      console.error(error)
    } finally {
      setLoading(false)
    }
  }

  const filteredUsers = users.filter((u: any) => {
    const matchSearch = !search || u.name?.toLowerCase().includes(search.toLowerCase()) || u.email?.toLowerCase().includes(search.toLowerCase()) || u.nipNis?.toLowerCase().includes(search.toLowerCase())
    const matchRole = roleFilter === 'all' || u.role === roleFilter
    return matchSearch && matchRole
  })

  const handleSave = async () => {
    setSaving(true)
    try {
      if (selectedUser) {
        const body: any = { id: selectedUser.id, name: form.name, email: form.email, role: form.role, nipNis: form.nipNis, phone: form.phone, isActive: form.isActive }
        if (form.password) body.password = form.password
        const res = await fetch('/api/users', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
        if (res.ok) {
          toast({ title: 'Berhasil', description: 'Data pengguna berhasil diperbarui' })
          loadUsers()
          setDialogOpen(false)
        } else {
          const data = await res.json()
          toast({ title: 'Gagal', description: data.error, variant: 'destructive' })
        }
      } else {
        const res = await fetch('/api/users', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) })
        if (res.ok) {
          toast({ title: 'Berhasil', description: 'Pengguna berhasil ditambahkan' })
          loadUsers()
          setDialogOpen(false)
        } else {
          const data = await res.json()
          toast({ title: 'Gagal', description: data.error, variant: 'destructive' })
        }
      }
    } catch (error) {
      toast({ title: 'Error', description: 'Terjadi kesalahan', variant: 'destructive' })
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async () => {
    if (!selectedUser) return
    try {
      const res = await fetch(`/api/users?id=${selectedUser.id}`, { method: 'DELETE' })
      if (res.ok) {
        toast({ title: 'Berhasil', description: 'Pengguna berhasil dihapus' })
        loadUsers()
        setDeleteDialogOpen(false)
      }
    } catch (error) {
      toast({ title: 'Error', description: 'Gagal menghapus pengguna', variant: 'destructive' })
    }
  }

  const openCreateDialog = () => {
    setSelectedUser(null)
    setForm({ name: '', email: '', password: '', role: 'siswa', nipNis: '', phone: '', isActive: true })
    setDialogOpen(true)
  }

  const openEditDialog = (user: any) => {
    setSelectedUser(user)
    setForm({ name: user.name, email: user.email, password: '', role: user.role, nipNis: user.nipNis || '', phone: user.phone || '', isActive: user.isActive })
    setDialogOpen(true)
  }

  const getRoleBadge = (role: string) => {
    switch (role) {
      case 'admin': return <Badge className="bg-violet-100 text-violet-800 dark:bg-violet-500/20 dark:text-violet-300 hover:bg-violet-100 dark:hover:bg-violet-500/20 border-0">Admin</Badge>
      case 'guru': return <Badge className="bg-blue-100 text-blue-800 dark:bg-blue-500/20 dark:text-blue-300 hover:bg-blue-100 dark:hover:bg-blue-500/20 border-0">Guru</Badge>
      case 'siswa': return <Badge className="bg-cyan-100 text-cyan-800 dark:bg-cyan-500/20 dark:text-cyan-300 hover:bg-cyan-100 dark:hover:bg-cyan-500/20 border-0">Siswa</Badge>
      default: return <Badge>{role}</Badge>
    }
  }

  const getRoleAvatarBg = (role: string) => {
    switch (role) {
      case 'admin': return 'bg-violet-100 text-violet-700 dark:bg-violet-500/30 dark:text-violet-300'
      case 'guru': return 'bg-blue-100 text-blue-700 dark:bg-blue-500/30 dark:text-blue-300'
      case 'siswa': return 'bg-cyan-100 text-cyan-700 dark:bg-cyan-500/30 dark:text-cyan-300'
      default: return 'bg-gray-100 text-gray-700'
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-violet-500" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 animate-slide-up">
        <div>
          <h2 className="text-2xl font-bold bg-gradient-to-r from-violet-600 via-blue-600 to-cyan-600 bg-clip-text text-transparent">
            Kelola Pengguna
          </h2>
          <p className="text-sm text-muted-foreground mt-1">Kelola akun admin, guru, dan siswa</p>
        </div>
        <div className="flex items-center gap-2">
          <Button onClick={openCreateDialog} className="gradient-primary btn-press text-white border-0 shadow-lg hover:shadow-xl hover:shadow-violet-500/20">
            <Plus className="w-4 h-4 mr-2" /> Tambah Pengguna
          </Button>
          <Button
            onClick={() => window.open('/api/export?type=users', '_blank')}
            variant="outline"
            className="glass-card border-0 btn-press hover:bg-white/10 dark:hover:bg-white/5"
          >
            <Download className="w-4 h-4 mr-2" /> Ekspor CSV
          </Button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 animate-slide-up stagger-1">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Cari nama, email, atau NIP/NIS..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10 glass-card border-0 focus:ring-2 focus:ring-violet-500/40 focus:shadow-[0_0_20px_rgba(124,58,237,0.15)]"
          />
        </div>
        <Select value={roleFilter} onValueChange={setRoleFilter}>
          <SelectTrigger className="w-full sm:w-44 glass-card border-0 focus:ring-2 focus:ring-violet-500/40">
            <Filter className="w-4 h-4 mr-2 text-muted-foreground" />
            <SelectValue placeholder="Filter Role" />
          </SelectTrigger>
          <SelectContent className="glass-card border-0">
            <SelectItem value="all">Semua</SelectItem>
            <SelectItem value="admin">Admin</SelectItem>
            <SelectItem value="guru">Guru</SelectItem>
            <SelectItem value="siswa">Siswa</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="glass-card hover-lift rounded-xl p-5 animate-slide-up stagger-2 glow-rose-soft">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-rose-500 to-red-600 flex items-center justify-center shadow-lg shadow-rose-500/20">
              <Shield className="w-6 h-6 text-white" />
            </div>
            <div>
              <p className="text-2xl font-bold">{users.filter(u => u.role === 'admin').length}</p>
              <p className="text-xs text-muted-foreground">Administrator</p>
            </div>
          </div>
        </div>
        <div className="glass-card hover-lift rounded-xl p-5 animate-slide-up stagger-3 glow-blue-soft">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-violet-600 flex items-center justify-center shadow-lg shadow-blue-500/20">
              <GraduationCap className="w-6 h-6 text-white" />
            </div>
            <div>
              <p className="text-2xl font-bold">{users.filter(u => u.role === 'guru').length}</p>
              <p className="text-xs text-muted-foreground">Guru</p>
            </div>
          </div>
        </div>
        <div className="glass-card hover-lift rounded-xl p-5 animate-slide-up stagger-4 glow-cyan-soft">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-cyan-500 to-sky-600 flex items-center justify-center shadow-lg shadow-cyan-500/20">
              <UserCheck className="w-6 h-6 text-white" />
            </div>
            <div>
              <p className="text-2xl font-bold">{users.filter(u => u.role === 'siswa').length}</p>
              <p className="text-xs text-muted-foreground">Siswa</p>
            </div>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="glass-card rounded-xl overflow-hidden animate-slide-up stagger-5">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="border-b border-white/10 dark:border-white/5 hover:bg-transparent">
                <TableHead className="text-muted-foreground font-semibold">Pengguna</TableHead>
                <TableHead className="text-muted-foreground font-semibold">NIP/NIS</TableHead>
                <TableHead className="text-muted-foreground font-semibold">Role</TableHead>
                <TableHead className="text-muted-foreground font-semibold">Status</TableHead>
                <TableHead className="text-muted-foreground font-semibold text-right">Aksi</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredUsers.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center py-16">
                    <div className="flex flex-col items-center gap-3">
                      <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-violet-500/20 to-blue-500/20 flex items-center justify-center animate-float">
                        <Users className="w-8 h-8 text-violet-400" />
                      </div>
                      <p className="text-muted-foreground">Tidak ada data pengguna</p>
                    </div>
                  </TableCell>
                </TableRow>
              ) : (
                filteredUsers.map((u: any, idx: number) => (
                  <TableRow
                    key={u.id}
                    className={`border-b border-white/5 dark:border-white/5 hover:bg-white/5 dark:hover:bg-white/5 transition-colors animate-slide-up`}
                    style={{ animationDelay: `${idx * 0.04}s` }}
                  >
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <Avatar className="w-9 h-9 ring-2 ring-violet-500/20">
                          <AvatarFallback className={`text-xs ${getRoleAvatarBg(u.role)}`}>
                            {u.name?.charAt(0)}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="text-sm font-medium">{u.name}</p>
                          <p className="text-xs text-muted-foreground">{u.email}</p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="text-sm font-mono text-muted-foreground">{u.nipNis || '-'}</TableCell>
                    <TableCell>{getRoleBadge(u.role)}</TableCell>
                    <TableCell>
                      <Badge
                        variant={u.isActive ? 'default' : 'secondary'}
                        className={u.isActive
                          ? 'bg-green-100 text-green-800 dark:bg-green-500/20 dark:text-green-300 border-0'
                          : 'bg-gray-100 text-gray-500 dark:bg-gray-500/20 dark:text-gray-400 border-0'
                        }
                      >
                        {u.isActive ? 'Aktif' : 'Nonaktif'}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => openEditDialog(u)}
                          className="h-8 w-8 hover:bg-violet-500/10 hover:text-violet-500 transition-colors"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </Button>
                        {u.id !== currentUser?.id && (
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => { setSelectedUser(u); setDeleteDialogOpen(true) }}
                            className="h-8 w-8 hover:bg-red-500/10 hover:text-red-500 transition-colors"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </Button>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </div>

      {/* Create/Edit Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-md glass-card border-white/20 dark:border-white/10 bg-white/80 dark:bg-gray-900/80 backdrop-blur-xl">
          <DialogHeader>
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-500 to-blue-600 flex items-center justify-center shadow-lg shadow-violet-500/20">
                <UserPlus className="w-5 h-5 text-white" />
              </div>
              <DialogTitle className="text-lg font-bold bg-gradient-to-r from-violet-600 via-blue-600 to-cyan-600 bg-clip-text text-transparent">
                {selectedUser ? 'Edit Pengguna' : 'Tambah Pengguna'}
              </DialogTitle>
            </div>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2 animate-fade-in" style={{ animationDelay: '0.05s' }}>
              <Label className="text-sm font-medium">Nama Lengkap</Label>
              <Input
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Masukkan nama lengkap"
                className="glass border-white/20 dark:border-white/10 focus:ring-2 focus:ring-violet-500/40 focus:border-violet-500/40"
              />
            </div>
            <div className="space-y-2 animate-fade-in" style={{ animationDelay: '0.1s' }}>
              <Label className="text-sm font-medium">Email</Label>
              <Input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="contoh@smkth.sch.id"
                className="glass border-white/20 dark:border-white/10 focus:ring-2 focus:ring-violet-500/40 focus:border-violet-500/40"
              />
            </div>
            <div className="space-y-2 animate-fade-in" style={{ animationDelay: '0.15s' }}>
              <Label className="text-sm font-medium">{selectedUser ? 'Password (kosongkan jika tidak diubah)' : 'Password'}</Label>
              <Input
                type="password"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                placeholder="Masukkan password"
                className="glass border-white/20 dark:border-white/10 focus:ring-2 focus:ring-violet-500/40 focus:border-violet-500/40"
              />
            </div>
            <div className="space-y-2 animate-fade-in" style={{ animationDelay: '0.2s' }}>
              <Label className="text-sm font-medium">Role</Label>
              <Select value={form.role} onValueChange={(v) => setForm({ ...form, role: v })}>
                <SelectTrigger className="glass border-white/20 dark:border-white/10 focus:ring-2 focus:ring-violet-500/40">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="glass-card border-0">
                  <SelectItem value="admin">Administrator</SelectItem>
                  <SelectItem value="guru">Guru</SelectItem>
                  <SelectItem value="siswa">Siswa</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2 animate-fade-in" style={{ animationDelay: '0.25s' }}>
              <Label className="text-sm font-medium">{form.role === 'guru' ? 'NIP' : 'NIS'}</Label>
              <Input
                value={form.nipNis}
                onChange={(e) => setForm({ ...form, nipNis: e.target.value })}
                placeholder={form.role === 'guru' ? 'Masukkan NIP' : 'Masukkan NIS'}
                className="glass border-white/20 dark:border-white/10 focus:ring-2 focus:ring-violet-500/40 focus:border-violet-500/40"
              />
            </div>
            <div className="space-y-2 animate-fade-in" style={{ animationDelay: '0.3s' }}>
              <Label className="text-sm font-medium">No. Telepon</Label>
              <Input
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="08xxxxxxxxxx"
                className="glass border-white/20 dark:border-white/10 focus:ring-2 focus:ring-violet-500/40 focus:border-violet-500/40"
              />
            </div>
          </div>
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setDialogOpen(false)} className="glass border-white/20 dark:border-white/10">Batal</Button>
            <Button onClick={handleSave} disabled={saving} className="gradient-primary btn-press text-white border-0 shadow-lg hover:shadow-xl hover:shadow-violet-500/20">
              {saving && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              {selectedUser ? 'Simpan' : 'Tambah'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Dialog */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent className="glass-card border-white/20 dark:border-white/10 bg-white/80 dark:bg-gray-900/80 backdrop-blur-xl">
          <AlertDialogHeader>
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-red-500 to-rose-600 flex items-center justify-center shadow-lg shadow-red-500/20">
                <Trash2 className="w-5 h-5 text-white" />
              </div>
              <AlertDialogTitle className="text-lg font-bold">Hapus Pengguna</AlertDialogTitle>
            </div>
            <AlertDialogDescription className="text-muted-foreground">
              Apakah Anda yakin ingin menghapus pengguna <strong className="text-foreground">{selectedUser?.name}</strong>? Tindakan ini tidak dapat dibatalkan.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="gap-2">
            <AlertDialogCancel className="glass border-white/20 dark:border-white/10">Batal</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-gradient-to-r from-red-500 to-rose-600 btn-press text-white border-0 shadow-lg hover:shadow-xl hover:shadow-red-500/20">Hapus</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
