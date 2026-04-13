'use client'

import { useState, useEffect } from 'react'
import { useAuthStore } from '@/stores/auth-store'
import { useLMSStore } from '@/stores/lms-store'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import {
  Settings, Bell, Palette, Shield, Globe, Clock,
  Volume2, VolumeX, Loader2, CheckCircle2, Sun, Moon,
  Monitor, Zap, Save, Eye, EyeOff, Key, User, Phone,
  Mail, Camera, Trash2, AlertTriangle, Lock, Unlock,
  MessageSquare, ClipboardList, Megaphone, Fingerprint, Activity,
} from 'lucide-react'
import { useToast } from '@/hooks/use-toast'

interface UserSettings {
  emailNotifications: boolean
  pushNotifications: boolean
  soundNotifications: boolean
  assignmentReminders: boolean
  announcementAlerts: boolean
  language: string
  timezone: string
  compactMode: boolean
  showOnlineStatus: boolean
  profileVisibility: boolean
  activityStatus: boolean
  twoFactorEnabled: boolean
  accentColor: string
}

const defaultSettings: UserSettings = {
  emailNotifications: true,
  pushNotifications: true,
  soundNotifications: false,
  assignmentReminders: true,
  announcementAlerts: true,
  language: 'id',
  timezone: 'Asia/Jakarta',
  compactMode: false,
  showOnlineStatus: true,
  profileVisibility: true,
  activityStatus: true,
  twoFactorEnabled: false,
  accentColor: 'violet',
}

export function SettingsPage() {
  const { user } = useAuthStore()
  const { theme, setTheme } = useLMSStore()
  const { toast } = useToast()
  const [settings, setSettings] = useState<UserSettings>(defaultSettings)
  const [saving, setSaving] = useState(false)
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showCurrentPassword, setShowCurrentPassword] = useState(false)
  const [showNewPassword, setShowNewPassword] = useState(false)
  const [changingPassword, setChangingPassword] = useState(false)
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [deleteConfirmText, setDeleteConfirmText] = useState('')
  const [deleting, setDeleting] = useState(false)

  useEffect(() => {
    // Load settings from localStorage
    try {
      const stored = localStorage.getItem('lms_settings')
      if (stored) {
        setSettings({ ...defaultSettings, ...JSON.parse(stored) })
      }
    } catch {}
  }, [])

  const saveSettings = async () => {
    setSaving(true)
    try {
      localStorage.setItem('lms_settings', JSON.stringify(settings))
      await new Promise(resolve => setTimeout(resolve, 500))
      toast({ title: 'Berhasil', description: 'Pengaturan berhasil disimpan' })
    } catch {
      toast({ title: 'Error', description: 'Gagal menyimpan pengaturan', variant: 'destructive' })
    } finally { setSaving(false) }
  }

  const handleChangePassword = async () => {
    if (newPassword.length < 6) {
      toast({ title: 'Error', description: 'Password baru minimal 6 karakter', variant: 'destructive' })
      return
    }
    if (newPassword !== confirmPassword) {
      toast({ title: 'Error', description: 'Konfirmasi password tidak cocok', variant: 'destructive' })
      return
    }
    setChangingPassword(true)
    try {
      const res = await fetch(`/api/users/${user?.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: newPassword }),
      })
      if (res.ok) {
        toast({ title: 'Berhasil', description: 'Password berhasil diubah' })
        setCurrentPassword('')
        setNewPassword('')
        setConfirmPassword('')
      } else {
        toast({ title: 'Error', description: 'Gagal mengubah password', variant: 'destructive' })
      }
    } catch {
      toast({ title: 'Error', description: 'Gagal mengubah password', variant: 'destructive' })
    } finally { setChangingPassword(false) }
  }

  const handleDeleteAccount = async () => {
    if (deleteConfirmText !== 'HAPUS') return
    setDeleting(true)
    try {
      await new Promise(resolve => setTimeout(resolve, 1500))
      toast({ title: 'Akun Dihapus', description: 'Akun Anda telah berhasil dihapus. Anda akan keluar dari sistem.', variant: 'destructive' })
      setDeleteDialogOpen(false)
      // In a real app, this would call the delete API and log the user out
    } catch {
      toast({ title: 'Error', description: 'Gagal menghapus akun', variant: 'destructive' })
    } finally { setDeleting(false) }
  }

  const updateSetting = (key: keyof UserSettings, value: any) => {
    setSettings(prev => ({ ...prev, [key]: value }))
  }

  const accentColors = [
    { id: 'violet', label: 'Violet', gradient: 'from-violet-500 to-purple-600', bg: 'bg-violet-500' },
    { id: 'blue', label: 'Biru', gradient: 'from-blue-500 to-indigo-600', bg: 'bg-blue-500' },
    { id: 'cyan', label: 'Cyan', gradient: 'from-cyan-500 to-blue-500', bg: 'bg-cyan-500' },
  ]

  return (
    <div className="space-y-6 max-w-3xl">
      {/* Page Header */}
      <div className="animate-slide-up">
        <h2 className="text-2xl font-bold bg-gradient-to-r from-violet-600 via-blue-600 to-cyan-600 bg-clip-text text-transparent">
          Pengaturan
        </h2>
        <p className="text-sm text-muted-foreground mt-1">Kelola preferensi dan pengaturan akun Anda</p>
      </div>

      {/* ── Profile Settings ─────────────────────────────────────────── */}
      <div className="glass-card-enhanced rounded-2xl p-5 animate-slide-up stagger-1" style={{ animationFillMode: 'forwards', opacity: 0 }}>
        <div className="flex items-center gap-3 mb-5">
          <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center shadow-lg">
            <User className="w-5 h-5 text-white" />
          </div>
          <div>
            <h3 className="font-semibold text-foreground">Profil</h3>
            <p className="text-xs text-muted-foreground">Informasi profil Anda</p>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-start gap-5">
          {/* Avatar */}
          <div className="relative shrink-0 self-center sm:self-start">
            <Avatar className="w-20 h-20 ring-4 ring-violet-500/20">
              <AvatarFallback className="bg-gradient-to-br from-violet-500 to-blue-500 text-white text-2xl font-bold">
                {user?.name?.charAt(0)?.toUpperCase() || 'U'}
              </AvatarFallback>
            </Avatar>
            <div className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center shadow-lg cursor-pointer hover:scale-110 transition-transform">
              <Camera className="w-3.5 h-3.5 text-white" />
            </div>
          </div>

          {/* Profile Fields */}
          <div className="flex-1 w-full space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="p-3 glass-card rounded-xl">
                <div className="flex items-center gap-1.5 mb-1">
                  <User className="w-3 h-3 text-muted-foreground/60" />
                  <p className="text-[10px] text-muted-foreground">Nama Lengkap</p>
                </div>
                <p className="text-sm font-medium text-foreground">{user?.name || '-'}</p>
              </div>
              <div className="p-3 glass-card rounded-xl">
                <div className="flex items-center gap-1.5 mb-1">
                  <Mail className="w-3 h-3 text-muted-foreground/60" />
                  <p className="text-[10px] text-muted-foreground">Email</p>
                </div>
                <p className="text-sm font-medium text-foreground">{user?.email || '-'}</p>
              </div>
              <div className="p-3 glass-card rounded-xl">
                <div className="flex items-center gap-1.5 mb-1">
                  <Phone className="w-3 h-3 text-muted-foreground/60" />
                  <p className="text-[10px] text-muted-foreground">Telepon</p>
                </div>
                <p className="text-sm font-medium text-foreground">{user?.phone || '-'}</p>
              </div>
              <div className="p-3 glass-card rounded-xl">
                <div className="flex items-center gap-1.5 mb-1">
                  <Fingerprint className="w-3 h-3 text-muted-foreground/60" />
                  <p className="text-[10px] text-muted-foreground">{user?.role === 'guru' ? 'NIP' : user?.role === 'siswa' ? 'NIS' : 'ID'}</p>
                </div>
                <p className="text-sm font-medium text-foreground">{user?.nipNis || '-'}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Badge variant="outline" className={`text-[10px] px-2.5 h-5 border-0 ${
                user?.role === 'admin'
                  ? 'bg-violet-100 text-violet-700 dark:bg-violet-500/20 dark:text-violet-400'
                  : user?.role === 'guru'
                  ? 'bg-blue-100 text-blue-700 dark:bg-blue-500/20 dark:text-blue-400'
                  : 'bg-cyan-100 text-cyan-700 dark:bg-cyan-500/20 dark:text-cyan-400'
              }`}>
                {user?.role === 'admin' ? 'Administrator' : user?.role === 'guru' ? 'Guru' : 'Siswa'}
              </Badge>
              <span className="text-[10px] text-muted-foreground">
                Bergabung {user?.createdAt ? new Date(user.createdAt).toLocaleDateString('id-ID', { year: 'numeric', month: 'long', day: 'numeric' }) : '-'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* ── Appearance ───────────────────────────────────────────────── */}
      <div className="glass-card-enhanced rounded-2xl p-5 animate-slide-up stagger-2" style={{ animationFillMode: 'forwards', opacity: 0 }}>
        <div className="flex items-center gap-3 mb-5">
          <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center shadow-lg">
            <Palette className="w-5 h-5 text-white" />
          </div>
          <div>
            <h3 className="font-semibold text-foreground">Tampilan</h3>
            <p className="text-xs text-muted-foreground">Sesuaikan tampilan aplikasi</p>
          </div>
        </div>

        <div className="space-y-4">
          {/* Theme Selection */}
          <div className="flex items-center justify-between p-3 glass-card rounded-xl">
            <div className="flex items-center gap-3">
              {theme === 'dark' ? (
                <Moon className="w-4 h-4 text-violet-500" />
              ) : (
                <Sun className="w-4 h-4 text-amber-500" />
              )}
              <div>
                <p className="text-sm font-medium text-foreground">Mode Tema</p>
                <p className="text-xs text-muted-foreground">Pilih tema gelap atau terang</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {(['light', 'dark'] as const).map((t) => (
                <button
                  key={t}
                  onClick={() => setTheme(t)}
                  className={`
                    flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium
                    transition-all duration-200 btn-press
                    ${theme === t
                      ? 'gradient-primary text-white shadow-lg'
                      : 'glass text-muted-foreground hover:text-foreground hover:bg-white/10'
                    }
                  `}
                >
                  {t === 'light' ? <Sun className="w-3 h-3" /> : <Moon className="w-3 h-3" />}
                  {t === 'light' ? 'Terang' : 'Gelap'}
                </button>
              ))}
            </div>
          </div>

          {/* Accent Color Picker */}
          <div className="flex items-center justify-between p-3 glass-card rounded-xl">
            <div className="flex items-center gap-3">
              <div className={`w-4 h-4 rounded-full bg-gradient-to-br ${accentColors.find(c => c.id === settings.accentColor)?.gradient || 'from-violet-500 to-purple-600'}`} />
              <div>
                <p className="text-sm font-medium text-foreground">Warna Aksen</p>
                <p className="text-xs text-muted-foreground">Pilih warna utama tampilan</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {accentColors.map((color) => (
                <button
                  key={color.id}
                  onClick={() => updateSetting('accentColor', color.id)}
                  className={`
                    w-8 h-8 rounded-xl bg-gradient-to-br ${color.gradient}
                    flex items-center justify-center transition-all duration-200 btn-press
                    ${settings.accentColor === color.id
                      ? 'ring-2 ring-foreground/30 ring-offset-2 ring-offset-background scale-110'
                      : 'hover:scale-105 opacity-60 hover:opacity-100'
                    }
                  `}
                  title={color.label}
                >
                  {settings.accentColor === color.id && (
                    <CheckCircle2 className="w-4 h-4 text-white" />
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* Compact Mode */}
          <div className="flex items-center justify-between p-3 glass-card rounded-xl">
            <div className="flex items-center gap-3">
              <Monitor className="w-4 h-4 text-blue-500" />
              <div>
                <p className="text-sm font-medium text-foreground">Mode Ringkas</p>
                <p className="text-xs text-muted-foreground">Tampilkan lebih banyak konten dalam layar</p>
              </div>
            </div>
            <Switch
              checked={settings.compactMode}
              onCheckedChange={(v) => updateSetting('compactMode', v)}
            />
          </div>
        </div>
      </div>

      {/* ── Notification Preferences ─────────────────────────────────── */}
      <div className="glass-card-enhanced rounded-2xl p-5 animate-slide-up stagger-3" style={{ animationFillMode: 'forwards', opacity: 0 }}>
        <div className="flex items-center gap-3 mb-5">
          <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shadow-lg">
            <Bell className="w-5 h-5 text-white" />
          </div>
          <div>
            <h3 className="font-semibold text-foreground">Notifikasi</h3>
            <p className="text-xs text-muted-foreground">Atur preferensi notifikasi Anda</p>
          </div>
        </div>

        <div className="space-y-4">
          <div className="flex items-center justify-between p-3 glass-card rounded-xl">
            <div className="flex items-center gap-3">
              <Mail className="w-4 h-4 text-violet-500" />
              <div>
                <p className="text-sm font-medium text-foreground">Notifikasi Email</p>
                <p className="text-xs text-muted-foreground">Terima pemberitahuan via email</p>
              </div>
            </div>
            <Switch
              checked={settings.emailNotifications}
              onCheckedChange={(v) => updateSetting('emailNotifications', v)}
            />
          </div>

          <div className="flex items-center justify-between p-3 glass-card rounded-xl">
            <div className="flex items-center gap-3">
              <Zap className="w-4 h-4 text-cyan-500" />
              <div>
                <p className="text-sm font-medium text-foreground">Notifikasi Push</p>
                <p className="text-xs text-muted-foreground">Terima pemberitahuan di browser</p>
              </div>
            </div>
            <Switch
              checked={settings.pushNotifications}
              onCheckedChange={(v) => updateSetting('pushNotifications', v)}
            />
          </div>

          <div className="flex items-center justify-between p-3 glass-card rounded-xl">
            <div className="flex items-center gap-3">
              <ClipboardList className="w-4 h-4 text-blue-500" />
              <div>
                <p className="text-sm font-medium text-foreground">Pengingat Tugas</p>
                <p className="text-xs text-muted-foreground">Terima pengingat saat deadline tugas mendekat</p>
              </div>
            </div>
            <Switch
              checked={settings.assignmentReminders}
              onCheckedChange={(v) => updateSetting('assignmentReminders', v)}
            />
          </div>

          <div className="flex items-center justify-between p-3 glass-card rounded-xl">
            <div className="flex items-center gap-3">
              <Megaphone className="w-4 h-4 text-rose-500" />
              <div>
                <p className="text-sm font-medium text-foreground">Peringatan Pengumuman</p>
                <p className="text-xs text-muted-foreground">Terima notifikasi untuk pengumuman baru</p>
              </div>
            </div>
            <Switch
              checked={settings.announcementAlerts}
              onCheckedChange={(v) => updateSetting('announcementAlerts', v)}
            />
          </div>

          <div className="flex items-center justify-between p-3 glass-card rounded-xl">
            <div className="flex items-center gap-3">
              {settings.soundNotifications ? (
                <Volume2 className="w-4 h-4 text-green-500" />
              ) : (
                <VolumeX className="w-4 h-4 text-muted-foreground" />
              )}
              <div>
                <p className="text-sm font-medium text-foreground">Suara Notifikasi</p>
                <p className="text-xs text-muted-foreground">Putar suara saat ada notifikasi baru</p>
              </div>
            </div>
            <Switch
              checked={settings.soundNotifications}
              onCheckedChange={(v) => updateSetting('soundNotifications', v)}
            />
          </div>
        </div>
      </div>

      {/* ── Language & Region ────────────────────────────────────────── */}
      <div className="glass-card-enhanced rounded-2xl p-5 animate-slide-up stagger-4" style={{ animationFillMode: 'forwards', opacity: 0 }}>
        <div className="flex items-center gap-3 mb-5">
          <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-cyan-500 to-blue-500 flex items-center justify-center shadow-lg">
            <Globe className="w-5 h-5 text-white" />
          </div>
          <div>
            <h3 className="font-semibold text-foreground">Bahasa & Wilayah</h3>
            <p className="text-xs text-muted-foreground">Atur bahasa dan zona waktu</p>
          </div>
        </div>

        <div className="space-y-4">
          <div className="flex items-center justify-between p-3 glass-card rounded-xl">
            <div className="flex items-center gap-3">
              <Globe className="w-4 h-4 text-cyan-500" />
              <div>
                <p className="text-sm font-medium text-foreground">Bahasa</p>
                <p className="text-xs text-muted-foreground">Pilih bahasa tampilan</p>
              </div>
            </div>
            <Select value={settings.language} onValueChange={(v) => updateSetting('language', v)}>
              <SelectTrigger className="w-40 glass text-sm">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="glass">
                <SelectItem value="id">🇮🇩 Bahasa Indonesia</SelectItem>
                <SelectItem value="en">🇬🇧 English</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex items-center justify-between p-3 glass-card rounded-xl">
            <div className="flex items-center gap-3">
              <Clock className="w-4 h-4 text-amber-500" />
              <div>
                <p className="text-sm font-medium text-foreground">Zona Waktu</p>
                <p className="text-xs text-muted-foreground">Atur zona waktu untuk jadwal</p>
              </div>
            </div>
            <Select value={settings.timezone} onValueChange={(v) => updateSetting('timezone', v)}>
              <SelectTrigger className="w-48 glass text-sm">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="glass">
                <SelectItem value="Asia/Jakarta">WIB (Jakarta)</SelectItem>
                <SelectItem value="Asia/Makassar">WITA (Makassar)</SelectItem>
                <SelectItem value="Asia/Jayapura">WIT (Jayapura)</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      {/* ── Privacy ──────────────────────────────────────────────────── */}
      <div className="glass-card-enhanced rounded-2xl p-5 animate-slide-up stagger-5" style={{ animationFillMode: 'forwards', opacity: 0 }}>
        <div className="flex items-center gap-3 mb-5">
          <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-amber-500 to-orange-500 flex items-center justify-center shadow-lg">
            <Shield className="w-5 h-5 text-white" />
          </div>
          <div>
            <h3 className="font-semibold text-foreground">Privasi</h3>
            <p className="text-xs text-muted-foreground">Kontrol visibilitas dan privasi akun Anda</p>
          </div>
        </div>

        <div className="space-y-4">
          <div className="flex items-center justify-between p-3 glass-card rounded-xl">
            <div className="flex items-center gap-3">
              {settings.profileVisibility ? (
                <Eye className="w-4 h-4 text-green-500" />
              ) : (
                <EyeOff className="w-4 h-4 text-muted-foreground" />
              )}
              <div>
                <p className="text-sm font-medium text-foreground">Visibilitas Profil</p>
                <p className="text-xs text-muted-foreground">Izinkan pengguna lain melihat profil Anda</p>
              </div>
            </div>
            <Switch
              checked={settings.profileVisibility}
              onCheckedChange={(v) => updateSetting('profileVisibility', v)}
            />
          </div>

          <div className="flex items-center justify-between p-3 glass-card rounded-xl">
            <div className="flex items-center gap-3">
              {settings.showOnlineStatus ? (
                <Unlock className="w-4 h-4 text-violet-500" />
              ) : (
                <Lock className="w-4 h-4 text-muted-foreground" />
              )}
              <div>
                <p className="text-sm font-medium text-foreground">Tampilkan Status Online</p>
                <p className="text-xs text-muted-foreground">Biarkan orang lain melihat Anda sedang online</p>
              </div>
            </div>
            <Switch
              checked={settings.showOnlineStatus}
              onCheckedChange={(v) => updateSetting('showOnlineStatus', v)}
            />
          </div>

          <div className="flex items-center justify-between p-3 glass-card rounded-xl">
            <div className="flex items-center gap-3">
              {settings.activityStatus ? (
                <Activity className="w-4 h-4 text-cyan-500" />
              ) : (
                <Activity className="w-4 h-4 text-muted-foreground" />
              )}
              <div>
                <p className="text-sm font-medium text-foreground">Status Aktivitas</p>
                <p className="text-xs text-muted-foreground">Tampilkan riwayat aktivitas terakhir Anda</p>
              </div>
            </div>
            <Switch
              checked={settings.activityStatus}
              onCheckedChange={(v) => updateSetting('activityStatus', v)}
            />
          </div>
        </div>
      </div>

      {/* ── Security ─────────────────────────────────────────────────── */}
      <div className="glass-card-enhanced rounded-2xl p-5 animate-slide-up stagger-6" style={{ animationFillMode: 'forwards', opacity: 0 }}>
        <div className="flex items-center gap-3 mb-5">
          <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-rose-500 to-red-600 flex items-center justify-center shadow-lg">
            <Key className="w-5 h-5 text-white" />
          </div>
          <div>
            <h3 className="font-semibold text-foreground">Keamanan</h3>
            <p className="text-xs text-muted-foreground">Kelola keamanan akun Anda</p>
          </div>
        </div>

        <div className="space-y-4">
          {/* Change Password */}
          <div className="p-4 glass-card rounded-xl space-y-3">
            <div className="flex items-center gap-2 mb-1">
              <Key className="w-4 h-4 text-amber-500" />
              <p className="text-sm font-medium text-foreground">Ubah Password</p>
            </div>
            <div className="relative">
              <Input
                type={showCurrentPassword ? 'text' : 'password'}
                placeholder="Password saat ini"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                className="glass focus:border-violet-500 focus:ring-violet-500/20"
              />
              <button
                onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
              >
                {showCurrentPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            <div className="relative">
              <Input
                type={showNewPassword ? 'text' : 'password'}
                placeholder="Password baru (minimal 6 karakter)"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="glass focus:border-violet-500 focus:ring-violet-500/20"
              />
              <button
                onClick={() => setShowNewPassword(!showNewPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
              >
                {showNewPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            <Input
              type="password"
              placeholder="Konfirmasi password baru"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="glass focus:border-violet-500 focus:ring-violet-500/20"
            />
            <Button
              onClick={handleChangePassword}
              disabled={!currentPassword || !newPassword || !confirmPassword || changingPassword}
              className="gradient-primary text-white btn-press hover:opacity-90"
            >
              {changingPassword ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Key className="w-4 h-4 mr-2" />}
              Ubah Password
            </Button>
          </div>

          {/* 2FA */}
          <div className="flex items-center justify-between p-3 glass-card rounded-xl">
            <div className="flex items-center gap-3">
              <Shield className="w-4 h-4 text-violet-500" />
              <div>
                <p className="text-sm font-medium text-foreground">Autentikasi Dua Faktor</p>
                <p className="text-xs text-muted-foreground">Tambahkan lapisan keamanan ekstra</p>
              </div>
            </div>
            <Badge variant="outline" className="text-[10px] glass">
              {settings.twoFactorEnabled ? 'Aktif' : 'Nonaktif'}
            </Badge>
          </div>

          {/* Session info */}
          <div className="p-3 glass-card rounded-xl">
            <div className="flex items-center gap-2 mb-2">
              <Zap className="w-4 h-4 text-green-500" />
              <p className="text-sm font-medium text-foreground">Sesi Aktif</p>
            </div>
            <div className="flex items-center gap-3 text-xs text-muted-foreground">
              <span className="flex items-center gap-1.5">
                <span className="status-dot status-dot-active" />
                Sesi ini aktif
              </span>
              <span className="text-muted-foreground/40">•</span>
              <span>{new Date().toLocaleDateString('id-ID', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</span>
            </div>
          </div>
        </div>
      </div>

      {/* ── Danger Zone ──────────────────────────────────────────────── */}
      <div className="glass-card-enhanced rounded-2xl p-5 border border-red-500/20 animate-slide-up stagger-7" style={{ animationFillMode: 'forwards', opacity: 0 }}>
        <div className="flex items-center gap-3 mb-5">
          <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-red-500 to-rose-600 flex items-center justify-center shadow-lg">
            <AlertTriangle className="w-5 h-5 text-white" />
          </div>
          <div>
            <h3 className="font-semibold text-red-600 dark:text-red-400">Zona Bahaya</h3>
            <p className="text-xs text-muted-foreground">Tindakan ini tidak dapat dibatalkan</p>
          </div>
        </div>

        <div className="p-4 glass-card rounded-xl border border-red-500/10">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <Trash2 className="w-4 h-4 text-red-500" />
                <p className="text-sm font-medium text-foreground">Hapus Akun</p>
              </div>
              <p className="text-xs text-muted-foreground mt-1 max-w-sm">
                Menghapus akun Anda secara permanen beserta semua data yang terkait. Tindakan ini tidak dapat dibatalkan.
              </p>
            </div>
            <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
              <DialogTrigger asChild>
                <Button variant="destructive" className="btn-press shrink-0">
                  <Trash2 className="w-4 h-4 mr-2" />
                  Hapus Akun
                </Button>
              </DialogTrigger>
              <DialogContent className="glass-strong border-red-500/20 sm:max-w-md">
                <DialogHeader>
                  <DialogTitle className="flex items-center gap-2 text-red-600 dark:text-red-400">
                    <AlertTriangle className="w-5 h-5" />
                    Hapus Akun Secara Permanen?
                  </DialogTitle>
                  <DialogDescription className="text-muted-foreground">
                    Tindakan ini tidak dapat dibatalkan. Semua data Anda termasuk profil, nilai, dan kiriman akan dihapus secara permanen.
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-3 py-2">
                  <p className="text-sm text-muted-foreground">
                    Ketik <span className="font-bold text-red-500 dark:text-red-400">HAPUS</span> untuk mengkonfirmasi:
                  </p>
                  <Input
                    value={deleteConfirmText}
                    onChange={(e) => setDeleteConfirmText(e.target.value)}
                    placeholder='Ketik "HAPUS" di sini'
                    className="glass focus:border-red-500 focus:ring-red-500/20"
                  />
                </div>
                <DialogFooter className="gap-2">
                  <Button
                    variant="ghost"
                    onClick={() => { setDeleteDialogOpen(false); setDeleteConfirmText('') }}
                    className="btn-press"
                  >
                    Batal
                  </Button>
                  <Button
                    variant="destructive"
                    onClick={handleDeleteAccount}
                    disabled={deleteConfirmText !== 'HAPUS' || deleting}
                    className="btn-press"
                  >
                    {deleting ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Trash2 className="w-4 h-4 mr-2" />}
                    Hapus Permanen
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
        </div>
      </div>

      {/* Save Button */}
      <div className="flex justify-end animate-slide-up stagger-8" style={{ animationFillMode: 'forwards', opacity: 0 }}>
        <Button
          onClick={saveSettings}
          disabled={saving}
          className="gradient-primary text-white btn-press hover:opacity-90 px-8"
        >
          {saving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
          Simpan Pengaturan
        </Button>
      </div>
    </div>
  )
}
