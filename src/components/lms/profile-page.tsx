'use client'

import { useState, useEffect } from 'react'
import { useAuthStore } from '@/stores/auth-store'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Separator } from '@/components/ui/separator'
import {
  User, Mail, Phone, Shield, BookOpen, GraduationCap,
  Edit3, Save, Loader2, Camera, Key, Bell, CheckCircle2, X,
} from 'lucide-react'
import { useToast } from '@/hooks/use-toast'

export function ProfilePage() {
  const { user, fetchUser } = useAuthStore()
  const { toast } = useToast()
  const [editing, setEditing] = useState(false)
  const [saving, setSaving] = useState(false)
  const [changingPassword, setChangingPassword] = useState(false)
  const [form, setForm] = useState({
    name: '',
    phone: '',
  })
  const [passwordForm, setPasswordForm] = useState({
    current: '',
    newPassword: '',
    confirm: '',
  })

  useEffect(() => {
    if (user) {
      setForm({
        name: user.name || '',
        phone: user.phone || '',
      })
    }
  }, [user])

  const handleSave = async () => {
    setSaving(true)
    try {
      const res = await fetch('/api/users', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: user?.id,
          name: form.name,
          phone: form.phone,
        }),
      })
      if (res.ok) {
        toast({ title: 'Berhasil', description: 'Profil berhasil diperbarui' })
        setEditing(false)
        if (user?.email) fetchUser(user.email)
      } else {
        const data = await res.json()
        toast({ title: 'Gagal', description: data.error, variant: 'destructive' })
      }
    } catch {
      toast({ title: 'Error', description: 'Terjadi kesalahan', variant: 'destructive' })
    } finally {
      setSaving(false)
    }
  }

  const handleChangePassword = async () => {
    if (passwordForm.newPassword !== passwordForm.confirm) {
      toast({ title: 'Gagal', description: 'Password baru tidak cocok', variant: 'destructive' })
      return
    }
    if (passwordForm.newPassword.length < 6) {
      toast({ title: 'Gagal', description: 'Password minimal 6 karakter', variant: 'destructive' })
      return
    }
    setSaving(true)
    try {
      // Verify current password
      const loginRes = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: user?.email, password: passwordForm.current }),
      })
      if (!loginRes.ok) {
        toast({ title: 'Gagal', description: 'Password saat ini salah', variant: 'destructive' })
        setSaving(false)
        return
      }
      // Update password
      const res = await fetch('/api/users', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: user?.id,
          password: passwordForm.newPassword,
        }),
      })
      if (res.ok) {
        toast({ title: 'Berhasil', description: 'Password berhasil diubah' })
        setChangingPassword(false)
        setPasswordForm({ current: '', newPassword: '', confirm: '' })
      }
    } catch {
      toast({ title: 'Error', description: 'Terjadi kesalahan', variant: 'destructive' })
    } finally {
      setSaving(false)
    }
  }

  if (!user) return null

  const getRoleIcon = () => {
    switch (user.role) {
      case 'admin': return Shield
      case 'guru': return BookOpen
      default: return GraduationCap
    }
  }

  const getRoleGradient = () => {
    switch (user.role) {
      case 'admin': return 'from-rose-500 to-pink-600'
      case 'guru': return 'from-blue-500 to-violet-600'
      default: return 'from-cyan-500 to-blue-600'
    }
  }

  const getRoleBadgeColor = () => {
    switch (user.role) {
      case 'admin': return 'bg-rose-100 text-rose-800 dark:bg-rose-500/20 dark:text-rose-400'
      case 'guru': return 'bg-blue-100 text-blue-800 dark:bg-blue-500/20 dark:text-blue-400'
      default: return 'bg-cyan-100 text-cyan-800 dark:bg-cyan-500/20 dark:text-cyan-400'
    }
  }

  const RoleIcon = getRoleIcon()

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Profile Header */}
      <Card className="glass-card overflow-hidden">
        <div className={`h-32 bg-gradient-to-r ${getRoleGradient()} relative`}>
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_50%,rgba(255,255,255,0.1),transparent_70%)]" />
          <div className="absolute bottom-0 left-0 right-0 h-16 bg-gradient-to-t from-black/20 to-transparent" />
        </div>
        <div className="px-6 pb-6 -mt-12 relative">
          <div className="flex items-end gap-4">
            <div className="relative">
              <Avatar className="w-24 h-24 ring-4 ring-background shadow-xl">
                <AvatarFallback className={`text-2xl font-bold bg-gradient-to-br ${getRoleGradient()} text-white`}>
                  {user.name?.charAt(0)?.toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <button className="absolute bottom-0 right-0 w-8 h-8 rounded-full gradient-primary text-white flex items-center justify-center shadow-lg btn-press">
                <Camera className="w-4 h-4" />
              </button>
            </div>
            <div className="flex-1 pb-1">
              <h2 className="text-xl font-bold">{user.name}</h2>
              <div className="flex items-center gap-2 mt-1">
                <Badge className={getRoleBadgeColor()}>
                  <RoleIcon className="w-3 h-3 mr-1" />
                  {user.role === 'admin' ? 'Administrator' : user.role === 'guru' ? 'Guru' : 'Siswa'}
                </Badge>
                {user.isActive && (
                  <Badge className="bg-green-100 text-green-800 dark:bg-green-500/20 dark:text-green-400">
                    <CheckCircle2 className="w-3 h-3 mr-1" /> Aktif
                  </Badge>
                )}
              </div>
            </div>
            {!editing && (
              <Button
                onClick={() => setEditing(true)}
                variant="outline"
                className="btn-press hover:border-violet-500 hover:text-violet-600"
              >
                <Edit3 className="w-4 h-4 mr-2" /> Edit Profil
              </Button>
            )}
          </div>
        </div>
      </Card>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Profile Information */}
        <Card className="glass-card">
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg gradient-primary flex items-center justify-center">
                <User className="w-4 h-4 text-white" />
              </div>
              Informasi Profil
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {editing ? (
              <>
                <div className="space-y-2">
                  <Label>Nama Lengkap</Label>
                  <Input
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="bg-white/50 dark:bg-white/5 focus:border-violet-500"
                  />
                </div>
                <div className="space-y-2">
                  <Label>No. Telepon</Label>
                  <Input
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    className="bg-white/50 dark:bg-white/5 focus:border-violet-500"
                  />
                </div>
                <div className="flex gap-2 pt-2">
                  <Button onClick={handleSave} disabled={saving} className="gradient-primary text-white btn-press hover:opacity-90">
                    {saving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
                    Simpan
                  </Button>
                  <Button variant="outline" onClick={() => setEditing(false)} className="btn-press">
                    <X className="w-4 h-4 mr-2" /> Batal
                  </Button>
                </div>
              </>
            ) : (
              <div className="space-y-3">
                <div className="flex items-center gap-3 p-3 rounded-lg hover:bg-white/5 transition-colors">
                  <Mail className="w-4 h-4 text-violet-500" />
                  <div>
                    <p className="text-xs text-muted-foreground">Email</p>
                    <p className="text-sm font-medium">{user.email}</p>
                  </div>
                </div>
                <Separator className="bg-border/50" />
                <div className="flex items-center gap-3 p-3 rounded-lg hover:bg-white/5 transition-colors">
                  <User className="w-4 h-4 text-blue-500" />
                  <div>
                    <p className="text-xs text-muted-foreground">Nama</p>
                    <p className="text-sm font-medium">{user.name}</p>
                  </div>
                </div>
                <Separator className="bg-border/50" />
                <div className="flex items-center gap-3 p-3 rounded-lg hover:bg-white/5 transition-colors">
                  <Phone className="w-4 h-4 text-cyan-500" />
                  <div>
                    <p className="text-xs text-muted-foreground">Telepon</p>
                    <p className="text-sm font-medium">{user.phone || '-'}</p>
                  </div>
                </div>
                <Separator className="bg-border/50" />
                <div className="flex items-center gap-3 p-3 rounded-lg hover:bg-white/5 transition-colors">
                  <Shield className="w-4 h-4 text-rose-500" />
                  <div>
                    <p className="text-xs text-muted-foreground">NIP/NIS</p>
                    <p className="text-sm font-medium">{user.nipNis || '-'}</p>
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Security Settings */}
        <Card className="glass-card">
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg gradient-accent flex items-center justify-center">
                <Key className="w-4 h-4 text-white" />
              </div>
              Keamanan
            </CardTitle>
          </CardHeader>
          <CardContent>
            {changingPassword ? (
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label>Password Saat Ini</Label>
                  <Input
                    type="password"
                    value={passwordForm.current}
                    onChange={(e) => setPasswordForm({ ...passwordForm, current: e.target.value })}
                    className="bg-white/50 dark:bg-white/5 focus:border-violet-500"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Password Baru</Label>
                  <Input
                    type="password"
                    value={passwordForm.newPassword}
                    onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })}
                    className="bg-white/50 dark:bg-white/5 focus:border-violet-500"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Konfirmasi Password Baru</Label>
                  <Input
                    type="password"
                    value={passwordForm.confirm}
                    onChange={(e) => setPasswordForm({ ...passwordForm, confirm: e.target.value })}
                    className="bg-white/50 dark:bg-white/5 focus:border-violet-500"
                  />
                </div>
                <div className="flex gap-2 pt-2">
                  <Button onClick={handleChangePassword} disabled={saving} className="gradient-accent text-white btn-press hover:opacity-90">
                    {saving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
                    Ubah Password
                  </Button>
                  <Button variant="outline" onClick={() => { setChangingPassword(false); setPasswordForm({ current: '', newPassword: '', confirm: '' }) }} className="btn-press">
                    Batal
                  </Button>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 rounded-lg glass">
                  <div className="flex items-center gap-3">
                    <Key className="w-5 h-5 text-violet-500" />
                    <div>
                      <p className="text-sm font-medium">Password</p>
                      <p className="text-xs text-muted-foreground">Terakhir diubah: tidak diketahui</p>
                    </div>
                  </div>
                  <Button size="sm" variant="outline" onClick={() => setChangingPassword(true)} className="btn-press hover:border-violet-500">
                    Ubah
                  </Button>
                </div>
                <div className="flex items-center justify-between p-4 rounded-lg glass">
                  <div className="flex items-center gap-3">
                    <Bell className="w-5 h-5 text-cyan-500" />
                    <div>
                      <p className="text-sm font-medium">Notifikasi</p>
                      <p className="text-xs text-muted-foreground">Email & push notifications</p>
                    </div>
                  </div>
                  <Badge className="bg-green-100 text-green-800 dark:bg-green-500/20 dark:text-green-400">Aktif</Badge>
                </div>
                <div className="flex items-center justify-between p-4 rounded-lg glass">
                  <div className="flex items-center gap-3">
                    <Shield className="w-5 h-5 text-rose-500" />
                    <div>
                      <p className="text-sm font-medium">Autentikasi</p>
                      <p className="text-xs text-muted-foreground">Email & Password</p>
                    </div>
                  </div>
                  <Badge variant="outline" className="text-xs">Default</Badge>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Class Memberships */}
      {user.classMemberships && user.classMemberships.length > 0 && (
        <Card className="glass-card">
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg gradient-cool flex items-center justify-center">
                <GraduationCap className="w-4 h-4 text-white" />
              </div>
              Keanggotaan Kelas
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {user.classMemberships.map((m: any) => (
                <div key={m.id} className="p-3 rounded-lg glass hover-lift transition-all">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg gradient-primary flex items-center justify-center text-white text-sm font-bold">
                      {m.class?.name?.charAt(0) || 'K'}
                    </div>
                    <div>
                      <p className="text-sm font-medium">{m.class?.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {m.role === 'guru' ? 'Guru Pengampu' : 'Anggota'} • Bergabung {new Date(m.joinedAt).toLocaleDateString('id-ID')}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
