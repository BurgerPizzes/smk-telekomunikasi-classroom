'use client'

import { useState, useEffect, useSyncExternalStore, useMemo } from 'react'
import { useAuthStore } from '@/stores/auth-store'
import { useLMSStore } from '@/stores/lms-store'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import {
  GraduationCap,
  Eye,
  EyeOff,
  Loader2,
  Sun,
  Moon,
  ShieldCheck,
  BookOpen,
  UserCircle,
  ChevronRight,
  Sparkles,
  Zap,
  Clock,
} from 'lucide-react'

/* ─── Particle System with Shooting Stars ─── */
function Particles() {
  const particles = useMemo(() =>
    Array.from({ length: 30 }, (_, i) => ({
      id: i,
      size: Math.random() * 4 + 1,
      left: Math.random() * 100,
      delay: Math.random() * 15,
      duration: Math.random() * 15 + 10,
      opacity: Math.random() * 0.5 + 0.1,
      color: ['rgba(124,58,237,', 'rgba(59,130,246,', 'rgba(6,182,212,', 'rgba(168,85,247,'][Math.floor(Math.random() * 4)],
    })),
  [])

  const shootingStars = useMemo(() =>
    Array.from({ length: 4 }, (_, i) => ({
      id: `star-${i}`,
      left: Math.random() * 80 + 10,
      top: Math.random() * 40,
      delay: Math.random() * 8 + i * 3,
      duration: Math.random() * 1.5 + 0.8,
    })),
  [])

  return (
    <div className="particles-container">
      {particles.map((p) => (
        <div
          key={p.id}
          className="particle"
          style={{
            width: p.size,
            height: p.size,
            left: `${p.left}%`,
            bottom: '-10px',
            animationDelay: `${p.delay}s`,
            animationDuration: `${p.duration}s`,
            background: `${p.color}${p.opacity})`,
            boxShadow: `0 0 ${p.size * 2}px ${p.color}${p.opacity * 0.5})`,
          }}
        />
      ))}
      {shootingStars.map((s) => (
        <div
          key={s.id}
          className="shooting-star"
          style={{
            left: `${s.left}%`,
            top: `${s.top}%`,
            animationDelay: `${s.delay}s`,
            animationDuration: `${s.duration}s`,
          }}
        />
      ))}
    </div>
  )
}

/* ─── Live Clock ─── */

/* ─── Typing Text Effect ─── */
function TypingText({ texts }: { texts: string[] }) {
  const [currentIndex, setCurrentIndex] = useState(0)
  const [displayText, setDisplayText] = useState('')
  const [isDeleting, setIsDeleting] = useState(false)

  useEffect(() => {
    const currentText = texts[currentIndex]
    const timeout = setTimeout(() => {
      if (!isDeleting) {
        if (displayText.length < currentText.length) {
          setDisplayText(currentText.slice(0, displayText.length + 1))
        } else {
          setTimeout(() => setIsDeleting(true), 2000)
        }
      } else {
        if (displayText.length > 0) {
          setDisplayText(displayText.slice(0, -1))
        } else {
          setIsDeleting(false)
          setCurrentIndex((prev) => (prev + 1) % texts.length)
        }
      }
    }, isDeleting ? 30 : 60)

    return () => clearTimeout(timeout)
  }, [displayText, isDeleting, currentIndex, texts])

  return (
    <span>
      {displayText}
      <span className="animate-pulse text-cyan-400">|</span>
    </span>
  )
}

function LiveClock() {
  const time = useSyncExternalStore(
    (callback) => {
      const interval = setInterval(callback, 1000)
      return () => clearInterval(interval)
    },
    () => new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
    () => '00:00:00'
  )

  const date = useSyncExternalStore(
    (callback) => {
      const interval = setInterval(callback, 60000)
      return () => clearInterval(interval)
    },
    () => new Date().toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }),
    () => ''
  )

  return (
    <div className="text-center mb-6 animate-fade-in">
      <p className="clock-display text-4xl font-bold text-white/80 tabular-nums tracking-wider">
        {time}
      </p>
      <p className="text-xs text-white/30 mt-1">{date}</p>
    </div>
  )
}

/* ─── Animated background orbs (CSS only) ─── */
const orbStyles = [
  {
    size: 'w-[500px] h-[500px]',
    pos: 'top-[-10%] left-[-10%]',
    gradient: 'bg-purple-600/30',
    blur: 'blur-[100px]',
    anim: 'animate-orb-1',
  },
  {
    size: 'w-[400px] h-[400px]',
    pos: 'bottom-[-5%] right-[-5%]',
    gradient: 'bg-blue-500/25',
    blur: 'blur-[90px]',
    anim: 'animate-orb-2',
  },
  {
    size: 'w-[350px] h-[350px]',
    pos: 'top-[40%] right-[10%]',
    gradient: 'bg-cyan-400/20',
    blur: 'blur-[80px]',
    anim: 'animate-orb-3',
  },
  {
    size: 'w-[250px] h-[250px]',
    pos: 'bottom-[20%] left-[5%]',
    gradient: 'bg-indigo-500/20',
    blur: 'blur-[70px]',
    anim: 'animate-orb-4',
  },
]

/* ─── Demo accounts data ─── */
const demoAccounts = [
  {
    role: 'Admin',
    email: 'admin@smkth.sch.id',
    password: 'admin123',
    icon: ShieldCheck,
    gradient: 'from-purple-500 to-violet-600',
    glowClass: 'glow-purple',
    desc: 'Kelola seluruh sistem',
  },
  {
    role: 'Guru',
    email: 'budi@smkth.sch.id',
    password: 'guru123',
    icon: BookOpen,
    gradient: 'from-blue-500 to-indigo-600',
    glowClass: 'glow-blue',
    desc: 'Kelola kelas & tugas',
  },
  {
    role: 'Siswa',
    email: 'andi@siswa.sch.id',
    password: 'siswa123',
    icon: UserCircle,
    gradient: 'from-cyan-500 to-blue-600',
    glowClass: 'glow-cyan',
    desc: 'Akses materi & tugas',
  },
]

export function LoginPage() {
  const [isLogin, setIsLogin] = useState(true)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [name, setName] = useState('')
  const [role, setRole] = useState('siswa')
  const [nipNis, setNipNis] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const { login, register, isLoading } = useAuthStore()
  const { theme, toggleTheme } = useLMSStore()

  // Hydration-safe mount detection
  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  )

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    const success = await login(email, password)
    if (!success) {
      setError('Email atau password salah. Pastikan data sudah benar.')
    }
  }

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    if (password.length < 6) {
      setError('Password minimal 6 karakter')
      return
    }
    const success = await register({ email, password, name, role, nipNis })
    if (success) {
      setIsLogin(true)
      setError('')
    } else {
      setError('Gagal mendaftar. Email mungkin sudah terdaftar.')
    }
  }

  const handleDemoLogin = async (demoEmail: string, demoPassword: string) => {
    setEmail(demoEmail)
    setPassword(demoPassword)
    // Auto-submit after setting credentials
    setError('')
    const success = await login(demoEmail, demoPassword)
    if (!success) {
      setError('Email atau password salah. Pastikan data sudah benar.')
    }
  }

  const switchMode = () => {
    setIsLogin(!isLogin)
    setError('')
    setEmail('')
    setPassword('')
    setName('')
    setNipNis('')
  }

  if (!mounted) return null

  return (
    <div className="relative min-h-screen flex items-center justify-center overflow-hidden gradient-hero">
      {/* ── Particle effects ── */}
      <Particles />

      {/* ── Animated background orbs ── */}
      {orbStyles.map((orb, i) => (
        <div
          key={i}
          className={`absolute ${orb.size} ${orb.pos} ${orb.gradient} ${orb.blur} rounded-full ${orb.anim} pointer-events-none`}
        />
      ))}

      {/* ── Grid overlay for futuristic feel ── */}
      <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.02)_1px,transparent_1px)] bg-[size:60px_60px] pointer-events-none" />

      {/* ── Radial vignette ── */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_0%,rgba(0,0,0,0.4)_100%)] pointer-events-none" />

      {/* ── Theme toggle ── */}
      <button
        onClick={toggleTheme}
        className="absolute top-5 right-5 z-50 p-2.5 rounded-xl glass hover:scale-110 transition-all duration-300 btn-press"
        aria-label="Toggle theme"
      >
        {theme === 'dark' ? (
          <Sun className="w-5 h-5 text-yellow-400" />
        ) : (
          <Moon className="w-5 h-5 text-purple-400" />
        )}
      </button>

      {/* ── Main content ── */}
      <div className="relative z-10 w-full max-w-[420px] mx-4 animate-slide-up">
        {/* ── Live Clock ── */}
        <LiveClock />

        {/* ── Logo area ── */}
        <div className="text-center mb-8 animate-fade-in">
          <div className="relative inline-block">
            <div className="inline-flex items-center justify-center w-20 h-20 rounded-2xl gradient-primary animate-pulse-glow shadow-2xl">
              <GraduationCap className="w-10 h-10 text-white drop-shadow-lg" />
            </div>
            <div className="absolute -top-1 -right-1 w-5 h-5 rounded-full gradient-accent flex items-center justify-center">
              <Sparkles className="w-3 h-3 text-white" />
            </div>
          </div>
          <h1 className="text-2xl font-bold text-white mt-4 tracking-tight">
            SMK TELEKOMUNIKASI
          </h1>
          <h2 className="text-lg font-semibold bg-gradient-to-r from-purple-400 via-blue-400 to-cyan-400 bg-clip-text text-transparent">
            TUNAS HARAPAN CLASSROOM
          </h2>
          <p className="text-sm text-white/50 mt-1 flex items-center justify-center gap-1.5">
            <Zap className="w-3.5 h-3.5 text-cyan-400" />
            <span className="inline-flex items-center">
              <TypingText texts={['Sistem Manajemen Pembelajaran', 'Belajar Tanpa Batas', 'Masa Depan Digital', 'Pendidikan Modern']} />
            </span>
          </p>
        </div>

        {/* ── Login / Register card ── */}
        <div className="glass-card rounded-2xl overflow-hidden relative">
          {/* Subtle border glow animation */}
          <div className="absolute inset-0 rounded-2xl border border-white/10 animate-border-glow pointer-events-none" />

          <div className="p-6 sm:p-8">
            {/* ── Tab toggle ── */}
            <div className="flex mb-6 rounded-xl glass p-1 relative">
              <div
                className={`absolute top-1 bottom-1 rounded-lg transition-all duration-400 ease-out ${
                  isLogin
                    ? 'left-1 right-1/2 gradient-primary'
                    : 'left-1/2 right-1 gradient-accent'
                }`}
                style={{ width: 'calc(50% - 4px)' }}
              />
              <button
                onClick={switchMode}
                className={`relative z-10 flex-1 py-2.5 text-sm font-semibold rounded-lg transition-colors duration-300 ${
                  isLogin ? 'text-white' : 'text-white/50 hover:text-white/70'
                }`}
              >
                Masuk
              </button>
              <button
                onClick={switchMode}
                className={`relative z-10 flex-1 py-2.5 text-sm font-semibold rounded-lg transition-colors duration-300 ${
                  !isLogin ? 'text-white' : 'text-white/50 hover:text-white/70'
                }`}
              >
                Daftar
              </button>
            </div>

            {/* ── Error message ── */}
            {error && (
              <div className="mb-4 p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm flex items-start gap-2 animate-scale-in">
                <span className="shrink-0 mt-0.5">⚠️</span>
                <span>{error}</span>
              </div>
            )}

            {/* ── Form ── */}
            <form
              onSubmit={isLogin ? handleLogin : handleRegister}
              className="space-y-4"
            >
              {/* Name (register only) */}
              {!isLogin && (
                <div className="floating-label-group animate-fade-in stagger-1">
                  <Input
                    id="name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder=" "
                    required
                    className="h-12 bg-white/5 border-white/10 text-white placeholder:text-transparent focus:border-purple-500/50 focus:ring-purple-500/20 rounded-xl transition-all duration-300 peer"
                  />
                  <label
                    htmlFor="name"
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-white/40 text-sm transition-all duration-300 pointer-events-none origin-left peer-focus:-translate-y-[1.6rem] peer-focus:scale-[0.85] peer-focus:text-purple-400 peer-[:not(:placeholder-shown)]:-translate-y-[1.6rem] peer-[:not(:placeholder-shown)]:scale-[0.85] peer-[:not(:placeholder-shown)]:text-purple-400"
                  >
                    Nama Lengkap
                  </label>
                </div>
              )}

              {/* Email */}
              <div className="floating-label-group animate-fade-in stagger-2">
                <Input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder=" "
                  required
                  className="h-12 bg-white/5 border-white/10 text-white placeholder:text-transparent focus:border-purple-500/50 focus:ring-purple-500/20 rounded-xl transition-all duration-300 peer"
                />
                <label
                  htmlFor="email"
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-white/40 text-sm transition-all duration-300 pointer-events-none origin-left peer-focus:-translate-y-[1.6rem] peer-focus:scale-[0.85] peer-focus:text-purple-400 peer-[:not(:placeholder-shown)]:-translate-y-[1.6rem] peer-[:not(:placeholder-shown)]:scale-[0.85] peer-[:not(:placeholder-shown)]:text-purple-400"
                >
                  Email
                </label>
              </div>

              {/* Password */}
              <div className="floating-label-group animate-fade-in stagger-3">
                <Input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder=" "
                  required
                  className="h-12 bg-white/5 border-white/10 text-white placeholder:text-transparent focus:border-purple-500/50 focus:ring-purple-500/20 rounded-xl transition-all duration-300 pr-12 peer"
                />
                <label
                  htmlFor="password"
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-white/40 text-sm transition-all duration-300 pointer-events-none origin-left peer-focus:-translate-y-[1.6rem] peer-focus:scale-[0.85] peer-focus:text-purple-400 peer-[:not(:placeholder-shown)]:-translate-y-[1.6rem] peer-[:not(:placeholder-shown)]:scale-[0.85] peer-[:not(:placeholder-shown)]:text-purple-400"
                >
                  Password
                </label>
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-white/30 hover:text-white/60 transition-colors duration-200"
                >
                  {showPassword ? (
                    <EyeOff className="w-5 h-5" />
                  ) : (
                    <Eye className="w-5 h-5" />
                  )}
                </button>
              </div>

              {/* Role & NIP/NIS (register only) */}
              {!isLogin && (
                <>
                  <div className="animate-fade-in stagger-4">
                    <Select value={role} onValueChange={setRole}>
                      <SelectTrigger className="h-12 bg-white/5 border-white/10 text-white rounded-xl focus:ring-purple-500/20">
                        <SelectValue placeholder="Pilih peran" />
                      </SelectTrigger>
                      <SelectContent className="bg-gray-900 border-white/10 text-white rounded-xl">
                        <SelectItem value="siswa" className="focus:bg-white/10 focus:text-white">
                          👨‍🎓 Siswa
                        </SelectItem>
                        <SelectItem value="guru" className="focus:bg-white/10 focus:text-white">
                          👨‍🏫 Guru
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="floating-label-group animate-fade-in stagger-5">
                    <Input
                      id="nipNis"
                      value={nipNis}
                      onChange={(e) => setNipNis(e.target.value)}
                      placeholder=" "
                      className="h-12 bg-white/5 border-white/10 text-white placeholder:text-transparent focus:border-purple-500/50 focus:ring-purple-500/20 rounded-xl transition-all duration-300 peer"
                    />
                    <label
                      htmlFor="nipNis"
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-white/40 text-sm transition-all duration-300 pointer-events-none origin-left peer-focus:-translate-y-[1.6rem] peer-focus:scale-[0.85] peer-focus:text-purple-400 peer-[:not(:placeholder-shown)]:-translate-y-[1.6rem] peer-[:not(:placeholder-shown)]:scale-[0.85] peer-[:not(:placeholder-shown)]:text-purple-400"
                    >
                      {role === 'guru' ? 'NIP' : 'NIS'}
                    </label>
                  </div>
                </>
              )}

              {/* Submit button */}
              <Button
                type="submit"
                disabled={isLoading}
                className={`w-full h-12 rounded-xl font-semibold text-white transition-all duration-300 btn-press ${
                  isLogin
                    ? 'gradient-primary hover:shadow-[0_0_30px_rgba(124,58,237,0.4)]'
                    : 'gradient-accent hover:shadow-[0_0_30px_rgba(59,130,246,0.4)]'
                }`}
              >
                {isLoading ? (
                  <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                ) : null}
                {isLogin ? 'Masuk' : 'Daftar'}
                {!isLoading && <ChevronRight className="w-4 h-4 ml-1" />}
              </Button>
            </form>

            {/* ── Mode toggle link ── */}
            <div className="mt-5 text-center">
              <button
                onClick={switchMode}
                className="text-sm text-white/40 hover:text-white/70 transition-colors duration-200"
              >
                {isLogin
                  ? 'Belum punya akun? '
                  : 'Sudah punya akun? '}
                <span className="text-purple-400 hover:text-purple-300 font-medium underline underline-offset-2">
                  {isLogin ? 'Daftar sekarang' : 'Masuk'}
                </span>
              </button>
            </div>
          </div>
        </div>

        {/* ── Demo account cards ── */}
        {isLogin && (
          <div className="mt-6 animate-fade-in stagger-6">
            <p className="text-xs text-white/30 font-medium mb-3 text-center uppercase tracking-widest">
              Akun Demo
            </p>
            <div className="grid grid-cols-3 gap-2 sm:gap-3">
              {demoAccounts.map((account) => {
                const Icon = account.icon
                return (
                  <button
                    key={account.role}
                    onClick={() => handleDemoLogin(account.email, account.password)}
                    className={`group glass rounded-xl p-3 text-center hover-lift btn-press transition-all duration-300 hover:${account.glowClass}`}
                  >
                    <div
                      className={`inline-flex items-center justify-center w-9 h-9 rounded-lg bg-gradient-to-br ${account.gradient} mb-2 group-hover:scale-110 transition-transform duration-300 shadow-lg`}
                    >
                      <Icon className="w-4.5 h-4.5 text-white" />
                    </div>
                    <p className="text-xs font-semibold text-white/80 group-hover:text-white transition-colors">
                      {account.role}
                    </p>
                    <p className="text-[10px] text-white/30 mt-0.5 leading-tight">
                      {account.desc}
                    </p>
                  </button>
                )
              })}
            </div>
          </div>
        )}

        {/* ── Footer ── */}
        <p className="text-center text-[11px] text-white/20 mt-6">
          © 2024 SMK Telekomunikasi Tunas Harapan. All rights reserved.
        </p>
      </div>

      {/* ── Injected keyframes for orb animations & border glow ── */}
      <style jsx>{`
        @keyframes orb-1 {
          0%, 100% { transform: translate(0, 0) scale(1); }
          25% { transform: translate(30px, -40px) scale(1.05); }
          50% { transform: translate(-20px, 20px) scale(0.95); }
          75% { transform: translate(40px, 30px) scale(1.02); }
        }
        @keyframes orb-2 {
          0%, 100% { transform: translate(0, 0) scale(1); }
          25% { transform: translate(-30px, 40px) scale(0.95); }
          50% { transform: translate(40px, -20px) scale(1.05); }
          75% { transform: translate(-20px, -30px) scale(0.98); }
        }
        @keyframes orb-3 {
          0%, 100% { transform: translate(0, 0) scale(1); }
          33% { transform: translate(-40px, 30px) scale(1.08); }
          66% { transform: translate(30px, -40px) scale(0.92); }
        }
        @keyframes orb-4 {
          0%, 100% { transform: translate(0, 0) scale(1); }
          33% { transform: translate(40px, -20px) scale(0.94); }
          66% { transform: translate(-30px, 40px) scale(1.06); }
        }
        @keyframes border-glow {
          0%, 100% {
            border-color: rgba(124, 58, 237, 0.2);
            box-shadow: 0 0 15px rgba(124, 58, 237, 0.05);
          }
          33% {
            border-color: rgba(59, 130, 246, 0.3);
            box-shadow: 0 0 25px rgba(59, 130, 246, 0.1);
          }
          66% {
            border-color: rgba(6, 182, 212, 0.25);
            box-shadow: 0 0 20px rgba(6, 182, 212, 0.08);
          }
        }

        .animate-orb-1 { animation: orb-1 20s ease-in-out infinite; }
        .animate-orb-2 { animation: orb-2 25s ease-in-out infinite; }
        .animate-orb-3 { animation: orb-3 18s ease-in-out infinite; }
        .animate-orb-4 { animation: orb-4 22s ease-in-out infinite; }
        .animate-border-glow { animation: border-glow 4s ease-in-out infinite; }

        /* Shooting star animation */
        .shooting-star {
          position: absolute;
          width: 80px;
          height: 1px;
          background: linear-gradient(90deg, rgba(255,255,255,0.6), transparent);
          transform: rotate(-35deg);
          animation: shoot linear infinite;
          pointer-events: none;
        }
        .shooting-star::before {
          content: '';
          position: absolute;
          right: 0;
          top: -1px;
          width: 3px;
          height: 3px;
          border-radius: 50%;
          background: white;
          box-shadow: 0 0 6px 2px rgba(255,255,255,0.4);
        }
        @keyframes shoot {
          0% {
            transform: rotate(-35deg) translateX(0);
            opacity: 0;
          }
          5% { opacity: 1; }
          70% { opacity: 1; }
          100% {
            transform: rotate(-35deg) translateX(400px);
            opacity: 0;
          }
        }
      `}</style>
    </div>
  )
}
