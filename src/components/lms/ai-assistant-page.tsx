'use client'

import { useState, useRef, useEffect, useMemo } from 'react'
import { useAuthStore } from '@/stores/auth-store'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Input } from '@/components/ui/input'
import {
  Bot, Send, Loader2, Sparkles, Trash2, Lightbulb,
  BookOpen, Code, BrainCircuit, RotateCcw, MessageSquare,
  Zap, GraduationCap, ChevronDown,
} from 'lucide-react'
import { useToast } from '@/hooks/use-toast'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'

interface ChatMessage {
  id: string
  role: 'user' | 'assistant'
  content: string
  timestamp: Date
}

const suggestedPrompts = [
  { icon: Code, text: 'Jelaskan cara kerja fungsi dalam JavaScript', color: 'from-violet-500 to-purple-600' },
  { icon: BookOpen, text: 'Apa itu algoritma sorting?', color: 'from-blue-500 to-indigo-600' },
  { icon: BrainCircuit, text: 'Tips belajar pemrograman untuk pemula', color: 'from-cyan-500 to-blue-500' },
  { icon: Lightbulb, text: 'Bantu saya debug kode Python saya', color: 'from-amber-500 to-orange-500' },
  { icon: GraduationCap, text: 'Jelaskan konsep OOP dengan contoh', color: 'from-rose-500 to-pink-600' },
  { icon: Zap, text: 'Apa perbedaan SQL NoSQL?', color: 'from-green-500 to-emerald-600' },
]

export function AIAssistantPage() {
  const { user } = useAuthStore()
  const { toast } = useToast()
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [showSuggestions, setShowSuggestions] = useState(true)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const scrollAreaRef = useRef<HTMLDivElement>(null)

  // Load conversation from localStorage
  useEffect(() => {
    try {
      const stored = localStorage.getItem('lms_ai_chat')
      if (stored) {
        const parsed = JSON.parse(stored)
        if (parsed.length > 0) {
          setMessages(parsed.map((m: any) => ({ ...m, timestamp: new Date(m.timestamp) })))
          setShowSuggestions(false)
        }
      }
    } catch {}
  }, [])

  // Save conversation to localStorage
  useEffect(() => {
    if (messages.length > 0) {
      localStorage.setItem('lms_ai_chat', JSON.stringify(messages))
    }
  }, [messages])

  useEffect(() => {
    scrollToBottom()
  }, [messages, loading])

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  const handleSend = async (messageText?: string) => {
    const text = messageText || input.trim()
    if (!text || loading) return

    const userMsg: ChatMessage = {
      id: `msg-${Date.now()}`,
      role: 'user',
      content: text,
      timestamp: new Date(),
    }

    setMessages(prev => [...prev, userMsg])
    setInput('')
    setShowSuggestions(false)
    setLoading(true)

    try {
      // Build history for context
      const history = messages.slice(-10).map(m => ({
        role: m.role,
        content: m.content,
      }))

      const res = await fetch('/api/ai-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: text, history }),
      })

      if (!res.ok) throw new Error('Failed to get AI response')

      const data = await res.json()

      const assistantMsg: ChatMessage = {
        id: `msg-${Date.now()}-ai`,
        role: 'assistant',
        content: data.response,
        timestamp: new Date(),
      }

      setMessages(prev => [...prev, assistantMsg])
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Gagal mendapatkan respons AI. Silakan coba lagi.',
        variant: 'destructive',
      })
      // Remove the user message if AI failed
      setMessages(prev => prev.filter(m => m.id !== userMsg.id))
    } finally {
      setLoading(false)
      inputRef.current?.focus()
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  const clearChat = () => {
    setMessages([])
    setShowSuggestions(true)
    localStorage.removeItem('lms_ai_chat')
    toast({ title: 'Chat Dihapus', description: 'Riwayat percakapan telah dihapus' })
  }

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })
  }

  // Simple markdown-like rendering
  const renderContent = (content: string) => {
    // Split by code blocks
    const parts = content.split(/(```[\s\S]*?```)/g)

    return parts.map((part, i) => {
      if (part.startsWith('```') && part.endsWith('```')) {
        const lines = part.slice(3, -3).split('\n')
        const lang = lines[0]?.trim() || ''
        const code = lang ? lines.slice(1).join('\n') : lines.join('\n')

        return (
          <div key={i} className="my-3 rounded-xl overflow-hidden border border-border/30">
            {lang && (
              <div className="bg-violet-500/10 dark:bg-violet-500/20 px-3 py-1.5 text-[11px] font-mono text-violet-600 dark:text-violet-400 border-b border-border/30">
                {lang}
              </div>
            )}
            <pre className="bg-black/5 dark:bg-black/30 p-3 overflow-x-auto">
              <code className="text-sm font-mono text-foreground leading-relaxed">{code}</code>
            </pre>
          </div>
        )
      }

      // Process inline formatting
      return (
        <span key={i} className="whitespace-pre-wrap">
          {part.split('\n').map((line, li) => {
            // Bold
            let processed = line.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
            // Inline code
            processed = processed.replace(/`([^`]+)`/g, '<code class="px-1.5 py-0.5 rounded-md bg-black/5 dark:bg-black/30 text-sm font-mono text-violet-600 dark:text-violet-400">$1</code>')
            // Bullet points
            if (processed.startsWith('- ') || processed.startsWith('* ')) {
              processed = '<span class="flex gap-2"><span class="text-violet-500 shrink-0">•</span><span>' + processed.slice(2) + '</span></span>'
            }
            // Numbered lists
            processed = processed.replace(/^(\d+)\.\s/, '<span class="text-violet-500 font-medium shrink-0">$1.</span> ')

            return (
              <span key={li}>
                <span dangerouslySetInnerHTML={{ __html: processed }} />
                {li < part.split('\n').length - 1 && <br />}
              </span>
            )
          })}
        </span>
      )
    })
  }

  return (
    <div className="space-y-4 max-w-4xl mx-auto">
      {/* Page Header */}
      <div className="animate-slide-up">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold bg-gradient-to-r from-violet-600 via-blue-600 to-cyan-600 bg-clip-text text-transparent">
              Asisten Belajar AI
            </h2>
            <p className="text-sm text-muted-foreground mt-1">
              Tanyakan apa saja tentang pelajaran, pemrograman, dan tips belajar
            </p>
          </div>
          {messages.length > 0 && (
            <Button
              variant="ghost"
              size="sm"
              onClick={clearChat}
              className="text-muted-foreground hover:text-red-500 hover:bg-red-500/10 btn-press"
            >
              <Trash2 className="w-4 h-4 mr-1.5" />
              Hapus Chat
            </Button>
          )}
        </div>
      </div>

      {/* Chat Container */}
      <div className="glass-card-enhanced rounded-2xl flex flex-col overflow-hidden animate-slide-up stagger-1" style={{ animationFillMode: 'forwards', opacity: 0 }}>
        {/* Chat Header */}
        <div className="px-5 py-3 border-b border-border/30 flex items-center gap-3">
          <div className="relative">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-500 via-purple-500 to-blue-500 flex items-center justify-center shadow-lg shadow-purple-500/20">
              <Bot className="w-5 h-5 text-white" />
            </div>
            <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-green-500 border-2 border-background animate-pulse" />
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="text-sm font-semibold text-foreground">AI Study Assistant</h3>
            <p className="text-[11px] text-muted-foreground">Didukung oleh AI • Selalu siap membantu</p>
          </div>
          <div className="flex items-center gap-2">
            <span className="flex items-center gap-1.5 text-[11px] text-green-600 dark:text-green-400 bg-green-500/10 px-2.5 py-1 rounded-full">
              <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
              Online
            </span>
          </div>
        </div>

        {/* Messages Area */}
        <ScrollArea className="flex-1 px-4 py-4 min-h-[400px] max-h-[calc(100vh-22rem)]">
          {messages.length === 0 && showSuggestions ? (
            <div className="flex flex-col items-center justify-center py-12">
              {/* Welcome */}
              <div className="text-center mb-8 animate-fade-in">
                <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-violet-500 via-purple-500 to-blue-500 flex items-center justify-center mx-auto mb-4 shadow-xl shadow-purple-500/20 animate-float">
                  <Sparkles className="w-10 h-10 text-white" />
                </div>
                <h3 className="text-lg font-bold gradient-text mb-2">Halo, {user?.name?.split(' ')[0] || 'Siswa'}!</h3>
                <p className="text-sm text-muted-foreground max-w-md">
                  Saya adalah asisten belajar AI. Tanyakan apa saja tentang pelajaran, pemrograman, atau minta tips belajar!
                </p>
              </div>

              {/* Suggested Prompts */}
              <div className="w-full max-w-lg space-y-2 animate-slide-up stagger-2" style={{ animationFillMode: 'forwards', opacity: 0 }}>
                <p className="text-xs text-muted-foreground font-medium uppercase tracking-wider mb-3 text-center">
                  Coba tanyakan
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {suggestedPrompts.map((prompt, i) => {
                    const Icon = prompt.icon
                    return (
                      <button
                        key={i}
                        onClick={() => handleSend(prompt.text)}
                        className="group flex items-center gap-3 p-3 glass-card rounded-xl text-left transition-all duration-200 hover:scale-[1.02] btn-press ring-on-hover"
                      >
                        <div className={`w-8 h-8 rounded-lg bg-gradient-to-br ${prompt.color} flex items-center justify-center shrink-0 shadow-md group-hover:scale-110 transition-transform`}>
                          <Icon className="w-4 h-4 text-white" />
                        </div>
                        <span className="text-xs text-foreground/80 group-hover:text-foreground leading-tight">{prompt.text}</span>
                      </button>
                    )
                  })}
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-4 pb-4">
              {messages.map((msg, idx) => (
                <div
                  key={msg.id}
                  className={`flex gap-3 animate-fade-in ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}
                >
                  {/* Avatar */}
                  {msg.role === 'assistant' ? (
                    <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center shrink-0 shadow-md">
                      <Bot className="w-4 h-4 text-white" />
                    </div>
                  ) : (
                    <Avatar className="w-8 h-8 ring-2 ring-violet-500/20 shrink-0">
                      <AvatarFallback className="gradient-primary text-white text-xs font-bold">
                        {user?.name?.charAt(0) || 'U'}
                      </AvatarFallback>
                    </Avatar>
                  )}

                  {/* Message Bubble */}
                  <div className={`max-w-[80%] ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
                    <div className={`rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                      msg.role === 'user'
                        ? 'gradient-primary text-white rounded-br-md shadow-lg shadow-purple-500/10'
                        : 'glass-card text-foreground rounded-bl-md'
                    }`}>
                      {msg.role === 'assistant' ? renderContent(msg.content) : msg.content}
                    </div>
                    <p className={`text-[10px] text-muted-foreground/50 mt-1 ${msg.role === 'user' ? 'text-right' : ''}`}>
                      {formatTime(msg.timestamp)}
                    </p>
                  </div>
                </div>
              ))}

              {/* Loading indicator */}
              {loading && (
                <div className="flex gap-3 animate-fade-in">
                  <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center shrink-0 shadow-md">
                    <Bot className="w-4 h-4 text-white" />
                  </div>
                  <div className="glass-card rounded-2xl rounded-bl-md px-4 py-3">
                    <div className="flex items-center gap-2">
                      <div className="flex gap-1">
                        <div className="w-2 h-2 rounded-full bg-violet-500 animate-bounce" style={{ animationDelay: '0ms' }} />
                        <div className="w-2 h-2 rounded-full bg-blue-500 animate-bounce" style={{ animationDelay: '150ms' }} />
                        <div className="w-2 h-2 rounded-full bg-cyan-500 animate-bounce" style={{ animationDelay: '300ms' }} />
                      </div>
                      <span className="text-xs text-muted-foreground ml-1">Sedang berpikir...</span>
                    </div>
                  </div>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>
          )}
        </ScrollArea>

        {/* Input Area */}
        <div className="px-4 py-3 border-t border-border/30">
          <div className="flex items-center gap-2">
            <div className="flex-1 relative">
              <Input
                ref={inputRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Tanyakan sesuatu..."
                disabled={loading}
                className="h-11 glass rounded-xl pr-12 focus:border-violet-500 focus:ring-violet-500/20 text-sm"
              />
            </div>
            <Button
              onClick={() => handleSend()}
              disabled={!input.trim() || loading}
              className="gradient-primary text-white btn-press hover:opacity-90 h-11 w-11 rounded-xl p-0"
            >
              {loading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Send className="w-4 h-4" />
              )}
            </Button>
          </div>
          <p className="text-[10px] text-muted-foreground/40 mt-1.5 text-center">
            Tekan Enter untuk mengirim • AI mungkin tidak selalu akurat
          </p>
        </div>
      </div>

      {/* Quick Tips */}
      <div className="glass-card rounded-2xl p-4 animate-slide-up stagger-2" style={{ animationFillMode: 'forwards', opacity: 0 }}>
        <div className="flex items-center gap-2 mb-3">
          <div className="w-7 h-7 rounded-lg icon-gradient-amber flex items-center justify-center">
            <Lightbulb className="w-3.5 h-3.5 text-white" />
          </div>
          <h4 className="text-sm font-semibold text-foreground">Tips Penggunaan</h4>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="flex items-start gap-2">
            <span className="text-violet-500 text-xs font-bold mt-0.5">01</span>
            <p className="text-xs text-muted-foreground">Tanyakan konsep yang sulit dipahami di kelas</p>
          </div>
          <div className="flex items-start gap-2">
            <span className="text-blue-500 text-xs font-bold mt-0.5">02</span>
            <p className="text-xs text-muted-foreground">Minta bantuan debugging kode pemrograman</p>
          </div>
          <div className="flex items-start gap-2">
            <span className="text-cyan-500 text-xs font-bold mt-0.5">03</span>
            <p className="text-xs text-muted-foreground">Gunakan untuk belajar dan mendalami materi</p>
          </div>
        </div>
      </div>
    </div>
  )
}
