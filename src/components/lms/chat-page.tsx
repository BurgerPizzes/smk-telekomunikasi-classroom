'use client'

import { useState, useEffect, useRef, useMemo } from 'react'
import { useAuthStore } from '@/stores/auth-store'
import { useLMSStore } from '@/stores/lms-store'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Input } from '@/components/ui/input'
import {
  MessageCircle, Send, Loader2, Users, Hash, Clock,
  Smile, Paperclip, ArrowDown, Sparkles,
} from 'lucide-react'
import { useToast } from '@/hooks/use-toast'

const quickEmojis = ['👍', '❤️', '😊', '🎉', '👏', '🔥', '✅', '💡']

export function ChatPage() {
  const { user } = useAuthStore()
  const { selectedClassId, setSelectedClassId } = useLMSStore()
  const { toast } = useToast()
  const [classes, setClasses] = useState<any[]>([])
  const [messages, setMessages] = useState<any[]>([])
  const [newMessage, setNewMessage] = useState('')
  const [loading, setLoading] = useState(true)
  const [sending, setSending] = useState(false)
  const [showEmojiPicker, setShowEmojiPicker] = useState(false)
  const [unreadCounts, setUnreadCounts] = useState<Record<string, number>>({})
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const pollIntervalRef = useRef<ReturnType<typeof setInterval>>()

  useEffect(() => {
    loadClasses()
    return () => {
      if (pollIntervalRef.current) clearInterval(pollIntervalRef.current)
    }
  }, [user])

  useEffect(() => {
    if (selectedClassId) {
      loadMessages()
      // Poll for new messages every 5 seconds
      if (pollIntervalRef.current) clearInterval(pollIntervalRef.current)
      pollIntervalRef.current = setInterval(loadMessages, 5000)
    }
    return () => {
      if (pollIntervalRef.current) clearInterval(pollIntervalRef.current)
    }
  }, [selectedClassId])

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const loadClasses = async () => {
    try {
      const res = await fetch(user?.role === 'admin' ? '/api/classes' : `/api/classes?userId=${user?.id}`)
      if (res.ok) {
        const data = await res.json()
        setClasses(data)
        if (data.length > 0 && !selectedClassId) {
          setSelectedClassId(data[0].id)
        }
      }
    } catch (e) { console.error(e) }
    finally { setLoading(false) }
  }

  const loadMessages = async () => {
    if (!selectedClassId) return
    try {
      const res = await fetch(`/api/messages?classId=${selectedClassId}&limit=50`)
      if (res.ok) {
        const data = await res.json()
        setMessages(data)
      }
    } catch (e) { console.error(e) }
  }

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  const handleSend = async () => {
    if (!newMessage.trim() || !selectedClassId || !user) return
    setSending(true)
    try {
      const res = await fetch('/api/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          content: newMessage.trim(),
          classId: selectedClassId,
          senderId: user.id,
        }),
      })
      if (res.ok) {
        setNewMessage('')
        await loadMessages()
        inputRef.current?.focus()
      }
    } catch (e) {
      toast({ title: 'Error', description: 'Gagal mengirim pesan', variant: 'destructive' })
    } finally { setSending(false) }
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  const addEmoji = (emoji: string) => {
    setNewMessage(prev => prev + emoji)
    setShowEmojiPicker(false)
    inputRef.current?.focus()
  }

  const selectedClass = useMemo(() =>
    classes.find((c: any) => c.id === selectedClassId),
    [classes, selectedClassId]
  )

  const formatTime = (date: string) => {
    const d = new Date(date)
    const now = new Date()
    const isToday = d.toDateString() === now.toDateString()
    if (isToday) {
      return d.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })
    }
    return d.toLocaleDateString('id-ID', { day: '2-digit', month: 'short' }) + ' ' +
      d.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })
  }

  // Group messages by date
  const groupedMessages = useMemo(() => {
    const groups: { date: string; messages: any[] }[] = []
    let currentDate = ''

    messages.forEach((msg: any) => {
      const msgDate = new Date(msg.createdAt).toDateString()
      if (msgDate !== currentDate) {
        currentDate = msgDate
        groups.push({
          date: new Date(msg.createdAt).toLocaleDateString('id-ID', {
            weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
          }),
          messages: [msg],
        })
      } else {
        groups[groups.length - 1]?.messages.push(msg)
      }
    })

    return groups
  }, [messages])

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <Loader2 className="w-8 h-8 animate-spin text-violet-500" />
    </div>
  )

  return (
    <div className="flex gap-4 h-[calc(100vh-12rem)] min-h-[500px]">
      {/* Channel List */}
      <div className="w-64 shrink-0 glass-card-enhanced rounded-2xl flex flex-col overflow-hidden animate-slide-up">
        <div className="p-4 border-b border-border/30">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg icon-gradient-purple flex items-center justify-center">
              <MessageCircle className="w-4 h-4 text-white" />
            </div>
            <h3 className="font-semibold text-foreground">Chat Kelas</h3>
          </div>
          <p className="text-[11px] text-muted-foreground mt-1">Pilih kelas untuk mulai chat</p>
        </div>

        <ScrollArea className="flex-1">
          <div className="p-2 space-y-1">
            {classes.map((c: any, i: number) => {
              const isActive = selectedClassId === c.id
              const memberCount = c._count?.members || 0
              const typeColor = c.subjectType === 'PPLG'
                ? 'from-violet-500 to-blue-500'
                : c.subjectType === 'Normatif'
                ? 'from-amber-500 to-orange-500'
                : 'from-cyan-500 to-blue-500'

              return (
                <button
                  key={c.id}
                  onClick={() => setSelectedClassId(c.id)}
                  className={`
                    w-full flex items-center gap-3 px-3 py-3 rounded-xl
                    transition-all duration-200 text-left btn-press
                    ${isActive
                      ? 'gradient-primary text-white shadow-lg glow-purple'
                      : 'text-muted-foreground hover:text-foreground hover:bg-white/10 dark:hover:bg-white/5'
                    }
                  `}
                >
                  <div className={`w-9 h-9 rounded-lg bg-gradient-to-br ${typeColor} flex items-center justify-center shrink-0 shadow-md`}>
                    <Hash className="w-4 h-4 text-white" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className={`text-sm font-medium truncate ${isActive ? 'text-white' : 'text-foreground'}`}>
                      {c.name}
                    </p>
                    <p className={`text-[10px] ${isActive ? 'text-white/70' : 'text-muted-foreground'}`}>
                      {memberCount} anggota
                    </p>
                  </div>
                  {isActive && (
                    <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse shrink-0" />
                  )}
                </button>
              )
            })}
          </div>
        </ScrollArea>
      </div>

      {/* Chat Area */}
      <div className="flex-1 glass-card-enhanced rounded-2xl flex flex-col overflow-hidden animate-slide-up stagger-1" style={{ animationFillMode: 'forwards', opacity: 0 }}>
        {selectedClass ? (
          <>
            {/* Chat Header */}
            <div className="px-5 py-3 border-b border-border/30 flex items-center gap-3">
              <div className={`w-9 h-9 rounded-lg bg-gradient-to-br ${
                selectedClass.subjectType === 'PPLG' ? 'from-violet-500 to-blue-500' :
                selectedClass.subjectType === 'Normatif' ? 'from-amber-500 to-orange-500' :
                'from-cyan-500 to-blue-500'
              } flex items-center justify-center shadow-md`}>
                <Hash className="w-4 h-4 text-white" />
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="text-sm font-semibold text-foreground truncate">{selectedClass.name}</h3>
                <div className="flex items-center gap-2 text-[11px] text-muted-foreground">
                  <Users className="w-3 h-3" />
                  <span>{selectedClass._count?.members || 0} anggota</span>
                  <span className="text-muted-foreground/40">•</span>
                  <Badge variant="outline" className="text-[9px] px-1.5 py-0 h-4">{selectedClass.subjectType}</Badge>
                </div>
              </div>
              <Badge variant="outline" className="glass text-[10px] px-2 py-0.5">
                <span className="status-dot status-dot-active mr-1.5" />
                Online
              </Badge>
            </div>

            {/* Messages */}
            <ScrollArea className="flex-1 px-4 py-3">
              {messages.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-center py-16">
                  <div className="w-16 h-16 rounded-2xl gradient-primary flex items-center justify-center text-white mb-4 animate-float">
                    <MessageCircle className="w-8 h-8" />
                  </div>
                  <p className="text-muted-foreground font-medium">Mulai percakapan!</p>
                  <p className="text-xs text-muted-foreground/60 mt-1">Kirim pesan pertama di kelas ini</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {groupedMessages.map((group, gi) => (
                    <div key={gi}>
                      {/* Date separator */}
                      <div className="flex items-center gap-3 my-4">
                        <div className="flex-1 h-px bg-border/30" />
                        <span className="text-[10px] text-muted-foreground/60 font-medium">{group.date}</span>
                        <div className="flex-1 h-px bg-border/30" />
                      </div>

                      {/* Messages in this group */}
                      {group.messages.map((msg: any, mi: number) => {
                        const isOwn = msg.senderId === user?.id
                        const showAvatar = mi === 0 || group.messages[mi - 1]?.senderId !== msg.senderId

                        return (
                          <div
                            key={msg.id}
                            className={`flex gap-3 mb-3 ${isOwn ? 'flex-row-reverse' : ''} animate-fade-in`}
                          >
                            {showAvatar ? (
                              <Avatar className="w-8 h-8 ring-2 ring-violet-500/20 shrink-0">
                                <AvatarFallback className="gradient-primary text-white text-xs font-bold">
                                  {msg.sender?.name?.charAt(0) || '?'}
                                </AvatarFallback>
                              </Avatar>
                            ) : (
                              <div className="w-8 shrink-0" />
                            )}
                            <div className={`max-w-[70%] ${isOwn ? 'items-end' : 'items-start'}`}>
                              {showAvatar && (
                                <div className={`flex items-center gap-2 mb-1 ${isOwn ? 'justify-end' : ''}`}>
                                  <span className="text-xs font-medium text-foreground">{msg.sender?.name}</span>
                                  <Badge variant="outline" className={`text-[8px] px-1 py-0 h-3.5 border-0 ${
                                    msg.sender?.role === 'admin' ? 'bg-violet-100 text-violet-700 dark:bg-violet-500/20 dark:text-violet-400' :
                                    msg.sender?.role === 'guru' ? 'bg-blue-100 text-blue-700 dark:bg-blue-500/20 dark:text-blue-400' :
                                    'bg-cyan-100 text-cyan-700 dark:bg-cyan-500/20 dark:text-cyan-400'
                                  }`}>
                                    {msg.sender?.role === 'admin' ? 'Admin' : msg.sender?.role === 'guru' ? 'Guru' : 'Siswa'}
                                  </Badge>
                                  <span className="text-[10px] text-muted-foreground/50">
                                    {formatTime(msg.createdAt)}
                                  </span>
                                </div>
                              )}
                              <div className={`
                                rounded-2xl px-4 py-2.5 text-sm
                                ${isOwn
                                  ? 'gradient-primary text-white rounded-br-md shadow-lg shadow-purple-500/10'
                                  : 'glass-card text-foreground rounded-bl-md'
                                }
                              `}>
                                <p className="whitespace-pre-wrap break-words leading-relaxed">{msg.content}</p>
                              </div>
                              {!showAvatar && (
                                <span className="text-[9px] text-muted-foreground/40 ml-2">
                                  {new Date(msg.createdAt).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}
                                </span>
                              )}
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  ))}
                  <div ref={messagesEndRef} />
                </div>
              )}
            </ScrollArea>

            {/* Message Input */}
            <div className="px-4 py-3 border-t border-border/30">
              <div className="flex items-center gap-2">
                <div className="relative">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-9 w-9 rounded-xl text-muted-foreground hover:text-foreground hover:bg-white/10 dark:hover:bg-white/5"
                    onClick={() => setShowEmojiPicker(!showEmojiPicker)}
                  >
                    <Smile className="w-4 h-4" />
                  </Button>
                  {showEmojiPicker && (
                    <div className="absolute bottom-full left-0 mb-2 p-2 glass-popover rounded-xl shadow-xl animate-scale-in">
                      <div className="grid grid-cols-4 gap-1">
                        {quickEmojis.map((emoji) => (
                          <button
                            key={emoji}
                            onClick={() => addEmoji(emoji)}
                            className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-white/10 dark:hover:bg-white/5 transition-colors text-lg"
                          >
                            {emoji}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
                <div className="flex-1 relative">
                  <Input
                    ref={inputRef}
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder="Ketik pesan..."
                    className="h-10 glass rounded-xl pr-12 focus:border-violet-500 focus:ring-violet-500/20 text-sm"
                  />
                </div>
                <Button
                  onClick={handleSend}
                  disabled={!newMessage.trim() || sending}
                  className="gradient-primary text-white btn-press hover:opacity-90 h-10 w-10 rounded-xl p-0"
                >
                  {sending ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Send className="w-4 h-4" />
                  )}
                </Button>
              </div>
              <p className="text-[10px] text-muted-foreground/40 mt-1.5 text-center">
                Tekan Enter untuk mengirim • Shift+Enter untuk baris baru
              </p>
            </div>
          </>
        ) : (
          <div className="flex flex-col items-center justify-center h-full text-center">
            <div className="w-16 h-16 rounded-2xl gradient-primary flex items-center justify-center text-white mb-4 animate-float">
              <MessageCircle className="w-8 h-8" />
            </div>
            <p className="text-muted-foreground font-medium">Pilih kelas untuk mulai chat</p>
            <p className="text-xs text-muted-foreground/60 mt-1">Pilih kelas dari daftar di sebelah kiri</p>
          </div>
        )}
      </div>
    </div>
  )
}
